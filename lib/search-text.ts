// Copyright (c) ZeroC, Inc.
//
// A page's text for the search index that scripts/build-search-index.ts
// writes: what a reader sees, without the markup.

import type { Node } from '@markdoc/markdoc';

import { headingAnchor } from '../markdoc/nodes/heading.markdoc.ts';
import { parse } from '../markdoc/parse.ts';

/** A heading's text, and the anchor a link to the heading names. */
export type Heading = [text: string, anchor: string];

const singleLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** The text under a node, a code span's included. */
function textOf(node: Node): string {
  let text = '';
  for (const child of node.walk()) {
    if (child.type === 'text' || child.type === 'code')
      text += child.attributes.content as string;
    else if (child.type === 'softbreak' || child.type === 'hardbreak')
      text += ' ';
  }
  return singleLine(text);
}

/**
 * The headings of a page's Markdoc source, each with its anchor, and the rest
 * of its text: a string per paragraph, list item, table cell, code block, and
 * code block title. A `## See Also` section is left out, since its text is the
 * titles of other pages.
 */
export function searchText(source: string): {
  headings: Heading[];
  body: string[];
} {
  const headings: Heading[] = [];
  const body: string[] = [];
  let inSeeAlso = false;
  const visit = (node: Node) => {
    if (node.type === 'heading') {
      const text = textOf(node);
      inSeeAlso = text === 'See Also';
      if (!inSeeAlso) {
        const { id } = node.attributes as { id?: string };
        headings.push([text, id ?? headingAnchor(text)]);
      }
    } else if (inSeeAlso) return;
    else if (node.type === 'inline') body.push(textOf(node));
    else if (node.type === 'fence') {
      const { title, content } = node.attributes as {
        title?: string;
        content: string;
      };
      body.push(title ?? '', singleLine(content));
    } else node.children.forEach(visit);
  };
  visit(parse(source));
  return { headings, body: body.filter(Boolean) };
}
