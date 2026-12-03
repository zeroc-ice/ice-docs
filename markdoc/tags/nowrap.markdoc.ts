// Copyright (c) ZeroC, Inc.

import { Tag, type Config, type Node } from '@markdoc/markdoc';

// Text kept on one line, such as Objective-C, which a browser would otherwise
// break after its hyphen.
const nowrap = {
  transform(node: Node, config: Config) {
    return new Tag(
      'span',
      { class: 'whitespace-nowrap' },
      node.transformChildren(config)
    );
  }
};

export default nowrap;
