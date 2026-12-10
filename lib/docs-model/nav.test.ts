// Copyright (c) ZeroC, Inc.
//
// Run with: node lib/docs-model/nav.test.ts

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  type DocsVersion,
  SITE_TITLE,
  breadcrumbs,
  buildSideNav,
  activeTrailKeys,
  filterSideNav,
  markdownHref,
  markdownLink,
  navigationPages,
  prevNext,
  sideNavKey,
  trailTo,
  type NavNode,
  type SideNavNode
} from './nav.ts';

const SIDEBAR: NavNode[] = [
  { title: 'Get Started', slug: 'get-started', items: [] },
  {
    title: 'The Slice Language',
    slug: 'slice',
    items: [
      { title: 'Basic Types', slug: 'slice/basic-types', items: [] },
      {
        title: 'User-Defined Types',
        slug: 'slice/user-defined-types',
        items: [
          {
            title: 'Enumerations',
            slug: 'slice/user-defined-types/enumerations',
            items: []
          },
          {
            title: 'Sequences',
            slug: 'slice/user-defined-types/sequences',
            writtenFor: ['cpp'],
            items: []
          }
        ]
      }
    ]
  },
  {
    title: 'Plugins',
    slug: 'plugins',
    items: [
      { title: 'C++ Plug-in API', slug: 'plugins/cpp-plug-in-api', items: [] },
      {
        title: 'Installing a Plug-in',
        slug: 'plugins/installing-a-plug-in',
        items: []
      }
    ]
  }
];

const VERSION: DocsVersion = {
  path: 'ice/3.8',
  title: 'Ice 3.8',
  languages: []
};
const ENUMERATIONS = 'slice/user-defined-types/enumerations';
const SEQUENCES = 'slice/user-defined-types/sequences';
const ENUMERATIONS_HREF = '/ice/3.8/slice/user-defined-types/enumerations';

test('buildSideNav resolves the tree with hrefs', () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.equal(tree[0].href, '/ice/3.8/get-started');
  const slice = tree[1];
  assert.equal(slice.title, 'The Slice Language');
  // Overview, then the chapter's own children.
  assert.equal(slice.items.length, 3);
  const udt = slice.items[2];
  assert.equal(udt.title, 'User-Defined Types');
  assert.equal(udt.items[1].href, ENUMERATIONS_HREF);
});

test('a group becomes a toggle, with its page as Overview', () => {
  // Otherwise one row has to answer two gestures — navigate, and open — and the
  // title cannot be the thing you click to expand.
  const [, slice] = buildSideNav(SIDEBAR, VERSION);
  assert.equal(slice.href, undefined, 'the group row itself does not navigate');
  assert.equal(slice.items[0].title, 'Overview');
  assert.equal(slice.items[0].href, '/ice/3.8/slice');
});

test('a group written for some languages carries them on its row and its Overview', () => {
  // The row is what the sidebar hides for other languages; without them, it
  // would stay visible and open onto nothing but hidden entries.
  const [threading] = buildSideNav(
    [
      {
        title: 'Threading Model',
        slug: 'runtime/threading-model',
        writtenFor: ['cpp', 'java'],
        items: [
          {
            title: 'Thread Pools',
            slug: 'runtime/threading-model/thread-pools',
            writtenFor: ['cpp', 'java'],
            items: []
          }
        ]
      }
    ],
    VERSION
  );
  assert.deepEqual(threading.writtenFor, ['cpp', 'java']);
  assert.deepEqual(threading.items[0].writtenFor, ['cpp', 'java']);
});

test("a page's sidebar label replaces its title, or its group's row title", () => {
  const [notes, runtime] = buildSideNav(
    [
      {
        title: 'Ice 3.8.3 Release Notes',
        slug: 'release-notes/ice-3-8-3/release-notes',
        sidebarLabel: 'Release Notes',
        items: []
      },
      {
        title: 'The Ice Runtime',
        slug: 'runtime',
        sidebarLabel: 'Ice Runtime',
        items: [
          { title: 'Communicator', slug: 'runtime/communicator', items: [] }
        ]
      }
    ],
    VERSION
  );
  assert.equal(notes.title, 'Release Notes');
  assert.equal(notes.href, '/ice/3.8/release-notes/ice-3-8-3/release-notes');
  assert.equal(runtime.title, 'Ice Runtime');
  assert.equal(runtime.items[0].title, 'Overview');
  assert.equal(runtime.items[0].href, '/ice/3.8/runtime');
});

