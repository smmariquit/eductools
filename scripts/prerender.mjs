// Runs after `vite build`. Loads every sitemap route in headless Chrome and
// writes its rendered HTML to dist/<route>.html, so crawlers get each page's own
// title, meta tags, canonical and body text without running JavaScript.
// The React app (createRoot) replaces the static body once it boots.
// Needs Chrome. Set CHROME_PATH if it is not at /usr/bin/google-chrome.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { preview } from "vite";
import puppeteer from "puppeteer-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const MIN_WORDS = 150;
const CONCURRENCY = 4;

const sitemapRoutes = [...readFileSync(join(root, "public/sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
// Tool writeups at /blog/<slug> are not in the sitemap but are linked from /blog, and canonicalize to the visualizer page.
const writeupRoutes = readdirSync(join(root, "src/content/deep-dives"))
	.filter((f) => f.endsWith(".mdx"))
	.map((f) => `/blog/${f.replace(".mdx", "")}`);
// /changelog is noindex and out of the sitemap, but the URL still has to load.
const routes = [...new Set([...sitemapRoutes, ...writeupRoutes, "/changelog"])];
const NO_ADS = new Set(["/contact", "/help", "/terms", "/privacy", "/accessibility", "/changelog", "/blog"]);
const withoutAds = (html) => html.replace(/\s*<script async src="https:\/\/pagead2[^>]*>\s*<\/script>/s, "");
const template = readFileSync(join(dist, "index.html"), "utf8");

// The shell's own title and description are not page tags.
const shellTags = [template.match(/<title>.*?<\/title>/s)[0], template.match(/<meta name="description"[^>]*>/)[0]].map((t) => t.replace(/^<\w+/, "$& data-prerender").replace(/\s*\/>$/, ">"));

const server = await preview({ root, preview: { port: 4173, strictPort: true, open: false } });
const base = server.resolvedUrls.local[0].replace(/\/$/, "");
const browser = await puppeteer.launch({
	executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
	headless: true,
	args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});

async function render(route, strict = true) {
	const page = await browser.newPage();
	try {
		await page.setBypassServiceWorker(true);
		await page.evaluateOnNewDocument(() => localStorage.setItem("eductools-cookie-consent", "true"));
		await page.setRequestInterception(true);
		page.on("request", (req) => {
			const host = new URL(req.url()).host;
			if (host.endsWith("googlesyndication.com") || host.includes("fonts.g")) req.abort();
			else req.continue();
		});
		await page.goto(base + route, { waitUntil: "networkidle2", timeout: 45000 });
		await page.waitForSelector("#root h1", { timeout: 20000 });
		await new Promise((r) => setTimeout(r, 1200));
		const out = await page.evaluate(() => ({
			tags: [
				...new Set(
					[...document.head.querySelectorAll('title, meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]')].map((el) =>
						el.outerHTML.replace(/^<\w+/, "$& data-prerender"),
					),
				),
			],
			html: document.getElementById("root").innerHTML,
			words: document.getElementById("root").innerText.split(/\s+/).filter(Boolean).length,
		}));
		out.tags = out.tags.filter((t) => !shellTags.includes(t));
		if (strict && (!out.tags.some((t) => t.startsWith("<title")) || !out.tags.some((t) => t.includes('rel="canonical"')))) throw new Error(`${route} lacks its own title or canonical`);
		if (strict && out.words < MIN_WORDS) throw new Error(`${route} has only ${out.words} words`);
		return out;
	} finally {
		await page.close();
	}
}

async function renderWithRetry(route) {
	for (let attempt = 1; ; attempt++) {
		try {
			return await render(route);
		} catch (err) {
			if (attempt === 3) throw err;
			console.warn(`retrying ${route}: ${err.message}`);
		}
	}
}

const results = new Map();
// Cloudflare serves dist/404.html with a 404 status for unknown paths.
const notFound = render("/__404", false);
const queue = [...routes];
const [nf] = await Promise.all([
	notFound,
	...Array.from({ length: CONCURRENCY }, async () => {
		for (let route = queue.shift(); route; route = queue.shift()) results.set(route, await renderWithRetry(route));
	}),
]).finally(async () => {
	await browser.close();
	await new Promise((r) => server.httpServer.close(r));
});

const page = (tags, html) =>
	template
		.replace(/\s*<title>.*?<\/title>/s, "")
		.replace(/\s*<meta name="description"[^>]*>/, "")
		.replace("</head>", `    ${tags.join("\n    ")}\n  </head>`)
		.replace(/(<div id="root">).*(<\/div>\s*<\/body>)/s, (_, open, close) => `${open}${html}${close}`);

for (const [route, { tags, html }] of results) {
	const file = route === "/" ? join(dist, "index.html") : join(dist, `${route}.html`);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, NO_ADS.has(route) ? withoutAds(page(tags, html)) : page(tags, html));
}
const tags404 = nf.tags.filter((t) => !t.includes('rel="canonical"') && !t.includes('property="og:url"'));
// No ads on the error page.
writeFileSync(join(dist, "404.html"), withoutAds(page(tags404, nf.html)));
console.log(`prerender: ${results.size} routes`);
