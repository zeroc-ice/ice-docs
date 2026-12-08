// Copyright (c) ZeroC, Inc.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchText } from './search-text.ts';

test('a page is its headings and the text of its blocks, without the markup', () => {
  const source = [
    '## The `ice_ping` Operation {% id="ping" %}',
    '',
    'A string holds its [UTF-8](https://example.com/unicode) encoding,',
    'followed by **those** bytes.',
    '',
    '{% callout type="note" %}',
    '',
    '- A list item in a callout',
    '',
    '{% /callout %}',
    '',
    '| Value | Description    |',
    '| ----- | -------------- |',
    '| `1`   | Enables syslog |',
    '',
    '```cpp {% title="Client.cpp" %}',
    'auto greeter =',
    '    communicator->propertyToProxy("Greeter.Proxy");',
    '```'
  ].join('\n');

  assert.deepEqual(searchText(source), {
    headings: [['The ice_ping Operation', 'ping']],
    body: [
      'A string holds its UTF-8 encoding, followed by those bytes.',
      'A list item in a callout',
      'Value',
      'Description',
      '1',
      'Enables syslog',
      'Client.cpp',
      'auto greeter = communicator->propertyToProxy("Greeter.Proxy");'
    ]
  });
});

test("a heading's anchor is its id, or else comes from its text", () => {
  const source = [
    '## Platform Notes {% id="tcp-platform-notes" %}',
    '',
    '### What Does `ice_ping` Return?'
  ].join('\n');

  assert.deepEqual(searchText(source).headings, [
    ['Platform Notes', 'tcp-platform-notes'],
    ['What Does ice_ping Return?', 'what-does-ice_ping-return']
  ]);
});

test('a See Also section is left out', () => {
  const source = [
    'A proxy is a local handle for a remote Ice object.',
    '',
    '## See Also',
    '',
    '- [Basic Data Encoding](../basic-data-encoding)',
    '',
    '## References',
    '',
    '- A paper on thread pools'
  ].join('\n');

  assert.deepEqual(searchText(source), {
    headings: [['References', 'references']],
    body: [
      'A proxy is a local handle for a remote Ice object.',
      'A paper on thread pools'
    ]
  });
});
