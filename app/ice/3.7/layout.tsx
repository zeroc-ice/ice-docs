// Copyright (c) ZeroC, Inc.

import type { Metadata } from 'next';

import { DocsLayout, docsLayoutMetadata } from '@/components/ice/DocsLayout';
import { ICE_3_7 } from './version';

export const metadata: Metadata = docsLayoutMetadata(ICE_3_7);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocsLayout version={ICE_3_7}>{children}</DocsLayout>;
}