// A group with no page of its own, holding two release pages.
const RELEASES: NavNode[] = [
  { title: 'Compatibility', slug: 'compatibility', items: [] },
  {
    title: 'Release Notes',
    items: [
      { title: 'Ice 3.8.1', slug: 'release-notes/ice-3-8-1', items: [] },
      { title: 'Ice 3.8.0', slug: 'release-notes/ice-3-8-0', items: [] }
    ]
  }
];

test('a group with no page of its own only opens', () => {
  const [, notes] = buildSideNav(RELEASES, VERSION);
  assert.equal(notes.href, undefined);
  assert.deepEqual(
    notes.items.map((item) => item.title),
    ['Ice 3.8.1', 'Ice 3.8.0']
  );
  assert.deepEqual(navigationPages(RELEASES), [
    'compatibility',
    'release-notes/ice-3-8-1',
    'release-notes/ice-3-8-0'
  ]);
});

test('a group with no page of its own stays out of the breadcrumb and the reading order', () => {
  assert.deepEqual(breadcrumbs(RELEASES, VERSION, 'release-notes/ice-3-8-0'), [
    { title: SITE_TITLE, href: '/ice/3.8' },
    { title: 'Ice 3.8.0' }
  ]);
  assert.deepEqual(prevNext(RELEASES, VERSION, 'compatibility', 'cpp'), {
    prev: undefined,
    next: { title: 'Ice 3.8.1', href: '/ice/3.8/release-notes/ice-3-8-1' }
  });
});

const ICE_3_7: DocsVersion = {
  path: 'ice/3.7',
  title: 'Ice 3.7',
  languages: []
};
const WITH_MANUAL: NavNode[] = [
  { title: 'Ice 3.7', slug: '', items: [] },
  {
    title: 'Manual',
    href: 'https://archive.zeroc.com/ice/3.7',
    items: []
  },
  { title: 'Releases', slug: 'releases', items: [] }
];

test('a link goes where it says in the sidebar, and stays out of the reading order', () => {
  const [, manual] = buildSideNav(WITH_MANUAL, ICE_3_7);
  assert.deepEqual(manual, {
    title: 'Manual',
    href: 'https://archive.zeroc.com/ice/3.7',
    items: []
  });
  assert.deepEqual(navigationPages(WITH_MANUAL), ['', 'releases']);
  assert.deepEqual(prevNext(WITH_MANUAL, ICE_3_7, 'releases', 'cpp'), {
    prev: { title: 'Ice 3.7', href: '/ice/3.7' },
    next: undefined
  });
});

test("standing on a group's own page, its Overview, opens the group", () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.deepEqual(activeTrailKeys(tree, '/ice/3.8/slice'), [
    sideNavKey(['The Slice Language'])
  ]);
});

test('trailTo returns every ancestor down to the page', () => {
  assert.deepEqual(
    trailTo(SIDEBAR, ENUMERATIONS)?.map((n) => n.title),
    ['The Slice Language', 'User-Defined Types', 'Enumerations']
  );
  assert.deepEqual(
    trailTo(SIDEBAR, 'get-started')?.map((n) => n.title),
    ['Get Started']
  );
});

test('breadcrumbs trace site -> chapter -> group -> page, and the page is not a link', () => {
  const crumbs = breadcrumbs(SIDEBAR, VERSION, ENUMERATIONS);
  assert.deepEqual(
    crumbs.map((c) => c.title),
    [SITE_TITLE, 'The Slice Language', 'User-Defined Types', 'Enumerations']
  );
  assert.equal(crumbs[0].href, '/ice/3.8');
  assert.equal(crumbs[1].href, '/ice/3.8/slice');
  assert.equal(crumbs[2].href, '/ice/3.8/slice/user-defined-types');
  assert.equal(crumbs[3].href, undefined); // current page
});

test('prevNext walks the whole tree in reading order, across chapters', () => {
  const { prev, next } = prevNext(SIDEBAR, VERSION, ENUMERATIONS, 'cpp');
  assert.equal(prev?.title, 'User-Defined Types');
  assert.equal(next?.title, 'Sequences');
  assert.equal(next?.href, '/ice/3.8/slice/user-defined-types/sequences');

  // The last page of one chapter leads into the next chapter.
  const end = prevNext(SIDEBAR, VERSION, SEQUENCES, 'cpp');
  assert.equal(end.next?.title, 'Plugins');
  assert.equal(end.next?.href, '/ice/3.8/plugins');
});

test('prevNext skips pages not written for the language, but never the page itself', () => {
  // Sequences is written for C++ only.
  assert.equal(
    prevNext(SIDEBAR, VERSION, ENUMERATIONS, 'python').next?.title,
    'Plugins'
  );
  // A Python reader who lands on the C++-only page still gets its neighbors.
  assert.equal(
    prevNext(SIDEBAR, VERSION, SEQUENCES, 'python').prev?.title,
    'Enumerations'
  );
});

