# Writing a Page

Conventions for the pages under `content/`. The [repository README](../README.md) describes where the files go and how a
page and its overlays combine.

## Links

- Link to a page by a path relative to this one, `[Structures](../structures)`, or by its slug under the version,
  `[Enumerations](slice/user-defined-types/enumerations)`.
- Add `#<anchor>` to link to a heading.
- Add `?lang=<language>` to switch the reader to that mapping.
- Link to a type in the API reference by module and name: `[Communicator](api:Ice/Communicator)`. The reader gets the
  type's page in their language's API reference, as `api-links.yaml` lists it, or plain text where it lists none; add a
  new type there. Link to a method by its type and name, as in `[ice_invoke](api:Ice/ObjectPrx.ice_invoke)`. Where the
  text means one language's API, such as the DataStorm C++ classes, link to that page directly.
- Link to the Slice API reference, under `https://code.zeroc.com/ice/3.8/api/slice/`, where the text describes the Slice
  definition itself, or where the type is not generated for every language mapping, such as `IceMX::TopicMetrics`: an
  `api:` link to such a type renders as plain text for the readers of the other mappings.

## Headings

- Headings start at `##` and never skip a level. `## See Also` comes last.
- Titles and headings use Title Case: capitalize every word except articles, coordinating conjunctions, and prepositions
  of four letters or fewer, unless the word comes first or last. A name such as `icegridnode` or npm keeps its own case.
- An anchor is the heading text, lowercased, with hyphens for spaces and without `?`, `(`, or `)`:
  `## Asynchronous Method Dispatch (AMD)` is `#asynchronous-method-dispatch-amd`. When two headings on a page would
  share one, set it: `### Optional Fields {% id="language-mapping-optional-fields" %}`.

## Lists

- A list of terms and their definitions gives each item as the term in bold followed by the definition, which starts
  with a capital letter: `- **Efficiency** Oneway invocations…`. A term the reader types, such as an attribute value or
  an enumerator, is code instead of bold, and a colon separates it from the definition:
  ``- `on-demand`: IceGrid activates…``.

## Values

- Write a value the reader types or matches as code, exactly as Ice accepts it, with no digit grouping or unit: the
  default value is `0`, set `IceSSL.VerifyPeer` to `2`.
- Write an amount or a limit as a quantity in prose, with its unit: 60 seconds, 10 MB, at most 2,097,151 KiB.

## Tags

| Tag                                                                                                 | Use                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{% language-section name="…" /%}`                                                                  | In a shared page, a slot for the language overlays. In an overlay, `{% language-section name="…" %}…{% /language-section %}` is what that language adds there; an overlay leaves out the slots it adds nothing to.              |
| `{% iflang langs="cpp,java" %}`                                                                     | A block or inline span shown only for those languages.                                                                                                                                                                          |
| `{% callout type="…" title="…" %}`                                                                  | A note box. `type` is `note`, `tip`, `important`, `warning`, `danger`, `deprecated`, or `compatibility`.                                                                                                                        |
| `{% id="…" %}`                                                                                      | After a heading, sets its anchor.                                                                                                                                                                                               |
| `{% property-synopsis %}`, `{% property-description %}`                                             | The two parts of a property reference entry, under the property's heading.                                                                                                                                                      |
| `{% title="…" %}`                                                                                   | After a fence's language, captions the code block.                                                                                                                                                                              |
| `{% snippet file="…" name="…" /%}`                                                                  | A fenced code block cut from a source file under `content/ice/<version>/`: the lines between `// <name>` and `// </name>` marker lines (`#` and `%` work too). The fence language comes from the file extension, or `lang="…"`. |
| `{% aside %}`                                                                                       | Two columns side by side.                                                                                                                                                                                                       |
| `{% divider /%}`                                                                                    | A horizontal rule.                                                                                                                                                                                                              |
| `{% sup %}…{% /sup %}`                                                                              | Superscript text, such as the exponent in `2{% sup %}31{% /sup %}`. Use it for exponents: the site font draws only ¹, ², and ³ of the Unicode superscript digits.                                                               |
| `{% nowrap %}…{% /nowrap %}`                                                                        | Text kept on one line, such as a name with a hyphen: `{% nowrap %}Objective-C{% /nowrap %}`. A browser may break a line after any hyphen.                                                                                       |
| `{% step title="…" %}`                                                                              | A collapsible, numbered step in a walkthrough.                                                                                                                                                                                  |
| `{% prerequisites %}`                                                                               | A "Before you begin" box.                                                                                                                                                                                                       |
| `{% next-steps %}`                                                                                  | A "Next steps" box of links.                                                                                                                                                                                                    |
| `{% grid %}`, `{% card %}`, `{% selection /%}`, `{% releases %}`, `{% release %}`, `{% showcase %}` | The front page's layout.                                                                                                                                                                                                        |

- Block tags go on their own line. Under a list item or quote, a tag spanning several lines needs a blank line above it.
- An inline closer has no space before it: `word{% /iflang %}`.
- A `{% release name="…" date="…" %}` row holds the release's links, such as its notes and supported platforms, as
  ordinary Markdown links.

## Images

- Store a shared figure once and reference it from every page that uses it.
- A paragraph holding only an image renders as a figure; an image in a sentence stays inline. Use a plain image URL. See
  the [diagram style guide](../diagrams/STYLE-GUIDE.md) for SVG.

## Frontmatter

| Field                    | Use                                                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`                  | The page title, and its `h1`.                                                                                                                                                                                                  |
| `pages`                  | The pages under this one, in sidebar order. A folder with no page of its own lists its `title` and `pages` in an `index.yaml`. An entry `{ title, href }` is a link to a page outside the content, such as an archived manual. |
| `sidebarLabel`           | What the sidebar says for the page in place of its title; on a page with `pages`, the group's row.                                                                                                                             |
| `description`            | A subtitle under the title, and the page's meta description. Search matches against it.                                                                                                                                        |
| `type`                   | The page's kind, shown as a badge above the title and on its search hits: `tutorial`, `how-to`, `concept`, `reference`, `troubleshooting`, or `release-note`.                                                                  |
| `languages`              | The languages a shared page is written for. The sidebar and search leave it out for the others, whose readers get a note instead of its text.                                                                                  |
| `shape: wide`            | Gives the page a wider column, for a page that is not an essay, such as the front page.                                                                                                                                        |
| `showAside: false`       | Drops the right rail.                                                                                                                                                                                                          |
| `showReadingTime: false` | Drops the reading time.                                                                                                                                                                                                        |
| `showDividers: false`    | Drops the rule under each `##` heading.                                                                                                                                                                                        |
