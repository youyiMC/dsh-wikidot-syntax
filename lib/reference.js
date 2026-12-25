export const INLINE_FORMATTING_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:inline-formatting'
export const TEXT_SIZE_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:text-size'
export const PARAGRAPHS_AND_NEWLINES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:paragraphs-and-newline'
export const TYPOGRAPHY_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:typography'
export const LITERAL_TEXT_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:literal-text'
export const UNIVERSAL_ESCAPING_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:universal-escaping'
export const COMMENTS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:comments'
export const HEADINGS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:headings'
export const TABLE_OF_CONTENTS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:table-of-contents'
export const HORIZONTAL_RULES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:horizontal-rules'
export const LISTS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:lists'
export const DEFINITION_LISTS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:definition-lists'
export const BLOCK_QUOTES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:block-quotes'
export const COLLAPSIBLE_BLOCKS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:collapsible-blocks'
export const FOLDABLE_LIST_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:foldable-list'
export const LINKS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:links'
export const IMAGES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:images'
export const NOTES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:notes'
export const HTML_BLOCKS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:html-blocks'
export const CODE_BLOCKS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:code-blocks'
export const TABLES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:tables'
export const BLOCK_FORMATTING_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements'
export const MATH_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:math'
export const FOOTNOTES_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:footnotes'
export const BIBLIOGRAPHY_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:bibliography'
export const DATE_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:date'
export const INCLUDE_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:include'
export const EMBEDDING_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:embedding'
export const EMBEDDING_CODE_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:embedding-code'
export const IFTAGS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:iftags'
export const ATTACHMENT_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:attachment'
export const USERS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:users'
export const SOCIAL_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:social-bookmarking'
export const BUTTONS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:buttons'
export const TAG_BUTTONS_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:tag-buttons'
export const LAYOUT_SOURCE =
  'https://www.wikidot.com/doc-wiki-syntax:layout'

const INLINE_FORMATTING_GUIDE = `# Inline Formatting — verified authoring reference

Use these constructs in Wikidot source. The right side is the intended rendered meaning, not source to paste.

- \`//text//\` — italics.
- \`**text**\` — bold.
- \`//**text**//\` — italics outside, bold inside; both apply to the same text.
- \`__text__\` — underline.
- \`--text--\` — strikethrough.
- \`{{text}}\` — monospace (teletype).
- \`normal^^text^^\` — superscript the \`text\` portion only; the carets disappear.
- \`normal,,text,,\` — subscript the \`text\` portion only; the commas disappear.
- \`[!-- comment --]\` — an invisible comment; it produces no output.
- \`[[span style="color:red"]]text[[/span]]\` — a styled span. Inline formatting can nest inside, for example \`[[span style="color:red"]]custom //span// element[[/span]]\`.
- \`##blue|text##\` — a predefined color. \`##44FF88|text##\` uses a custom hex color.
- \`[[span_]]text[[/span]]\` or \`[[span_ ]]text[[/span]]\` — removes outer whitespace and line breaks at the span boundaries to avoid stray lines or paragraphs in inline HTML; internal single line breaks are preserved.
- \`[[span id="mySpan"]]text[[/span]]\` — the user-defined id is emitted as \`u-mySpan\`. If the source already says \`id="u-mySpan"\`, it is not prefixed again.

Important limits:

- This guide covers only the official Inline Formatting chapter.
- \`wikidot_render\` returns ftml's HTML, which is not byte-for-byte identical to legacy Wikidot HTML. In particular, ftml uses \`<u>\`, \`<s>\`, and \`<code class="wj-monospace">\` where the official page shows styled spans or \`<tt>\`.
- ftml preserves the custom color \`#44FF88\`, while the official documentation preview displays that example as \`#229966\`.
- Validate the concrete snippet with \`wikidot_render\` before putting it on a page.`

const TEXT_SIZE_GUIDE = `# Text Size — verified authoring reference

Text size uses an opening and closing tag: \`[[size VALUE]]text[[/size]]\`. Size tags can be nested, including different units and keywords.

Relative sizes:

- \`[[size smaller]]text[[/size]]\` — one step smaller than the current font.
- \`[[size larger]]text[[/size]]\` — one step larger than the current font.
- \`[[size 80%]]text[[/size]]\` — percent of the current size. The page's examples include 80%, 100%, and 150%.
- \`[[size 0.8em]]text[[/size]]\` — relative em size. The page's examples include 0.8em, 1em, and 1.5em.

Absolute sizes:

- \`[[size xx-small]]text[[/size]]\`, \`[[size x-small]]text[[/size]]\`, \`[[size small]]text[[/size]]\`, \`[[size large]]text[[/size]]\`, \`[[size x-large]]text[[/size]]\`, \`[[size xx-large]]text[[/size]]\`.
- \`[[size 7px]]text[[/size]]\` and \`[[size 18.75px]]text[[/size]]\` use absolute pixels.
- Wikidot's classic Size parser additionally accepts the keyword \`medium\`, although the current documentation page does not list it.

Value limits:

- Numeric sizes are valid only with \`em\`, \`%\`, or \`px\`.
- The number before the unit must be 1–5 characters long and contain digits with at most one decimal point. For example, \`18.75px\` is valid; \`123456px\` and \`12pt\` are not documented forms.
- \`[[size ...]]\` supports relative and absolute values in the same tag syntax. Nested tags inherit their parent's context.

Rendering and fallback caveats:

- ftml emits \`<span style="font-size: VALUE;">text</span>\` and can wrap the result in a paragraph. The space after the colon is a formatting difference; the size value and span semantics match the official examples.
- The patched ftml validates the size value in the kernel. Invalid values such as \`12pt\`, \`huge\`, \`123456px\`, or \`12px; color:red\` fall back to literal text with a \`block-size\` warning (\`block-malformed-arguments\`); the warning's reanchor is \`text-size-value\` and points to this \`text-size\` chapter.
- Valid keywords (including legacy \`medium\`) and numeric values with lowercase \`em\`/\`px\`/\`%\` render as \`<span style="font-size: VALUE;">\`.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const PARAGRAPHS_AND_NEWLINES_GUIDE = `# Paragraphs and newlines — verified authoring reference

In ordinary paragraph text:

- One newline starts a new line inside the same paragraph and renders as a \`<br>\`.
- Two newlines separate paragraphs and close/open the surrounding \`<p>\` elements.
- Two or more consecutive newlines still create only one paragraph break; they do not create extra empty paragraphs.
- Lines containing only spaces count as blank lines and collapse into the same single paragraph break. Leading and trailing blank lines are trimmed.

Forced line break without starting a new paragraph:

- End a line with a space and an underscore, then the newline: \` _\`. The space and underscore are removed and a line break is inserted.
- Use this in tables or divs where a normal newline may not render as a break.
- Repeat \` _\` on consecutive lines to produce multiple breaks. For example, a line ending with \` _\`, two following lines that each contain \` _\`, and then a text line produce three breaks before that text, all in one paragraph.
- The underscore must be at the end of the line and preceded by a space. A line ending in \`_ \` (trailing space after the underscore) is not the marker.

Rendering and compatibility caveats:

- ftml emits HTML5 \`<br>\`; the official page's HTML uses \`<br />\`. Line breaks inserted immediately after a \`<br>\` in the page's HTML source are formatting only.
- ftml additionally recognizes a bare \`_\` at the start of a line as a forced break. The official page specifies the space-plus-underscore form, so write \` _\` explicitly.
- \`[[lines N]]\` / \`[[newlines N]]\` are ftml Wikijump extensions, not official Wikidot syntax. The patched ftml rejects them in Wikidot layout: they stay literal text with a \`block-lines\` warning (\`not-supported-mode\`). Use normal blank lines for paragraphs and the \` _\` marker for a forced break inside a paragraph.
- \`wikidot_render\` no longer needs a separate conformance finding for these blocks; the kernel warning is authoritative.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const TYPOGRAPHY_GUIDE = `# Typography — verified authoring reference

The documented source-to-output forms are:

\`\`\`
\`\`quotation''    → “quotation”
\`quotation'      → ‘quotation’
,,quotation''    → „quotation”
<<quotation>>    → «quotation»
>>quotation<<    → »quotation«
dots...           → dots…
em -- dash        → em — dash
\`\`\`

Rules:

- Double curly quotation marks use two backticks to open and two apostrophes to close.
- Single curly quotation marks use one backtick to open and one apostrophe to close.
- Low double quotation marks use two commas to open and two apostrophes to close.
- \`<<\` becomes « and \`>>\` becomes ». Thus \`<<quotation>>\` is «quotation» and \`>>quotation<<\` is »quotation«.
- Three ASCII periods become an ellipsis: \`dots...\` → \`dots…\`.
- A double hyphen becomes an em dash only in the documented spaced form: \`em -- dash\` → \`em — dash\`. Keep a space on both sides.
- Ordinary straight double quotes and apostrophes are not these markers; use the punctuation forms above deliberately.

Rendering and compatibility caveats:

- ftml also accepts spaced ellipsis spellings such as \`. . .\`. The official page's documented shorthand is the three-period \`...\` form.
- The patched ftml converts \`--\` to an em dash only when it is surrounded by literal spaces (\` -- \`). Unspaced pairs such as \`word--word\` or a bare \`--\` stay literal and produce parse warnings (including \`dash\`/fallback); valid \`--strikethrough--\` pairs still render as strikethrough. No conformance finding is needed for this spacing now.
- When a whole line begins with \`>>...<<\` and has no other angle-bracket markup on that line, plain ftml would mistake the leading \`>>\` for nested blockquotes. \`wikidot_render\` hides that conflict with an invisible comment. When it does, the result has \`sourceAdjusted: true\` and warning spans refer to the adjusted source.
- A line-leading \`>>\` that is genuinely part of a nested blockquote with other angle-bracket markup, such as \`>>quoted <<yes>>\`, is left as a blockquote. If you need reverse guillemets plus more text at a source line start, put a space before the first \`>>\` or wrap the guillemet in explicit inline markup such as \`[[span]]>>quotation<<[[/span]]\`.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const LITERAL_TEXT_GUIDE = `# Literal Text — verified authoring reference

