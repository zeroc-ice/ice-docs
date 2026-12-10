// Copyright (c) ZeroC, Inc.

import type { DocsVersion } from '@/lib/docs-model/nav';
import { ARCHIVE_URL } from '../../../lib/site.ts';

/** Ice 3.7, from `content/ice/3.7/` at `/ice/3.7`: its release notes, with the manual on the archive site. */
export const ICE_3_7: DocsVersion = {
  path: 'ice/3.7',
  title: 'Ice 3.7',
  status: 'maintenance',
  languages: [],
  archivedManual: {
    search: `${ARCHIVE_URL}/ice/3.7/search/`,
    docs: 'Ice 3.7'
  }
};
