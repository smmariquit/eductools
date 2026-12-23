import React from 'react';

export interface ChangelogEntry {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** Short description of what changed. */
  note: string;
}

export interface ChangelogProps {
  /** ISO date the writeup was first published, YYYY-MM-DD. */
  created: string;
  /** ISO date of the most recent edit, YYYY-MM-DD. Auto-stamped by the MDX edit hook. */
  updated: string;
  /** Newest-first list of edits. */
  entries: ChangelogEntry[];
}

/**
 * Edit history kept in each MDX file (see .cursor/rules/mdx-changelog.mdc).
 * It is not shown to readers. The page already prints its dates at the top.
 */
export const Changelog: React.FC<ChangelogProps> = () => null;

export default Changelog;