Use double at-signs around text to escape Wikidot parsing and display it literally:

\`\`\`
This //text// gets **parsed**.

@@This //text// does not get **parsed**.@@
\`\`\`

- The first line renders with italics and bold. The second renders the characters \`//\`, \`**\`, and everything between the two \`@@\` pairs literally.
- ftml wraps raw text in \`<span style="white-space: pre-wrap;">...</span>\`, matching the official page's HTML.
- Raw content is HTML-escaped: \`@@<b>bold</b>@@\` displays the tag characters; it does not create active HTML.
- Literal spans are inline. Keep both \`@@\` delimiters on the same line; a newline inside the intended span cancels it, leaving the text and markers with parse warnings.
- Use \`@@...@@\` for raw text that should skip parsing without entity decoding. The related \`@<...>@\` form belongs to Universal Escaping and decodes HTML entities; see the \`universal-escaping\` reference chapter.
- ftml runs typography preprocessing before raw-text extraction, which can otherwise convert quote or ellipsis markers inside raw text. \`wikidot_render\` protects those characters inside \`@@...@@\` and restores them, so those typography markers match their source characters.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const UNIVERSAL_ESCAPING_GUIDE = `# Universal Escaping — verified authoring reference

Use \`@<...>@\` to insert arbitrary characters or HTML entities literally. Inside the sequence, encode \`&\` as \`&amp;\`, \`<\` as \`&lt;\`, and \`>\` as \`&gt;\`.

The official page's live example decodes as follows:

- \`@<U umlaut: &#252;>@\` → \`U umlaut: ü\`
- \`@<[[code]]>@\` → \`[[code]]\` (not a code block)
- \`@<Hello world @@ !!!!>@\` → \`Hello world @@ !!!!\`
- \`@<Something **not** bold>@\` → \`Something **not** bold\`
- \`@<[[module ListPages]]>@\` → \`[[module ListPages]]\`
- \`@<Copyright sign: &copy;>@\` → \`Copyright sign: ©\`
- \`@<[[/code]]>@\` → \`[[/code]]\`
- \`@<@&lt;>@\` → \`@<\`
- \`@<&gt;@>@\` → \`>@\`

Rules:

- Named entities such as \`&copy;\`, numeric entities such as \`&#252;\`, and Unicode numeric entities such as \`&#8212;\` are decoded. Unknown entity names remain unchanged.
- The decoded content is shown literally, not parsed as Wikitext or active HTML. \`@<Something **not** bold>@\` displays the asterisks.
- Keep the whole escape on one line. The closing delimiter is \`>@\`.
- Encoding \`<\` and \`>\` inside the sequence with entities is how you display angle brackets and wiki-like syntax without starting tags.
- This differs from Literal Text \`@@...@@\`, which does not decode HTML entities.

Rendering and compatibility caveat:

- Plain ftml treats \`@<...>@\` like Raw without entity decoding. \`wikidot_render\` performs the documented decoding and protects the result as literal text. When a call contains any \`@<...>@\` escape, the result carries \`entityEscapesDecoded: true\` and warning spans refer to the adjusted source.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const COMMENTS_GUIDE = `# Comments — verified authoring reference

A source comment is enclosed in \`[!--\` and \`--]\`. It is not rendered in the compiled page.

\`\`\`
[!--
This text will not be rendered.
--]
\`\`\`

- Comments can be inline, such as \`before [!-- hidden --] after\`, or span multiple lines as in the official example.
- The comment delimiters and all text between them disappear from the HTML output; a comment-only document produces an empty HTML string.
- Use the square-bracket form \`[!-- ... --]\`, not HTML \`<!-- ... -->\`.
- A comment inside \`[[code]]\`, a raw \`@@...@@\` span, or another literal context stays visible as literal characters because that context is not parsed.
- An unclosed \`[!--\` does not crash: ftml falls back to showing the source literally and reports a comment/end-of-input warning in \`warnings\`.
- Comments do not become AST nodes; they are consumed during parsing.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const HEADINGS_GUIDE = `# Headings — verified authoring reference

Start a source line with one or more \`+\` characters to create a heading. The number of plus signs is the heading level:

\`\`\`
+ Level 1 Heading
++ Level 2 Heading
+++ Level 3 Heading
++++ Level 4 Heading
+++++ Level 5 Heading
++++++ Level 6 Heading
\`\`\`

Rules from the official page and verified behavior:

- Use one through six plus signs for \`<h1>\` through \`<h6>\`. Seven or more plus signs are not a heading.
- Write a space between the plus run and the heading text, as in \`+ Level 1 Heading\`. \`+Heading\` is plain paragraph text in ftml.
- The plus signs must be at the start of a line. A leading space or an inline \`+\` does not start a heading.
- Headings support ordinary inline formatting in their text, for example \`++ **Bold** //italic// heading\`.
- Heading levels may skip numbers or appear in any order; each heading uses the level given by its own plus count.

Rendering details:

- ftml renders each heading as \`<hN id="tocK">...</hN>\` (for example \`<h2 id="toc0">Level 2 Heading</h2>\`).
- The AST stores a \`container.type.header\` with \`level\` and \`has-toc\`; headings also feed the syntax tree's \`table-of-contents\` list with \`#tocK\` links.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const TABLE_OF_CONTENTS_GUIDE = `# Table of Contents — verified authoring reference

Put a TOC tag on its own source line to generate a linked list of headings:

- \`[[toc]]\` — normal table of contents.
- \`[[f>toc]]\` — right-floating table of contents.
- \`[[f<toc]]\` — left-floating table of contents.

Heading filtering:

- Append an asterisk after the heading pluses: \`+* Hidden\`, \`++* Also hidden\`.
- \`+* This heading\` appears as an \`<h1>\` but is omitted from the TOC and has no generated \`tocN\` id.
- A space is required after the asterisk: \`+*Hidden\` is plain paragraph text in ftml, not a heading.

Rendering and compatibility caveats:

- Headings that remain in the TOC get \`#toc0\`, \`#toc1\`, ... links in order. The syntax tree's \`table-of-contents\` list mirrors the generated list.
- ftml renders the TOC with Wikijump-style markup: an outer \`<div id="wj-toc">\`, an action bar, a title, and a \`wj-toc-list\`. Floating forms add \`wj-float-right\` or \`wj-float-left\` classes. This is semantically a TOC but not byte-for-byte legacy Wikidot HTML.
- ftml accepts \`[[toc]]\` inline or with trailing text, although the official page says to put it on its own line. Follow the documented own-line form.
- With no headings, the TOC container renders with an empty list.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const HORIZONTAL_RULES_GUIDE = `# Horizontal Rules — verified authoring reference

Use **four or more dashes** at the start of a source line to create a horizontal rule:

\`\`\`
----
\`\`\`

- \`----\`, \`-----\`, \`------\`, and longer dash runs all render one \`<hr>\`.
- The dashes must be at the start of a line. \`before ---- after\` or an indented \` ----\` is not a rule.
- Three dashes alone on a line (\`---\`) are not enough according to the official page. The patched ftml treats them as ordinary text (em dash + hyphen), not as \`<hr>\`.
- \`---- text\` is accepted by ftml as a rule followed by a paragraph containing \`text\`, but the documented form is the dash run alone. Put the rule on its own line.
- Inline dashes, dashes inside paragraphs, code blocks, raw text, and comments do not create rules.
- ftml emits HTML5 \`<hr>\`. Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const LISTS_GUIDE = `# Lists — verified authoring reference

## Bulleted lists

