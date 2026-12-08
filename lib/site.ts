// Copyright (c) ZeroC, Inc.

/** The origin the site's absolute URLs start with: `SITE_URL`, set per deployment, or docs.zeroc.com. */
export const SITE_URL = process.env.SITE_URL || 'https://docs.zeroc.com';

/** The archive site, our previous documentation site, which holds the older manuals. */
export const ARCHIVE_URL = 'https://archive.zeroc.com';

/** Where the site serves the archive's Pagefind search index, proxied from the archive so a page loads it from its own origin. */
export const ARCHIVE_PAGEFIND_PATH = '/archive/pagefind';

/** Whether the build is for a host that must stay out of search indexes, such as a dev deployment: `SITE_NOINDEX=1`. */
export const NOINDEX = process.env.SITE_NOINDEX === '1';

/** The Google Analytics measurement ID, `GA_MEASUREMENT_ID`; a build without one has no analytics or cookie banner. */
export const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID;
