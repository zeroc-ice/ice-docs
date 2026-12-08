// Copyright (c) ZeroC, Inc.

import { Tag, type Node, type Config, type Schema } from '@markdoc/markdoc';

// A row of the front page's release list. Its content is the links to the
// release's notes and supported platforms, written as ordinary links, so a link
// to a page on this site is resolved and checked like any other.
const release: Schema = {
  render: 'Release',
  children: ['paragraph'],
  attributes: {
    name: { type: String, required: true },
    date: { type: String, required: true }
  },
  transform(node: Node, config: Config) {
    // The row lays out the links itself, so they come out of their paragraph,
    // without the text between them.
    const links = node
      .transformChildren(config)
      .flatMap((child) => (Tag.isTag(child) ? child.children : []))
      .filter((child) => Tag.isTag(child));
    return new Tag('Release', node.transformAttributes(config), links);
  }
};

export default release;