- Start each item on a line with \`*\` followed by a space: \`* Bullet 1\`.
- Indent a sub-item with leading spaces before its asterisk:

  \`\`\`text
  * Bullet 1
  * Bullet 2
   * Bullet 2.1
  \`\`\`

- To continue the same item on another line, end the line with a space and underscore (\` _\`), then continue on the next line: \`* Bullet 1 _\` followed by \`another line\`. Do not put anything after the underscore.

## Numbered lists

- Use \`#\` followed by a space instead of \`*\`: \`# Item 1\`, \`# Item 2\`, and an indented \` # Item 2.1\` for a nested item.
- The same space-plus-underscore continuation rule applies: \`# Item 1 _\` followed by a continuation line.
- Bulleted and numbered items can be mixed in one list.

## Advanced lists

- Use \`[[ul]]...[[/ul]]\`, \`[[ol]]...[[/ol]]\`, and \`[[li]]...[[/li]]\` blocks for explicit nested lists.
- \`[[ul]]\`, \`[[ol]]\`, and \`[[li]]\` accept \`id\`, \`class\`, \`data-*\`, and \`style\` arguments. Nested lists go inside an \`[[li]]\` block.
- The underscore forms \`[[ul_]]\`, \`[[ol_]]\`, \`[[li_]]\` (and their closing tags) trim whitespace around the block, preventing stray \`<br>\` or spaces in nested markup. For example, a clean nested list uses \`[[ul_]]\`, \`[[li_]]...[[/li_]]\`, and \`[[ol_]]...[[/ol_]]\`.
- User-defined IDs are prefixed with \`u-\` in rendered HTML: \`[[ul id="myAdvancedList"]]\` renders \`id="u-myAdvancedList"\`. If the source already has \`id="u-myAdvancedList"\`, it is not prefixed again.
- Close each \`[[ul]]\`, \`[[ol]]\`, and \`[[li]]\` with its matching end tag.

Compatibility notes:

- ftml requires a space after the native \`*\` or \`#\` markers; \`*Item\` and \`#Item\` are plain paragraph text.
- For shorthand bulleted/numbered lists, ftml's HTML places a nested list as a sibling after the enclosing item rather than inside that \`<li>\`. The displayed indentation/level structure is preserved. Use advanced \`[[li]]\` markup when you need control over exact nested HTML.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const DEFINITION_LISTS_GUIDE = `# Definition Lists — verified authoring reference

Create definition (description) lists by starting a line with \`: \`, then the term, then \` : \`, then the definition:

\`\`\`text
: Item 1 : Something
: Item 2 : Something else
\`\`\`

This renders as a \`<dl>\` with one \`<dt>\` term and \`<dd>\` definition per line:
\`<dl><dt>Item 1</dt><dd>Something</dd><dt>Item 2</dt><dd>Something else</dd></dl>\`.

Rules:

- Keep the leading colon and space at the start of the line: \`: Item : Definition\`.
- Separate the term from the definition with a colon surrounded by spaces: \`Item 1 : Something\`. Without the spaced colon the line stays a paragraph.
- An empty term, empty definition, or line with only one colon field is not a definition-list entry in ftml; it falls back to paragraph text.
- Terms and definitions may contain ordinary inline formatting, for example \`: **Term** : //definition//\`.

Multi-line definitions:

- End the line with a space and underscore (\` _\`), then continue on the next line:
  \`: Item 1 : Something _\` followed by \`another line\`.
- This renders a \`<br>\` inside the same \`<dd>\`: \`<dt>Item 1</dt><dd>Something<br>another line</dd>\`.
- Do not put anything after the underscore. The next \`: Item 2 : Something else\` line starts the next term/definition pair.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const BLOCK_QUOTES_GUIDE = `# Block Quotes — verified authoring reference

Start a line with one or more \`>\` characters, then a space and the quoted text:

\`\`\`text
> Indent me! Quoted text.
>
> Another block, leading to...
>> Nested second level.
\`\`\`

Rules:

- A single \`>\` followed by a space marks a first-level blockquote; \`>>\` marks a second level, and more \`>\` characters continue nesting.
- A line containing only \`>\` creates a paragraph boundary inside the blockquote. A blank line ends the blockquote.
- Consecutive quoted lines stay in the same paragraph and become a \`<br>\`, unless they were joined with a backslash.
- To continue the same quoted paragraph across lines, end the line with a backslash (\`\\\`), then continue on the next line. The backslash and newline are removed.
- Text after the quoted region returns to normal paragraphs.

Rendering and ftml notes:

- The official example with backslash continuations, a \`>\` paragraph gap, and a \`>>\` nested quote renders as nested \`<blockquote><p>...</p></blockquote>\` blocks.
- ftml also accepts \`>Hello\` without a space after \`>\`; the page says to use a space. Follow the documented \`> text\` form.
- A leading space before \`>\` does not start a blockquote.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const COLLAPSIBLE_BLOCKS_GUIDE = `# Collapsible Blocks — verified authoring reference

Use \`[[collapsible show="..." hide="..."]]...[[/collapsible]]\` to place content behind a show/hide control:

\`\`\`text
[[collapsible show="+ Show whatever" hide="- Hide whatever"]]
Whatever text to show/hide.
[[/collapsible]]
\`\`\`

Rules from the official page:

- Put the opening \`[[collapsible ...]]\` and closing \`[[/collapsible]]\` tags on their own lines; the page says the parser will not recognize them otherwise. ftml also tolerates inline usage, but follow the own-line form.
- Inside the block, ordinary Wikidot formatting works as in normal text.
- Default labels are \`+ show block\` and \`- hide block\`; override them with \`show="..."\` and \`hide="..."\`.
- \`hideLocation="both"\` shows the hide link at both top and bottom. Other values are \`top\` (default) and \`bottom\`.
- \`folded="no"\` renders the block expanded by default, while still allowing the user to hide it.
- Blocks can be nested.

Rendering notes:

- ftml renders the control as HTML \`<details class="wj-collapsible">\` with \`<summary>\` and a \`wj-collapsible-content\` body; this is its own HTML, not byte-identical legacy Wikidot markup.
- ftml's built-in default show label is \`+ open block\`, while the official page says the default is \`+ show block\`. To reproduce the documented label, pass \`show="+ show block"\` explicitly (and optionally \`hide="- hide block"\`).
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const FOLDABLE_LIST_GUIDE = `# Foldable List Container — verified authoring reference

The Foldable List is a **CSS/JavaScript container class**, used by wrapping nested lists in a div:

\`\`\`text
[[div class="foldable-list-container"]]
* Links
 * Wikidot
  * [*http://www.wikidot.com/doc Documentation]
  * [*http://www.wikidot.com/doc:wiki-syntax wiki-syntax]
 * Search Engines
  * [*http://www.google.com Google]
* Main Category 1
 * [# Main 1 - Sub 1]
 * [# Main 1 - Sub 2]
[[/div]]
\`\`\`

Rules:

- Use \`[[div class="foldable-list-container"]]...[[/div]]\` as the outer container; inside it use ordinary bulleted \`*\` lists with leading-space indentation for levels.
- The official example shows 3 levels: top-level categories, second-level groups, and third-level links.
- \`[*URL label]\` creates an external link; \`[# label]\` creates a placeholder link with \`href="javascript:;"\`.
- The page notes the class can now be used anywhere, not only in a sidebar.
- ftml preserves the outer \`<div class="foldable-list-container">\`, the nested lists, and the links in the rendered HTML.

Important runtime limitation:

- Folding/unfolding is performed by Wikidot's theme JavaScript, not by the parser. ftml renders the markup/class but does not add folding scripts by itself; this plugin can verify the structure but not the browser click behavior.
- Native nested lists in ftml's HTML appear as nested \`<ul>\` siblings after their parent \`<li>\` (as in the Lists chapter), rather than as children inside that \`<li>\`.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const LINKS_GUIDE = `# Links — verified authoring reference

## Internal links

