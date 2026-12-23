import { Helmet } from 'react-helmet-async';

const TermsOfUse = () => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <Helmet>
        <title>Terms of Use | EduVisualsPH</title>
        <meta name="description" content="Terms of Use for EduVisualsPH." />
      </Helmet>

      <div className="prose prose-base md:prose-lg max-w-none prose-headings:text-base-content prose-p:text-base-content/80 prose-li:text-base-content/80">
        <h1 className="text-primary mb-2">Terms of Use</h1>
        <p className="text-sm text-base-content/50 mt-0 mb-8">Last Updated: June 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing and using EduVisualsPH ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
          If you do not agree to abide by these terms, please do not use this Service.
        </p>

        <h2>2. Educational Purpose</h2>
        <p>
          EduVisualsPH is an interactive educational platform designed to supplement formal instruction. 
          The content, including but not limited to text, graphics, and interactive visualizers, is for informational and educational purposes only. 
          We strive for scientific accuracy but do not guarantee that all material is completely error-free.
        </p>

        <h2>3. User Conduct</h2>
        <p>
          You agree to use EduVisualsPH only for lawful purposes. You may not use the Service to:
        </p>
        <ul>
          <li>Interfere with or disrupt the performance of the website or servers.</li>
          <li>Attempt to gain unauthorized access to any portion of the site.</li>
          <li>Redistribute our source code without keeping the notices the Apache License 2.0 requires.</li>
        </ul>

        <h2>4. Intellectual Property</h2>
        <p>
          The EduVisualsPH code, including the visualizers and deep-dive articles, is published on{' '}
          <a href="https://github.com/smmariquit/eductools" target="_blank" rel="noopener noreferrer">GitHub</a>{' '}
          under the Apache License 2.0. You may use, copy, change and share it under the terms of that license.
          Third-party material, such as open-source libraries and outside educational content, keeps its own license.
        </p>

        <h2>5. Disclaimer of Warranties</h2>
        <p>
          The Service is provided on an "AS IS" and "AS AVAILABLE" basis. EduVisualsPH makes no representations or warranties of any kind, 
          express or implied, regarding the operation of the Service or the information, content, or materials included.
        </p>

        <h2>6. Changes to Terms</h2>
        <p>
          We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
          By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.
        </p>
      </div>
    </div>
  );
};

export default TermsOfUse;
