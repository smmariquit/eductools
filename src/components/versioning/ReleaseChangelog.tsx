import React from 'react';
import { formatISODate } from '../../utils/formatDate';
import type { ReleaseEntry } from '../../data/versioning';
import { VersionBadge } from './VersionBadge';

export interface ReleaseChangelogProps {
  releases: ReleaseEntry[];
  className?: string;
}

/**
 * Semver release history — used on the site changelog page.
 */
export const ReleaseChangelog: React.FC<ReleaseChangelogProps> = ({
  releases,
  className = '',
}) => {
  const sorted = [...releases].sort((a, b) =>
    b.version.localeCompare(a.version, undefined, { numeric: true }),
  );

  return (
    <div className={`space-y-6 ${className}`.trim()}>
      {sorted.map((release) => (
        <section
          key={release.version}
          id={`v${release.version.replace(/\./g, '-')}`}
          className="scroll-mt-24 border border-base-300 rounded-xl bg-base-100 p-5 md:p-6"
        >
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <VersionBadge version={release.version} size="sm" />
            <time dateTime={release.date} className="text-sm text-base-content/60 font-mono">
              {formatISODate(release.date)}
            </time>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-base-content/80 m-0">
            {release.changes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