- Use three brackets: \`[[[link-to-a-page]]]\` or with a label \`[[[some page| custom text]]]\`.
- Destinations are normalized to lowercase page slugs; characters such as quotes and semicolons are removed by ftml's page-slug normalization while the display text keeps its original form.
- Category pages: \`[[[category: sample page]]]\` links to the \`category:sample-page\` slug.
- Anchor: \`[[[doc#toc1|Section 1]]]\`, or \`[[[doc#toc1]]]\` (shows the page name).
- Home page: \`[[[/| Home]]]\`.
- The empty-label form \`[[[some page|]]]\` is documented to use the target page's stored title. ftml itself has no site title lookup, so by default it emits \`TODO: actual title (wikidot some-page)\` and the plugin reports \`[links/empty-link-label-title-unavailable]\`. Supply a \`pageTitles\` map to \`wikidot_render\` (keys: page slug, \`site/page\`, or \`site:page\`; values: display titles) to resolve the link's HTML and AST label. Use an explicit label when no title data is available.
- An unlabeled page anchor link such as \`[[[doc#toc1]]]\` displays the page name \`doc\` (the fragment is kept in the href but hidden from the label), matching the official table.

## URLs

- Triple-bracket named links: \`[[[http://www.wikidot.com | Wikidot]]]\`; add \`*\` before the URL for a new window/tab: \`[[[*http://www.wikidot.com | Wikidot]]]\`.
- Local site paths: \`[[[/category:page/option1/option2 | link text]]]\`.
- Bare URLs become links automatically. Single-bracket named links: \`[http://www.wikidot.com wikidot]\`; prefix \`*\` inside the bracket for a new window.
- \`[[a href="http://www.wikidot.com" class="x" data-x="1"]]Wikidot[[/a]]\` supports attributes; underscore forms such as \`[[a_ ...]]\` trim surrounding whitespace.
- \`[# empty link]\` produces \`href="javascript:;"\`; \`[/category:page link text]\` is the local-path single-bracket form.

## Anchors

- Define: \`[[# anchor-name]]\` renders \`<a name="u-anchor-name"></a>\` (user-ID isolation adds \`u-\`).
- Reference: \`[#anchor-name text to display]\` links to \`#anchor-name\`.

## Emails

- Plain \`support@example.com\` becomes a \`mailto:\` link wrapped in \`<span class="wiki-email">\`.
- The patched ftml parses both bare \`support@example.com\` (as \`wiki-email\`) and the official single-bracket forms: \`[support@example.com email me!]\` → a \`mailto:support@example.com\` link labelled \`email me!\`, and \`[support@example.com]\` → the address as its own label.
- **Limitations:** ftml does not perform Wikidot's client-side scrambling (it emits a plain mailto address).

## InterWiki

- Official syntax: \`[wikipedia:Albert_Einstein]\`, \`[wikipedia:Albert_Einstein Albert]\`, \`[wikipedia:it:Albert_Einstein Albert]\`; also \`google:\`, \`dictionary:\`, \`duckduckgo:\`, \`commons:\`.
- The patched ftml supports the official single-bracket form directly: \`[wikipedia:Albert_Einstein]\` → \`https://wikipedia.org/wiki/Albert_Einstein\`, and \`[wikipedia:Albert_Einstein Albert]\` shows \`Albert\`. When no label is given, the target path after the prefix is displayed. Unknown prefixes remain literal/invalid.
- The internal \`[[[!wikipedia:Albert_Einstein|Albert]]]\` triple-bracket form is still accepted for compatibility, but is not the official page syntax.

## Magic URIs

- Wikidot path suffixes such as \`/page-name/title/whatever\`, \`/parentPage/parent-page-name\`, \`/noredirect/true\`, \`/tags/tag1,tag2\`, and \`/norender/true\` are passed through as link targets by ftml.
- They are ordinary URLs from the parser's point of view; ftml does not implement the server-side edit/redirect behaviour.

## Hash Magic URIs

- \`#_wantedpages\`, \`#_orphanedpages\`, \`#_draftpages\`, \`#_editpage\`, \`#_edittags\`, \`#_history\`, \`#_files\`, and \`#_sitetools\` are site runtime fragments. ftml preserves them when present in a link URL; a bare fragment alone remains plain text.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const IMAGES_GUIDE = `# Images — verified authoring reference

## Single images

Syntax: \`[[image image-source attribute1="value1" ...]]\`.

Allowed attributes: \`link\`, \`alt\`, \`title\`, \`width\`, \`height\`, \`style\`, \`class\`, and \`size\`.

- \`link\` can be a wiki page, URL, or \`#anchor\`; prefix it with \`*\` to open in a new window, and use \`link="#"\` to disable the automatic link.
- Official \`size\` values are \`square\`, \`thumbnail\`, \`small\`, \`medium\`, \`medium640\`, \`large\`, \`original\` (some Flickr-only). The patched Wikidot renderer maps local-image \`square\`/\`thumbnail\`/\`small\`/\`medium\` presets to the official resized-images URL shape (\`…/local--resized-images/{page}/{file}/{size}.jpg\`), removes the inert \`size\` attribute, and supplies the filename as default \`alt\` unless an explicit alt is present. Size is not applied to plain external URLs; Flickr-specific \`medium640\`/\`large\`/\`original\` remain unsupported unless the caller supplies an already-resized URL via \`imageSources\`.
- Sources may be a URL, a local attachment filename, \`:first\` (first image attached to the current page), another page's \`/page/filename\`, or \`flickr:photoid\` / \`flickr:photoid_secret\`. The local parser has no attachment/Flickr lookup; pass \`imageSources\` to \`wikidot_render\` mapping each special token to its concrete image URL (for example \`{":first":"example.jpg"}\` or \`{"flickr:83001279":"https://live.staticflickr.com/...jpg"}\`). Matching \`<img src>\` and AST source are replaced; unmapped tokens remain attachment-path placeholders with \`images/special-sources-not-resolved\` conformance. Flickr's automatic link to the original photo page is not generated by this local adapter; provide an explicit \`link\` if needed.
- Alignment prefixes: \`[[=image ...]]\` centered, \`[[<image ...]]\` left, \`[[>image ...]]\` right, \`[[f<image ...]]\` left-floating, \`[[f>image ...]]\` right-floating. ftml wraps these in \`image-container align*\` / \`float*\` divs.
- To open the linked document in a new window, prepend \`link\` with \`*\` or prepend an automatically linking source (such as \`flickr:\`) with \`*\`.

## Gallery of images

- Syntax: \`[[gallery size="image-size"]]\` ... lines beginning \`: image-source attributes...\` ... \`[[/gallery]]\`, with the gallery tags on their own lines.
- Gallery attributes: \`size\` (square, thumbnail, small, medium), \`order\` (name, name desc, created_at, created_at desc), \`viewer\` (yes/no/true/false); deprecated order values include nameDesc, dateAdded, dateAddedDesc.
- Without a list, a gallery shows attached images of the current page; with a list, only listed images (URLs are not allowed there). Per-image attributes include \`link\` and \`alt\`.
- The patched ftml parses the gallery block into a \`<div class="gallery">\` containing \`<img>\` children. Each \`: image-source\` entry becomes an image using the gallery \`size\` preset (default \`thumbnail\`), optional \`alt\`, and optional \`link\` (prefix \`*\` for a new window). Listed sources must be local page attachments; URLs in the list are rejected with a warning.
- **Runtime limit:** a gallery with no explicit list means "all image attachments on this page"; the parser cannot enumerate attachments, so it returns an empty gallery and emits \`block-gallery\` / \`not-supported-mode\` warning. \`order\`, \`viewer\`, automatic LightBox behavior, and sorted attachment enumeration are not applied.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const NOTES_GUIDE = `# Notes — verified authoring reference

Create a note by placing \`[[note]]\` and \`[[/note]]\` on their own lines around ordinary Wikidot content:

\`\`\`text
[[note]]
This is an example note.
[[/note]]
\`\`\`

Rules:

- Both tags must be on their own lines. ftml rejects inline \`[[note]]x[[/note]]\` and leaves the tags as literal text with warnings.
- The note body can contain ordinary formatting (bold, links, paragraphs, etc.).
- The patched ftml renders the documented block markup \`<div class="wiki-note"><p>...</p></div>\`: the note is always block-level, body content is split into paragraphs, and it is never nested inside an outer \`<p>\`. Extra class/style attributes remain supported.
- ftml also accepts extra block attributes such as \`class\`, though the official page does not document note arguments.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const HTML_BLOCKS_GUIDE = `# HTML Blocks — verified authoring reference

Place raw HTML between \`[[html]]\` and \`[[/html]]\`, each tag on its own line:

\`\`\`text
[[html]]
<h1>Custom HTML</h1>
<p>Something else</p>
<img src="anything.png" alt="hello ;-)"/>
[[/html]]
\`\`\`

Rules:

- All wiki syntax inside the block is literal text and is not processed (for example \`**not bold**\` or a triple-bracket link stays literal).
- Raw HTML tags and inline styles are accepted by the block. CSS can be applied with \`<style>\` or \`style="..."\`; styling the implicit \`html\`/\`body\` is not supported by Wikidot. Wrap content in a styled \`div\` for top-level styling.
- On Wikidot the block is served in an iframe with a unique per-block URL (\`class="html-block-iframe"\`).

**Default renderer:** ftml's rendered output is an empty placeholder
\`<iframe src="https://example.com/" crossorigin></iframe>\`; it does not emit the block contents or a real per-block URL. The raw contents are retained in the AST (\`element: "html"\`), and the plugin reports \`[html-blocks/iframe-placeholder]\`.

Pass \`htmlBlocks:"sandbox"\` to \`wikidot_render\` for a local preview: the returned HTML replaces each placeholder with \`<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="…escaped raw HTML…"></iframe>\`. Scripts run only in an opaque-origin sandbox (never with same-origin access to the surrounding DSH page). This is not Wikidot per-block hosting: relative URLs, site CSS/JS, popups, downloads, forms and some embedded providers may differ or be blocked. The finding changes to \`[html-blocks/sandboxed-preview]\`.

ftml also accepts inline \`[[html]]...[[/html]]\` use and extra attributes such as \`class\`, although the official page asks for tags on their own lines.
Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const CODE_BLOCKS_GUIDE = `# Code Blocks — verified authoring reference

