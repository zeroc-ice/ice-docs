// Copyright (c) ZeroC, Inc.

'use client';

import { ReactNode, CSSProperties } from 'react';
import Link from 'next/link';
import clsx from 'clsx';

type AppLinkProps = {
  href: string;
  target?: string;
  className?: string;
  style?: CSSProperties;
  showArrow?: boolean;
  /** Set by the link node when the href names a page that is not in the index. */
  unresolved?: boolean;
  children: ReactNode;
};

// Default styles for the link.
const defaultStyle: CSSProperties = { textUnderlineOffset: '5px' };

// Links arrive here already resolved: the link node rewrote page slugs into site
// URLs at build time. What is left to decide is how a link looks — an external
// link gets an arrow, and a link to a page that does not exist is shown as text
// rather than as a dead link.
export const AppLink = ({
  href,
  target,
  className = 'text-link hover:text-link-hover font-medium focus-ring-text',
  style: originalStyle,
  showArrow = true,
  unresolved = false,
  children
}: AppLinkProps) => {
  const style = { ...defaultStyle, ...originalStyle };
  const external = isExternalLink(href);

  if (unresolved) {
    return (
      <span
        className={clsx(
          className,
          'cursor-help underline decoration-dotted underline-offset-4 opacity-60'
        )}
        style={style}
        title={`This page is not available yet (${href})`}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      target={target}
      rel={target === '_blank' ? 'noreferrer' : undefined}
      prefetch={external ? false : undefined}
      className={className}
      style={style}
    >
      <span
        className={clsx(
          external && showArrow && 'with-arrow whitespace-nowrap'
        )}
      >
        {children}
      </span>
    </Link>
  );
};

/** Whether `href` leaves this site. */
export const isExternalLink = (href: string) =>
  href.startsWith('http://') || href.startsWith('https://');
