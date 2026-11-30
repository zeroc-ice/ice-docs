// Copyright (c) ZeroC, Inc.

import type { DocsVersion } from '@/lib/docs-model/nav';
// Named with their extension so the scripts can import this module under plain Node.
import { ICE_3_7 } from './3.7/version.ts';
import { ICE_3_8 } from './3.8/version.ts';

/** The Ice documentation the site serves, one per release, newest first, each with its route under `app/ice/<version>/`. */
export const ICE_VERSIONS: DocsVersion[] = [ICE_3_8, ICE_3_7];