Put \`[[code]]\` and \`[[/code]]\` on their own lines, with the code between them:

\`\`\`text
[[code]]
This is an example code block!
[[/code]]
\`\`\`

Rules:

- Inside a code block, wiki syntax is literal text and is not processed. The official page notes that \`[[include]]\` tags are the exception: they are processed unless you put a single space in front of the tag.
- ftml keeps both \`[[include]]\` and \` [[include]]\` as literal text inside code; include expansion is a site/runtime feature, not performed by this parser.
- Each code block on Wikidot has a unique URL (\`/code\`, \`/code/2\`, ...; \`/code_\` for template-combined source). ftml does not generate these URLs.

### Types and colorization

- Optional \`type="..."\` values from the official page: \`php\`, \`html\`, \`cpp\`, \`css\`, \`diff\`, \`dtd\`, \`java\`, \`javascript\`, \`perl\`, \`python\`, \`ruby\`, \`xml\`.
- PHP code should be wrapped in \`<?php ... ?>\` to be colorized. Use \`[[code type="php"]]...[[/code]]\`.
- Wikidot uses PEAR::Text_Highlighter color schemes. **Local limitation:** the patched Wikidot renderer stores the language in the AST but renders plain \`<div class="code"><pre><code>…</code></pre></div>\`; it does not apply PEAR token colorization/highlighting.
- The patched ftml warns (without dropping the block) when \`type\` is outside the documented list. The warning has \`rule: "block-code"\`, \`kind: "block-malformed-arguments"\` and a code-type reanchor hint; prefer one of the 12 documented values.

Rendering notes:

- The patched Wikidot-layout renderer outputs Wikidot's legacy \`<div class="code"><pre><code>…</code></pre></div>\` markup (no \`wj-code\` copy-panel web component); code text is HTML-escaped and preserved. Wikijump layout still uses its \`wj-code\` component internally.
- The opening \`[[code]]\` must start on its own line; inline usage now falls back literally with a \`block-code\` / \`not-supported-inline\` warning.
- Unique \`/code\` URL routes still depend on Wikidot's page runtime and are not emitted as HTML attributes.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const TABLES_GUIDE = `# Tables — verified authoring reference

## Simple tables

Use pairs of vertical bars, with each row starting and ending with \`||\`:

\`\`\`text
||~ head 1 ||~ head 2 ||~ head 3 ||
|| cell 1 || cell 2 || cell 3 ||
|||| long cell 4 || cell 5 ||
||cell 6 |||| long cell 7 ||
|||||| looong cell 8||
\`\`\`

- A cell beginning with \`~\` is a header cell and renders as \`<th>\`.
- Extra \`||\` separators at the start of a cell span columns: one extra pair spans 2 columns, two extra pairs span 3, and so on up to the row width.
- Cells separated by \`||\` need not have surrounding spaces (\`||cell 6 ||...\`).
- To add a line break inside a table cell, end the source line with a space and underscore (\` _\`), then continue on the next line. It renders as \`<br>\` inside the same cell.
- Simple tables render as \`<table class="wiki-content-table"><tbody>...</tbody></table>\`.

## Advanced (custom) tables

Use explicit block tags:

\`\`\`text
[[table]]
[[row]]
[[hcell style="background-color: yellow;"]]
header cell
[[/hcell]]
[[/row]]
[[row]]
[[cell colspan="2" style="border: 1px solid silver;"]]
body cell
[[/cell]]
[[/row]]
[[/table]]
\`\`\`

- \`[[table]]\` → \`<table>\`, \`[[row]]\` → \`<tr>\`, \`[[cell]]\` → \`<td>\`, \`[[hcell]]\` → \`<th>\`.
- \`[[table]]\`, \`[[row]]\`, \`[[cell]]\`, and \`[[hcell]]\` accept \`style\` and \`class\`.
- Cells also accept \`colspan\` and \`rowspan\`.
- Tables can be nested. For spacing control on the outer table, use e.g. \`[[table style="border-collapse:collapse;"]]\`.
- Each opening tag and its matching closing tag must be on its own lines in the official syntax. Body text inside a cell can be ordinary inline Wikitext.

ftml verification: both official simple examples, all column-span forms, multi-line cells, advanced \`style\`/\`class\`/\`colspan\`/\`rowspan\`, and nested advanced tables render with the expected HTML structure and no warnings.
Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const BLOCK_FORMATTING_GUIDE = `# Block formatting elements — verified authoring reference

## Left, right, centered and justified

Use a pair of block tags on their own lines:

- \`[[<]] ... [[/<]]\` — left aligned (renders \`<div style="text-align: left;">\`).
- \`[[>]] ... [[/>]]\` — right aligned.
- \`[[=]] ... [[/=]]\` — centered.
- \`[[==]] ... [[/==]]\` — justified.

Example:

\`\`\`text
[[=]]
Centered block content.
[[/=]]
\`\`\`

- Each opening and closing tag must be on its own line, immediately followed by the newline — no trailing space or other characters.
- For a single centered line, start a line with \`= \`, for example \`= Centered line\`. This renders \`<div style="text-align: center;">Centered line</div>\` in ftml.
- Blocks can contain paragraphs, line breaks, and ordinary Wikitext.

## Custom div blocks

- \`[[div]] ... [[/div]]\` maps to HTML \`<div> ... </div>\`; tags should be on their own lines. Nested blocks are supported.
- Allowed attributes on \`div\`: \`id\`, \`class\`, \`style\`, and \`data-*\`. \`span\` supports \`class\`, \`style\`, and \`data-*\`.
- The underscore form \`[[div_ ...]]...[[/div_]]\` trims surrounding whitespace, useful for clean nested markup.
- User-defined IDs get a \`u-\` prefix in output; already prefixed IDs are not prefixed again. e.g. \`[[div id="myCarousel"]]\` → \`<div id="u-myCarousel">\`.
- \`~~~~\` on a line clears floats, rendering an empty clearing div like \`<div style="clear:both; height: 0px; font-size: 1px"></div>\`.

Example:

\`\`\`text
[[div style="float:left; width: 45%; padding: 0 2%"]]
left column
[[/div]]
[[div style="float:left; width: 45%; padding: 0 2%"]]
right column
[[/div]]
~~~~
\`\`\`

ftml verification: all four alignment block forms, \`= Centered line\`, div/span attributes, nested divs, underscore whitespace trimming, \`u-\` ID isolation, and the float-clearing line render correctly with no warnings. ftml filters event-handler attributes such as \`onclick\`, but tolerates some extra attributes such as \`title\` beyond the official list; prefer only \`id\`, \`class\`, \`style\`, and \`data-*\`.
Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const MATH_GUIDE = `# Math — verified authoring reference

Wikidot uses MathJax to render LaTeX equations.

## Equations

Put an equation between \`[[math label]]\` and \`[[/math]]\`, with an optional label:

\`\`\`text
[[math label1]]
E = mc^2
[[/math]]
\`\`\`

- The equation is rendered in LaTeX math mode. Supported environments include \`align\`, \`alignat\`, \`aligned\`, \`alignedat\`, \`array\`, \`Bmatrix\`, \`bmatrix\`, \`cases\`, \`eqnarray\`, \`equation\`, \`gather\`, \`gathered\`, \`matrix\`, \`multline\`, \`pmatrix\`, \`smallmatrix\`, \`split\`, \`subarray\`, \`Vmatrix\`, \`vmatrix\`.
- Choose an environment either with \`type="align"\` (etc.) or by writing \`\\begin{align}...\\end{align}\` inside the block. The patched ftml parses \`type="..."\` as an environment attribute, preserves an optional label, and wraps the body in the equivalent \`\\begin{...}...\\end{...}\`. Unknown environment names fall back with a parser warning.
- To refer to a labeled equation use \`[[eref label1]]\`, usually inside text such as \`Eq. ([[eref label1]])\`. The patched ftml resolves the label to the equation number (for example \`Eq. (1)\`), including forward references. An undefined label keeps its literal name in the marker and is reported as \`[math/equation-reference-not-resolved]\`.
- ftml renders block math as a \`<div class="wj-math wj-math-block">\` containing an equation number, a hidden \`<code class="wj-math-source">\` with the LaTeX source, and (in this patched helper) a \`<wj-math-ml>\` containing static \`<math display="block">\` MathML generated by ftml's \`mathml\`/\`latex2mathml\` feature. Browsers can display that MathML directly; the plugin does not embed the MathJax JavaScript. Complex TeX extensions unsupported by latex2mathml may need client-side MathJax or simplification.

## Inline math

Use \`[[$ ... $]]\` inside a sentence:

\`\`\`text
[[$ E = mc^2 $]] is much more popular than
[[$ G_{\\mu\\nu} - \\Lambda g_{\\mu\\nu} = \\kappa T_{\\mu\\nu} $]]
\`\`\`

ftml renders these as inline \`<span class="wj-math wj-math-inline">\` elements with hidden LaTeX source plus static MathML (\`<math display="inline">\`), preserving surrounding text and line breaks. As with block math, MathJax JS is not embedded; use fallback/simplification if a TeX extension is unsupported.
Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const FOOTNOTES_GUIDE = `# Footnotes — verified authoring reference

Put \`[[footnote]]...[[/footnote]]\` inline in the text where the reference marker should appear:

\`\`\`text
Some text[[footnote]]And a small footnote.[[/footnote]]. Here we go
with another footnote[[footnote]]Content of another footnote.[[/footnote]].

[[footnoteblock]]
\`\`\`

- Footnote bodies may contain ordinary Wikitext formatting and links.
- Footnotes are numbered in appearance order. The rendered reference uses a number marker and includes the footnote body in a tooltip/list.
- Put \`[[footnoteblock]]\` on its own line to place the ordered footnote list at that location. By default the title is \`Footnotes\`.
- Custom title: \`[[footnoteblock title="Custom title"]]\`.
- No title: \`[[footnoteblock title=""]]\` (ftml still emits an empty \`wj-title\` div).
- Without an explicit \`[[footnoteblock]]\`, ftml automatically appends the footnote list at the end of the document.

ftml rendering notes:

- ftml uses custom \`wj-footnote-ref\`, \`wj-footnote-ref-marker\`, \`wj-footnote-ref-tooltip\`, and \`wj-footnote-list\` markup rather than legacy Wikidot footnote HTML; numbering, bodies, title, and placement semantics are preserved.
- Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const BIBLIOGRAPHY_GUIDE = `# Bibliography — verified authoring reference