test('navigationPages lists every page in reading order', () => {
  assert.deepEqual(navigationPages(SIDEBAR), [
    'get-started',
    'slice',
    'slice/basic-types',
    'slice/user-defined-types',
    ENUMERATIONS,
    SEQUENCES,
    'plugins',
    'plugins/cpp-plug-in-api',
    'plugins/installing-a-plug-in'
  ]);
});

test('activeTrailKeys names every group down to the current page, and nothing else', () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.deepEqual(activeTrailKeys(tree, ENUMERATIONS_HREF), [
    sideNavKey(['The Slice Language']),
    sideNavKey(['The Slice Language', 'User-Defined Types'])
  ]);
});

test('group keys are path-based, so equal titles under different parents differ', () => {
  assert.notEqual(sideNavKey(['Slice']), sideNavKey(['Greeter Example']));
  assert.notEqual(
    sideNavKey(['Slice', 'Interfaces']),
    sideNavKey(['The Ice Runtime', 'Interfaces'])
  );
});

// A filtered tree as titles, with a group's entries after its title.
const outline = (nodes: SideNavNode[]): unknown[] =>
  nodes.map((node) =>
    node.items.length > 0 ? [node.title, outline(node.items)] : node.title
  );

test('filterSideNav keeps each match and the groups down to it', () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.deepEqual(outline(filterSideNav(tree, 'ENUM', 'python')), [
    ['The Slice Language', [['User-Defined Types', ['Enumerations']]]]
  ]);
  assert.deepEqual(outline(filterSideNav(tree, 'plug-in', 'python')), [
    ['Plugins', ['C++ Plug-in API', 'Installing a Plug-in']]
  ]);
});

test('a group whose title matches keeps everything under it', () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.deepEqual(outline(filterSideNav(tree, 'plugins', 'python')), [
    ['Plugins', ['Overview', 'C++ Plug-in API', 'Installing a Plug-in']]
  ]);
});

test('a page not written for the language never matches', () => {
  const tree = buildSideNav(SIDEBAR, VERSION);
  assert.deepEqual(filterSideNav(tree, 'sequences', 'python'), []);
  assert.deepEqual(outline(filterSideNav(tree, 'sequences', 'cpp')), [
    ['The Slice Language', [['User-Defined Types', ['Sequences']]]]
  ]);
});

test("markdownHref is the page's URL with .md appended, or one mapping's copy under it", () => {
  assert.equal(markdownHref(VERSION), '/ice/3.8.md');
  assert.equal(markdownHref(VERSION, ENUMERATIONS), `${ENUMERATIONS_HREF}.md`);
  assert.equal(
    markdownHref(VERSION, ENUMERATIONS, 'cpp'),
    `${ENUMERATIONS_HREF}/cpp.md`
  );
});

test("markdownLink sends a page link to the mapping's copy, and leaves the rest alone", () => {
  // Enumerations and Sequences have a C++ and a Java copy; every other page is one document.
  const copies = (slug: string) =>
    slug === ENUMERATIONS || slug === SEQUENCES ? ['cpp', 'java'] : undefined;
  const SEQUENCES_HREF = `/ice/3.8/${SEQUENCES}`;
  const inJava = (href: string) =>
    markdownLink(VERSION, href, {
      slug: ENUMERATIONS,
      language: 'java',
      copies
    });
  assert.equal(
    inJava(`${SEQUENCES_HREF}#fixed-length`),
    `${SEQUENCES_HREF}/java.md#fixed-length`
  );
  assert.equal(
    inJava(`${SEQUENCES_HREF}?lang=cpp`),
    `${SEQUENCES_HREF}/cpp.md`
  );
  assert.equal(inJava(`${SEQUENCES_HREF}?lang=python`), `${SEQUENCES_HREF}.md`);
  assert.equal(inJava('/ice/3.8'), '/ice/3.8.md');
  assert.equal(inJava('?lang=cpp'), `${ENUMERATIONS_HREF}/cpp.md`);
  assert.equal(
    inJava('#custom-values'),
    `${ENUMERATIONS_HREF}/java.md#custom-values`
  );
  assert.equal(
    inJava('/images/ice/3.8/basics/x.svg'),
    '/images/ice/3.8/basics/x.svg'
  );
  assert.equal(inJava('https://example.com/x'), 'https://example.com/x');

  const inOne = (href: string) =>
    markdownLink(VERSION, href, { slug: 'slice', copies });
  assert.equal(
    inOne(`${SEQUENCES_HREF}#fixed-length`),
    `${SEQUENCES_HREF}.md#fixed-length`
  );
});