Define a bibliography with \`[[bibliography]]...[[/bibliography]]\`. Each entry line has the form \`: label : full reference\`:

\`\`\`text
[[bibliography]]
: bell : Bell, J.; Hewish, A. //Observation of a Rapidly Pulsating Radio Source.// Nature 217, 709, 1968.
: guy : Guy, R. K. //Modular ...// §C10 in Unsolved Problems in Number Theory.
[[/bibliography]]
\`\`\`

- Cite an entry inline with double parentheses: \`((bibcite bell))\`. The reference marker is numbered in citation/entry order.
- Entry text supports ordinary inline Wikitext formatting, such as \`//italics//\`.
- Default title is \`Bibliography\`. Override it with \`[[bibliography title="Custom title"]]\`; \`title=""\` means no title (ftml still emits an empty \`wj-bibliography-title\` div).
- A citation to an unknown label renders \`Bibliography item not found\` in an error span and emits no parser warning.
- ftml uses custom \`wj-bibliography-ref\`, \`wj-bibliography-ref-marker\`, \`wj-bibliography-ref-tooltip\`, and \`wj-bibliography bibitems\`/item markup rather than legacy Wikidot HTML; numbering, entry text, title, and citation semantics are preserved.
- Multiple citations can refer to the same entry and show the same number.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const DATE_GUIDE = `# Date: How Long Ago? — verified authoring reference

Use the date block with a Unix timestamp (seconds since Jan 1, 1970 UTC):

\`\`\`text
[[date 1216153821]]
[[date 1216153821 format="%d. %m. %Y|agohover"]]
\`\`\`

## How it works

- Syntax: \`[[date timestamp format="format"|agohover]]\`. The timestamp is required; optional \`format\` string uses date modifiers such as \`%d\`, \`%m\`, \`%Y\`, \`%e\`, \`%B\`, and \`%O\` (relative age).
- \`|agohover\` inside the format adds a hover/relative-time behavior (\`%O\` can also show relative days); ftml sets a hover flag and \`cursor: help\` class.
- Date blocks work inline in paragraphs and inside headings.
- ftml emits \`<span class="odate time_<timestamp> format_<encoded>">...</span>\`; it computes a UTC-derived date/time string.

## Code Wizard

The Code Wizard is an interactive widget on the official documentation page, not a wiki-syntax block. The plugin does not recreate the widget; compute the Unix timestamp externally and pass it to \`[[date ...]]\`.

## Examples and ftml differences

- \`[[date 1216153821 format="%d. %m. %Y|agohover"]]\` → \`15. 07. 2008\` with hover true.
- \`[[date 681746400 format="James is %O young"]]\` makes \`%O\` a relative-age phrase; exact text can change with the current date.
- \`+++ Minutes from [[date 1234567890 format="%e %B|agohover"]]\` works inside a heading.
- With no \`format\`, the patched ftml renders the official-style default \`15 Jul 2008 20:30\` (and \`09 Aug 1991 14:00\` for the second example) without a \`format_\` class. Explicit \`format="..."\` continues to use the selected modifiers.
- Malformed/missing timestamps remain literal text with parser warnings.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const INCLUDE_GUIDE = `# Include other pages — verified authoring reference

Use an include tag on its own lines to insert the source of another page:

\`\`\`text
[[include pagename]]
\`\`\`

or with a site:

\`\`\`text
[[include :sitename:pagename]]
\`\`\`

- The page name can refer to a Wikidot page; the sitename can be a subdomain (for example \`:www\`) or a full custom domain.
- Official syntax says the include tag should start and end with a newline. The page notes that \`[[include]]\` is parsed even inside code blocks; put a single space before it to prevent that.
- Parameters use multiline pipe arguments:

  \`\`\`text
  [[include pagename
  |var1=value1
  |number_books=43
  |title=Best Wiki Ever
  ]]
  \`\`\`

- In the included source, variables such as \`{$var1}\`, \`{$number_books}\`, \`{$title}\`, \`{$variable_name}\`, and \`{$variableName}\` are substituted from the including call.
- Include means source insertion at that place. For attachments/images from an included page, the docs recommend a page-qualified source such as \`[[image included-page/filename.jpg]]\`.
- Includes across sites are called cross-site includes (CSIs).

Pass caller-provided page contents with the optional \`includes\` map to \`wikidot_render\`, for example \`{"wikitext":"[[include pagename]]","includes":{"pagename":"Included **text**"}}\`. The helper calls ftml's include expander before parsing, substitutes parameters such as \`|var1=value1\` into \`{$var1}\`, and accepts page keys \`pagename\`, \`site:pagename\`, \`site/pagename\`, or \`:site:pagename\` for site-qualified includes.

When \`includes\` is non-empty, matching includes are expanded; missing map entries stay visible as literal includes and emit \`invalid-include\` warnings. With \`includes\` omitted, ftml leaves every include literal and the plugin reports \`[include/not-resolved]\`. This helper does not fetch the network, enforce page read permissions, cache pages, or recursively expand included pages that themselves contain includes; supply expanded content or a runtime-backed integration when those are required.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const EMBEDDING_GUIDE = `# Embedding media — verified authoring reference

## Video

- Put provider embed HTML between \`[[embedvideo]]\` and \`[[/embedvideo]]\`:

  \`\`\`text
  [[embedvideo]]
  <embed style="width:400px; height:326px;" type="application/x-shockwave-flash" src="..."></embed>
  [[/embedvideo]]
  \`\`\`

- The official page lists Google Video and YouTube embed code as examples. Those provider endpoints and Flash-based embed formats are legacy and may no longer work in browsers.

## Audio

- Put the audio host's embed HTML between \`[[embedaudio]]\` and \`[[/embedaudio]]\`:

  \`\`\`text
  [[embedaudio]]
  <embed src="..." quality="high" width="300" height="52" type="application/x-shockwave-flash"></embed>
  [[/embedaudio]]
  \`\`\`

- The official page lists Odeo.com audio hosting and a Flash audio-player example (with optional \`<br>\` and provider link HTML).

The patched ftml (FIX-017) recognizes \`[[embedvideo]]...[[/embedvideo]]\` and \`[[embedaudio]]...[[/embedaudio]]\` and preserves the supplied embed HTML in an AST \`html\` element's \`contents\`, like raw \`[[embed]]\`. The default HTML renderer emits its placeholder iframe and the plugin reports \`[html-blocks/iframe-placeholder]\`; pass \`htmlBlocks:"sandbox"\` for an opaque-origin sandboxed \`srcdoc\` local preview (finding becomes \`html-blocks/sandboxed-preview\`). Real user-visible playback still depends on browser provider support, network, and site runtime policy; legacy Flash/provider endpoints may no longer work.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const EMBEDDING_CODE_GUIDE = `# Embedding code from other sites — verified authoring reference

## [[embed]] tag

Official syntax wraps code from another site in \`[[embed]] ... [[/embed]]\`:

\`\`\`text
[[embed]]
<script type="text/javascript" src="http://del.icio.us/feeds/js/tags/example"></script>
[[/embed]]
\`\`\`

- The block is meant for HTML/script snippets generated by supported embedding services.
- The docs warn that pure JavaScript may not render fully in edit preview, but should render on the saved/viewed page.
- The patched ftml recognizes the official \`[[embed]]...[[/embed]]\` block and preserves its raw HTML in the AST \`html\` element's \`contents\`. The default HTML renderer has no hosted per-block document runtime and emits its placeholder iframe; \`wikidot_render\` reports \`[html-blocks/iframe-placeholder]\`. Pass \`htmlBlocks:"sandbox"\` to render an opaque-origin \`srcdoc\` iframe locally (allow-scripts only; no same-origin) and receive \`html-blocks/sandboxed-preview\`; scripts execute only in that sandbox when the returned HTML is displayed by a browser, not in the AI tool process itself.
- ftml has a separate, undocumented form: \`[[embed youtube video="VIDEO_ID"]]\` or \`[[embed vimeo video="VIDEO_ID"]]\`, which outputs a \`wj-embed\` iframe. That is not the official raw embed block syntax.

## [[iframe]] element

Syntax: \`[[iframe url-source attributes]]\`. It maps to \`<iframe src="url-source" ...></iframe>\`.

Allowed attributes per the official page:

- \`frameborder="0"\` or \`"1"\`
- \`align="left" | "right" | "top" | "bottom" | "middle"\`
- \`height\` in pixels or %
- \`width\` in pixels or %
- \`scrolling="yes" | "no"\`
- \`class\`
- \`style\`

Verified: ftml renders \`[[iframe http://example.com frameborder="0" align="left" height="300px" width="100%" scrolling="no" class="x" style="border:0;"]]\` as an iframe with those attributes (and adds \`crossorigin\` automatically). Attribute names/values outside the allowed list (for example \`frameborder="2"\`, \`align="center"\`, or \`title\`) are rejected by the patched ftml with malformed-arguments warnings and literal fallback. \`id\` remains accepted as ftml's safe-ID extension and receives the \`u-\` prefix. Attribute syntax uses quoted values as in the docs; unquoted \`width=400\` also triggers malformed-arguments fallback.

Other details:

- The iframe URL must be supplied; \`[[iframe]]\` alone falls back to literal text with warnings.
- Event handlers such as \`onclick\` are filtered by ftml.
- Loading remote pages/iframes and any script execution is a browser/runtime concern; this parser only verifies the emitted iframe markup.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const IFTAGS_GUIDE = `# Iftags — verified authoring reference

Page tags are space-separated labels assigned by editors (max 64 characters each; no limit per page). Tags beginning with an underscore are hidden from ordinary tag clouds but can be used for special conditions.

Use conditional blocks to show content depending on page tags:

\`\`\`text
[[iftags +tag1 -tag2 tag3]] ... [[/iftags]]
\`\`\`

- \`+tag\` means the tag must exist; a bare \`tag\` works the same way.
- \`-tag\` means the tag must not exist.
- Examples: \`[[iftags +science]]...[[/iftags]]\` and \`[[iftags +bug -fixed]]...[[/iftags]]\`.
- Tags can also be used in ListPages generic \`+\`/\`-\` conditions.

Pass the page's real tags to \`wikidot_render\` with the optional \`tags\` argument, for example \`{"wikitext":"[[iftags +science]]…[[/iftags]]","tags":["science"]}\`. The same list is supplied to ftml's \`PageInfo.tags\`, so \`+tag\` / bare-tag and \`-tag\` conditions are evaluated against the provided tag set.

If \`tags\` is omitted, ftml evaluates \`[[iftags]]\` against an empty tag set: \`+tag\` / bare-tag conditions are false and \`-tag\` conditions are true. In that case the plugin reports \`[iftags/page-tags-unavailable]\` so the result is not mistaken for real site evaluation. Passing \`tags: []\` explicitly means the page genuinely has no tags and suppresses that finding.

Tags shown or hidden by the condition are otherwise ordinary Wikitext; an \`iftags\` block with a false condition produces no output or AST children.
Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const ATTACHMENT_GUIDE = `# Attached files — verified authoring reference

Use the file block to link to a file already attached to a page:

\`\`\`text
[[file filename.pdf | custom-text]]
[[file /another-page/filename.pdf | custom-text]]
\`\`\`

- \`[[file filename | custom-text]]\` links to a file attached to the current page; \`custom-text\` is displayed instead of the filename.
- \`[[file /another-page/filename | custom-text]]\` links to a file attached to another page.
- Do not use a leading slash unless you mean the default (start) page.
- The target file must already be attached by using the page's files/upload UI; attachment is not created by the file link syntax.

The patched ftml recognizes \`[[file ...]]\` as a link. With the built-in deterministic URL convention it emits \`https://{site}.wjfiles.com/local--files/{page}/{file}\` for current-page paths and resolves \`/another-page/file\` to that page's attachment path. A custom label is shown as given; without a pipe the filename is displayed.

**Limitation:** this parser has no attachment existence/upload metadata or permission check, so a generated link does not prove the file exists or is downloadable. Confirm attachments with the site runtime.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const USERS_GUIDE = `# Users — verified authoring reference

## User info link

Use \`[[user user-name]]\`, for example \`[[user michal frackowiak]]\`, to render a link to the user's info page:

\`\`\`text
[[user michal frackowiak]]
\`\`\`

This renders a \`printuser\` span containing a user-info link with the supplied name as its label. It can be used inline in text.

## User info with buddy icon

Prefix the block with \`*\`: \`[[*user michal frackowiak]]\`. It shows the avatar/buddy icon before the user's name and adds the \`avatarhover\` class. The display name remains the supplied user name.

ftml behavior and differences:

- The AST element is \`user\` with \`name\` and \`show-avatar\` (\`false\` for \`[[user ...]]\`, \`true\` for \`[[*user ...]]\`).
- The patched ftml emits the official-style absolute slug URL, e.g. \`http://www.wikidot.com/user:info/michal-frackowiak\` for \`[[user michal frackowiak]]\`: spaces become hyphens, ASCII letters are lowercased, and underscores are preserved (the display name is unchanged). The \`onclick\` handler is still emitted by ftml.
- For \`[[*user ...]]\`, ftml supplies an inline base64 placeholder image for the small avatar rather than fetching a real avatar. Pass \`userAvatars\` to \`wikidot_render\` (username or slug key → image URL) to replace only those avatarhover placeholders; unmatched users keep the placeholder. The helper does not perform a real user/avatar lookup or verify that the image URL works.
- Missing/empty user names remain literal text with \`block-missing-arguments\` warnings.
- User names may contain spaces and underscores; no user existence check is performed.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const SOCIAL_GUIDE = `# Social Bookmarking — verified authoring reference

Use \`[[social]]\` without parameters to show the default set of social bookmarking buttons:

\`\`\`text
[[social]]
\`\`\`

The official page's default service list is:
\`blinklist,blogmarks,connotea,del.icio.us,digg,fark,feedmelinks,furl,linkagogo,newsvine,netvouz,reddit,simpy,spurl,wists,yahoomyweb,facebook\`.

To show selected services, pass a comma-separated list:

\`\`\`text
[[social digg,furl,del.icio.us,facebook]]
\`\`\`

- The block generates external bookmark/submit buttons targeting each service, using the current page URL and title as parameters. Those many services (BlinkList, Delicious, Digg, Furl, Reddit, etc.) are legacy/third-party and may no longer be available; no network availability was verified here.
- The page suggests placing social shortcuts below an article or in the sidebar.

The patched ftml parses \`[[social]]\` and selected-service lists into a \`<span class="social">\` containing linked service icons. It builds each share URL from the current page URL/title (query-encoded), using the 13 services currently present on the official page: blinklist, blogmarks, del.icio.us, digg, fark, feedmelinks, furl, linkagogo, newsvine, netvouz, reddit, yahoomyweb, facebook. \`[[social]]\` with no list uses these 13. Aliases \`delicious\`, \`link-a-gogo\`, and \`yahoo\` are accepted. Unknown/legacy names (including connotea, simpy, spurl, wists from the older 17-service list) produce a \`block-social\` warning and are skipped; supported names in the same list still render.

**Runtime limit:** these third-party links/icons were checked for URL shape, not that every legacy service still accepts submissions; no network submission is performed by the plugin.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const BUTTONS_GUIDE = `# Standalone buttons for page options — verified authoring reference

Use \`[[button type options]]\` to present a standalone page-option button:

\`\`\`text
[[button source text="View source" class="btn" style="color: #444"]]
[[button print]]
\`\`\`

Allowed button types from the official page:
\`edit\`, \`edit-append\`, \`edit-sections\`, \`history\`, \`print\`, \`files\`, \`tags\`, \`source\`, \`backlinks\`, \`talk\`, \`delete\`, \`rename\`, \`site-tools\`, \`edit-meta\`, \`watchers\`, \`parent\`, \`lock-page\`.

Allowed attributes:

- \`text\` — alternative displayed text
- \`class\` — CSS class on the A element
- \`style\` — CSS style definition

The page shows an example of \`[[button source style="background-image: ..."]]\` and \`[[button print ...]]\` arranged inside centered alignment tags.

The patched ftml parses the 17 documented button types into Wikidot-style standalone anchors: \`<a class="wiki-standalone-button" href="javascript:;" onclick="WIKIDOT.page.listeners.<handler>(event)">default label</a>\`. \`text\` replaces the label, \`class\` appends to \`wiki-standalone-button\`, and \`style\` is copied to the anchor. Default labels/handlers include edit→edit/editClick, edit-append→append/append, edit-sections→edit sections/toggleEditSections, print→print/printClick, tags→tags/editTags, source→view source/viewSourceClick, talk→talk (location to /talk: pageUnixName), delete→delete/deletePage, rename→rename/renamePage, site-tools→site tools/siteTools, edit-meta→edit meta/editMetaClick, watchers→watchers/watchersClick, parent→parent/parentClick, and lock-page→lock page/blockClick. Unknown or missing types stay literal with \`block-button\` parser warnings.

**Runtime limit:** the returned onclick handler requires Wikidot's page listener JavaScript and the visitor's edit/delete/rename/tag permissions; the parser only emits the button markup, not the site action implementation.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const TAG_BUTTONS_GUIDE = `# Button for tag update — verified authoring reference

Use \`[[button set-tags <tag_alterations> text="<button_text>"]]\` to create a button that changes the current page's tags:

\`\`\`text
[[button set-tags +tag1 -tag2 text="Change tags"]]
\`\`\`

\`tag_alterations\` is one or more space-separated operations:

- \`+tag\` — add a tag if not already present.
- \`-tag\` — remove a tag if present.
- \`-*\` — remove all visible tags (tags not starting with \`_\`).
- \`- _*\` — remove all hidden tags (tags starting with \`_\`); official syntax has no space: \`-_*\`.

Examples:

- \`[[button set-tags +tag1 -tag2 text="Change tags"]]\` adds \`tag1\` and removes \`tag2\`.
- \`[[button set-tags +favorite +_book -_movie text="Change tags"]]\` adds \`favorite\` and \`_book\`, removes \`_movie\`.
- \`[[button set-tags +favorite -* text="Change tags"]]\` adds \`favorite\` and removes other visible tags, keeping hidden tags.
- \`[[button set-tags -* -_* text="Change tags"]]\` clears all tags.
- \`[[button set-tags -* +favorite +_book text="Change tags"]]\` adds \`favorite\`/\`_book\`, removes other visible tags, keeps hidden tags.

Behavior and limitations:

- Clicking changes tags only if the user has permission to edit the page; the page reloads afterward (useful with \`iftags\`).
- Tag removal happens before tag addition.
- \`class\` and \`style\` work as for standalone page-action buttons.
- The patched ftml parses \`[[button set-tags <tag_alterations> ...]]\` into \`<a class="wiki-standalone-button" href="javascript:;" onclick="WIKIDOT.page.listeners.updateTagsByButton(event, '+tag1 -tag2')">label</a>\`. \`text\` is required; \`class\` and \`style\` work like other standalone buttons. Optional \`progress_text\` and \`success_text\` become \`data-progress-text\` and \`data-success-text\` attributes consumed by the listener.
- Tag alterations must be space-separated tokens starting with \`+\` or \`-\`; wildcard forms such as \`-*\` and \`-_*\` are passed through in order. Missing \`text\`/alterations or a token not starting with \`+\`/\`-\` stays literal with a \`block-button\` warning.
- **Runtime limit:** clicking only changes tags if the visitor has edit permission; the Wikidot JS listener performs the request and reload. The parser emits the button markup but does not check permissions, mutate tags, or reload the page.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

const LAYOUT_GUIDE = `# Layout elements — verified authoring reference

## Tab view

Tab view is a container that creates clickable tabs to switch between content panels:

\`\`\`text
[[tabview]]
[[tab Title of Tab No. 1]]
Content of Tab No. 1.
[[/tab]]
[[tab Title of Tab No. 2]]
Content of Tab No. 2.
[[/tab]]
[[tab Title of Tab No. 3]]
Content of Tab No. 3.
[[/tab]]
[[/tabview]]
\`\`\`

- Each \`[[tab Title]]\` opens a tab; its content follows until \`[[/tab]]\`; \`[[/tabview]]\` closes the set.
- Titles are displayed as the tab button labels; ftml keeps titles as plain literal text (for example \`**Bold**\` does not become bold in the label). Content between tabs supports ordinary Wikitext formatting.
- Official page restriction: tab views cannot be nested.
- **Important official caveats:** TabView breaks TOCs, anchor links, and the back button:
  - you cannot link to an anchor inside a tab;
  - a TOC will not link properly to a heading inside a tab;
  - after clicking a link inside a tab and pressing Back, the first tab is always shown.

ftml rendering:

- ftml produces custom \`<wj-tabs class="wj-tabs">\`, \`wj-tabs-button\`, and \`wj-tabs-panel\` markup with ARIA roles; the first tab is selected and other panels have \`hidden\`. IDs are generated per render and are not stable.
- Empty tab views, non-tab content inside \`tabview\`, or malformed structures fall back to literal text with parser warnings (for example \`tab-view-empty\`, \`tab-view-contains-non-tab\`).
- The actual tab-switching interaction is client-side JavaScript; the parser only emits the tab markup. TOC/anchor/back-button breakage is a runtime caveat and has not been browser-tested here.

Check the concrete snippet with \`wikidot_render\` before using it on a page.`

export const SYNTAX_GUIDES = Object.freeze({
  'inline-formatting': Object.freeze({
    source: INLINE_FORMATTING_SOURCE,
    guide: INLINE_FORMATTING_GUIDE,
  }),
  'text-size': Object.freeze({
    source: TEXT_SIZE_SOURCE,
    guide: TEXT_SIZE_GUIDE,
  }),
  'paragraphs-and-newline': Object.freeze({
    source: PARAGRAPHS_AND_NEWLINES_SOURCE,
    guide: PARAGRAPHS_AND_NEWLINES_GUIDE,
  }),
  typography: Object.freeze({
    source: TYPOGRAPHY_SOURCE,
    guide: TYPOGRAPHY_GUIDE,
  }),
  'literal-text': Object.freeze({
    source: LITERAL_TEXT_SOURCE,
    guide: LITERAL_TEXT_GUIDE,
  }),
  'universal-escaping': Object.freeze({
    source: UNIVERSAL_ESCAPING_SOURCE,
    guide: UNIVERSAL_ESCAPING_GUIDE,
  }),
  comments: Object.freeze({
    source: COMMENTS_SOURCE,
    guide: COMMENTS_GUIDE,
  }),
  headings: Object.freeze({
    source: HEADINGS_SOURCE,
    guide: HEADINGS_GUIDE,
  }),
  'table-of-contents': Object.freeze({
    source: TABLE_OF_CONTENTS_SOURCE,
    guide: TABLE_OF_CONTENTS_GUIDE,
  }),
  'horizontal-rules': Object.freeze({
    source: HORIZONTAL_RULES_SOURCE,
    guide: HORIZONTAL_RULES_GUIDE,
  }),
  lists: Object.freeze({
    source: LISTS_SOURCE,
    guide: LISTS_GUIDE,
  }),
  'definition-lists': Object.freeze({
    source: DEFINITION_LISTS_SOURCE,
    guide: DEFINITION_LISTS_GUIDE,
  }),
  'block-quotes': Object.freeze({
    source: BLOCK_QUOTES_SOURCE,
    guide: BLOCK_QUOTES_GUIDE,
  }),
  'collapsible-blocks': Object.freeze({
    source: COLLAPSIBLE_BLOCKS_SOURCE,
    guide: COLLAPSIBLE_BLOCKS_GUIDE,
  }),
  'foldable-list': Object.freeze({
    source: FOLDABLE_LIST_SOURCE,
    guide: FOLDABLE_LIST_GUIDE,
  }),
  links: Object.freeze({
    source: LINKS_SOURCE,
    guide: LINKS_GUIDE,
  }),
  images: Object.freeze({
    source: IMAGES_SOURCE,
    guide: IMAGES_GUIDE,
  }),
  notes: Object.freeze({
    source: NOTES_SOURCE,
    guide: NOTES_GUIDE,
  }),
  'html-blocks': Object.freeze({
    source: HTML_BLOCKS_SOURCE,
    guide: HTML_BLOCKS_GUIDE,
  }),
  'code-blocks': Object.freeze({
    source: CODE_BLOCKS_SOURCE,
    guide: CODE_BLOCKS_GUIDE,
  }),
  tables: Object.freeze({
    source: TABLES_SOURCE,
    guide: TABLES_GUIDE,
  }),
  'block-formatting-elements': Object.freeze({
    source: BLOCK_FORMATTING_SOURCE,
    guide: BLOCK_FORMATTING_GUIDE,
  }),
  math: Object.freeze({
    source: MATH_SOURCE,
    guide: MATH_GUIDE,
  }),
  footnotes: Object.freeze({
    source: FOOTNOTES_SOURCE,
    guide: FOOTNOTES_GUIDE,
  }),
  bibliography: Object.freeze({
    source: BIBLIOGRAPHY_SOURCE,
    guide: BIBLIOGRAPHY_GUIDE,
  }),
  date: Object.freeze({
    source: DATE_SOURCE,
    guide: DATE_GUIDE,
  }),
  include: Object.freeze({
    source: INCLUDE_SOURCE,
    guide: INCLUDE_GUIDE,
  }),
  embedding: Object.freeze({
    source: EMBEDDING_SOURCE,
    guide: EMBEDDING_GUIDE,
  }),
  'embedding-code': Object.freeze({
    source: EMBEDDING_CODE_SOURCE,
    guide: EMBEDDING_CODE_GUIDE,
  }),
  iftags: Object.freeze({
    source: IFTAGS_SOURCE,
    guide: IFTAGS_GUIDE,
  }),
  attachment: Object.freeze({
    source: ATTACHMENT_SOURCE,
    guide: ATTACHMENT_GUIDE,
  }),
  users: Object.freeze({
    source: USERS_SOURCE,
    guide: USERS_GUIDE,
  }),
  'social-bookmarking': Object.freeze({
    source: SOCIAL_SOURCE,
    guide: SOCIAL_GUIDE,
  }),
  buttons: Object.freeze({
    source: BUTTONS_SOURCE,
    guide: BUTTONS_GUIDE,
  }),
  'tag-buttons': Object.freeze({
    source: TAG_BUTTONS_SOURCE,
    guide: TAG_BUTTONS_GUIDE,
  }),
  layout: Object.freeze({
    source: LAYOUT_SOURCE,
    guide: LAYOUT_GUIDE,
  }),
})
