import assert from 'node:assert/strict'
import { test } from 'node:test'

import { apply } from '../index.js'

const signal = new AbortController().signal

function loadReferenceTool() {
  let registered
  apply({
    tools: {
      register(definition) {
        if (definition.name === 'wikidot_syntax_reference') registered = definition
        return () => {}
      },
    },
  })
  assert.ok(registered)
  return registered
}

const tool = loadReferenceTool()

test('reference tool exposes only the chapters that have been audited', () => {
  assert.equal(tool.name, 'wikidot_syntax_reference')
  assert.deepEqual(tool.parameters.properties.chapter.enum, [
    'inline-formatting',
    'text-size',
    'paragraphs-and-newline',
    'typography',
    'literal-text',
    'universal-escaping',
    'comments',
    'headings',
    'table-of-contents',
    'horizontal-rules',
    'lists',
    'definition-lists',
    'block-quotes',
    'collapsible-blocks',
    'foldable-list',
    'links',
    'images',
    'notes',
    'html-blocks',
    'code-blocks',
    'tables',
    'block-formatting-elements',
    'math',
    'footnotes',
    'bibliography',
    'date',
    'include',
    'embedding',
    'embedding-code',
    'iftags',
    'attachment',
    'users',
    'social-bookmarking',
    'buttons',
    'tag-buttons',
    'layout',
  ])
  assert.deepEqual(tool.parameters.required, ['chapter'])
  assert.match(tool.description, /Currently inline-formatting, text-size, paragraphs-and-newline, typography, literal-text, universal-escaping, comments, headings, table-of-contents, horizontal-rules, lists, definition-lists, block-quotes, collapsible-blocks, foldable-list, links, images, notes, html-blocks, code-blocks, tables, block-formatting-elements, math, footnotes, bibliography, date, include, embedding, embedding-code, iftags, attachment, users, social-bookmarking, buttons, tag-buttons, and layout are audited/)
  assert.deepEqual(tool.output.schema.required, ['chapter', 'source', 'guide'])
})

test('reference tool returns the official Inline Formatting source and complete rule summary', async () => {
  const result = await tool.execute({ chapter: 'inline-formatting' }, { signal })
  assert.equal(result.chapter, 'inline-formatting')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:inline-formatting')
  for (const syntax of [
    '//text//',
    '**text**',
    '//**text**//',
    '__text__',
    '--text--',
    '{{text}}',
    'normal^^text^^',
    'normal,,text,,',
    '[!-- comment --]',
    '[[span style="color:red"]]text[[/span]]',
    '##blue|text##',
    '##44FF88|text##',
    '[[span_]]text[[/span]]',
    '[[span_ ]]text[[/span]]',
    '[[span id="mySpan"]]text[[/span]]',
  ]) {
    assert.ok(result.guide.includes(syntax), `guide must describe ${syntax}`)
  }
  assert.match(result.guide, /emitted as `u-mySpan`/)
  assert.match(result.guide, /#229966/)
  assert.match(result.guide, /only the official Inline Formatting chapter/)
})

test('reference tool returns the official Text Size source and complete rule summary', async () => {
  const result = await tool.execute({ chapter: 'text-size' }, { signal })
  assert.equal(result.chapter, 'text-size')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:text-size')
  for (const syntax of [
    '[[size smaller]]',
    '[[size larger]]',
    '[[size 80%]]',
    '[[size 0.8em]]',
    '[[size xx-small]]',
    '[[size x-small]]',
    '[[size small]]',
    '[[size large]]',
    '[[size x-large]]',
    '[[size xx-large]]',
    '[[size 7px]]',
    '[[size 18.75px]]',
  ]) {
    assert.ok(result.guide.includes(syntax), `guide must describe ${syntax}`)
  }
  assert.match(result.guide, /can be nested/)
  assert.match(result.guide, /additionally accepts the keyword `medium`/)
  assert.match(result.guide, /`12pt`, `huge`/)
  assert.match(result.guide, /block-size/)
  assert.match(result.guide, /text-size-value/)
})

test('reference tool returns the official Paragraphs and newlines source and rules', async () => {
  const result = await tool.execute({ chapter: 'paragraphs-and-newline' }, { signal })
  assert.equal(result.chapter, 'paragraphs-and-newline')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:paragraphs-and-newline')
  assert.match(result.guide, /One newline starts a new line inside the same paragraph/)
  assert.match(result.guide, /Two newlines separate paragraphs/)
  assert.match(result.guide, /Lines containing only spaces count as blank lines/)
  assert.match(result.guide, /End a line with a space and an underscore/)
  assert.match(result.guide, /Wikijump extensions/)
  assert.match(result.guide, /not official Wikidot syntax/)
  assert.match(result.guide, /conformance/)
})

test('reference tool returns the official Typography source and all seven forms', async () => {
  const result = await tool.execute({ chapter: 'typography' }, { signal })
  assert.equal(result.chapter, 'typography')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:typography')
  for (const output of ['“quotation”', '‘quotation’', '„quotation”', '«quotation»', '»quotation«', 'dots…', 'em — dash']) {
    assert.ok(result.guide.includes(output), `guide must show ${output}`)
  }
  assert.match(result.guide, /two backticks to open and two apostrophes to close/)
  assert.match(result.guide, /Keep a space on both sides/)
  assert.match(result.guide, /dash.*fallback/)
  assert.match(result.guide, /hides that conflict with an invisible comment/)
  assert.match(result.guide, /sourceAdjusted: true/)
  assert.match(result.guide, />>quoted <<yes>>/)
})

test('reference tool returns the official Literal Text source and escaping rules', async () => {
  const result = await tool.execute({ chapter: 'literal-text' }, { signal })
  assert.equal(result.chapter, 'literal-text')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:literal-text')
  assert.match(result.guide, /@@This \/\/text\/\/ does not get \*\*parsed\*\*\.@@/)
  assert.match(result.guide, /white-space: pre-wrap;/)
  assert.match(result.guide, /HTML-escaped/)
  assert.match(result.guide, /same line/)
  assert.match(result.guide, /@<\.\.\.>@/)
  assert.match(result.guide, /protects those characters inside/)
})

test('reference tool returns the official Comments source and rules', async () => {
  const result = await tool.execute({ chapter: 'comments' }, { signal })
  assert.equal(result.chapter, 'comments')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:comments')
  assert.match(result.guide, /This text will not be rendered\./)
  assert.match(result.guide, /span multiple lines/)
  assert.match(result.guide, /HTML output/)
  assert.match(result.guide, /not HTML/)
  assert.match(result.guide, /unclosed/)
})

test('reference tool returns the official Headings source and rules', async () => {
  const result = await tool.execute({ chapter: 'headings' }, { signal })
  assert.equal(result.chapter, 'headings')
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:headings')
  for (let level = 1; level <= 6; level++) {
    assert.ok(result.guide.includes(`${'+'.repeat(level)} Level ${level} Heading`))
  }
  assert.match(result.guide, /Seven or more plus signs are not a heading/)
  assert.match(result.guide, /headings support ordinary inline formatting/i)
  assert.match(result.guide, /has-toc/)
})

test('reference tool returns the official Table of Contents source and rules', async () => {
  const result = await tool.execute({ chapter: 'table-of-contents' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:table-of-contents')
  assert.match(result.guide, /\[\[toc\]\]/)
  assert.match(result.guide, /\[\[f>toc\]\]/)
  assert.match(result.guide, /\[\[f<toc\]\]/)
  assert.ok(result.guide.includes('+* Hidden'))
  assert.match(result.guide, /wj-float-right/)
  assert.match(result.guide, /own line/)
})

test('reference tool returns the official Horizontal Rules source and rules', async () => {
  const result = await tool.execute({ chapter: 'horizontal-rules' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:horizontal-rules')
  assert.match(result.guide, /four or more dashes/)
  assert.match(result.guide, /start of a line/)
  assert.match(result.guide, /patched ftml treats them as ordinary text/)
  assert.match(result.guide, /HTML5 `<hr>`/)
})

test('reference tool returns all Lists sections and subitems', async () => {
  const result = await tool.execute({ chapter: 'lists' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:lists')
  for (const text of ['## Bulleted lists', '## Numbered lists', '## Advanced lists', '[[ul]]', '[[ol]]', '[[li]]', '[[ul_]]', 'id="u-myAdvancedList"', 'data-*']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool returns the official Definition Lists source and rules', async () => {
  const result = await tool.execute({ chapter: 'definition-lists' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:definition-lists')
  assert.match(result.guide, /: Item 1 : Something/)
  assert.match(result.guide, /<dl>/)
  assert.match(result.guide, /space and underscore/)
  assert.match(result.guide, /another line/)
})

test('reference tool returns the official Block Quotes source and rules', async () => {
  const result = await tool.execute({ chapter: 'block-quotes' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:block-quotes')
  assert.match(result.guide, /one or more `>` characters, then a space/)
  assert.match(result.guide, /end the line with a backslash/i)
  assert.match(result.guide, /A line containing only `>` creates a paragraph boundary/)
  assert.match(result.guide, />Hello/)
})

test('reference tool returns the official Collapsible Blocks source and rules', async () => {
  const result = await tool.execute({ chapter: 'collapsible-blocks' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:collapsible-blocks')
  assert.match(result.guide, /show="\.\.\." hide="\.\.\."/)
  assert.match(result.guide, /own lines/)
  assert.match(result.guide, /hideLocation="both"/)
  assert.match(result.guide, /folded="no"/)
  assert.match(result.guide, /\+ open block/)
})

test('reference tool returns the official Foldable List source and runtime caveat', async () => {
  const result = await tool.execute({ chapter: 'foldable-list' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:foldable-list')
  assert.match(result.guide, /foldable-list-container/)
  assert.match(result.guide, /three levels|3 levels/)
  assert.match(result.guide, /theme JavaScript/)
  assert.match(result.guide, /not the browser click behavior/)
})

test('reference tool covers all Links subchapters and flags its ftml limitations', async () => {
  const result = await tool.execute({ chapter: 'links' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:links')
  for (const text of ['## Internal links', '## URLs', '## Anchors', '## Emails', '## InterWiki', '## Magic URIs', '## Hash Magic URIs', 'TODO: actual title', 'client-side scrambling', 'single-bracket']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool renders the guide as model-facing text without repeating transport fields', async () => {
  const value = await tool.execute({ chapter: 'inline-formatting' }, { signal })
  const blocks = tool.output.render({ chapter: 'inline-formatting' }, value)
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0].type, 'text')
  assert.equal(blocks[0].text, value.guide)
  assert.doesNotMatch(blocks[0].text, /^HTML:/)
})

test('reference tool covers Images and Gallery limitations', async () => {
  const result = await tool.execute({ chapter: 'images' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:images')
  for (const text of ['## Single images', '## Gallery of images', '[[=image', '[[f>image', ':first', 'flickr:', '[[gallery', 'block-gallery', 'not-supported-mode', 'Runtime limit', 'local--resized-images', 'square']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool returns Notes syntax and fixed block markup', async () => {
  const result = await tool.execute({ chapter: 'notes' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:notes')
  for (const text of ['[[note]]', '[[/note]]', 'own lines', 'wiki-note', 'always block-level', 'extra block attributes']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool returns HTML Blocks rules and iframe limitation', async () => {
  const result = await tool.execute({ chapter: 'html-blocks' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:html-blocks')
  for (const text of ['[[html]]', '[[/html]]', 'literal text', 'html-block-iframe', 'https://example.com/', 'iframe-placeholder', 'element: "html"']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Code Blocks syntax, types, and limitations', async () => {
  const result = await tool.execute({ chapter: 'code-blocks' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:code-blocks')
  for (const text of ['[[code]]', '[[/code]]', '[[include]]', 'single space', 'PEAR::Text_Highlighter', 'wj-code', 'code-type reanchor hint', 'colorization']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers simple and advanced Tables', async () => {
  const result = await tool.execute({ chapter: 'tables' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:tables')
  for (const text of ['## Simple tables', '## Advanced (custom) tables', '||~ head 1', 'wiki-content-table', '[[table]]', '[[row]]', '[[hcell', 'colspan', 'rowspan', 'nested']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers block alignment and custom div rules', async () => {
  const result = await tool.execute({ chapter: 'block-formatting-elements' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:block-formatting-elements')
  for (const text of ['[[<]]', '[[>]]', '[[=]]', '[[==]]', '= Centered line', '[[div]]', '[[div_', 'span', 'u-myCarousel', '~~~~', 'onclick']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Math equations, inline math, and ftml gaps', async () => {
  const result = await tool.execute({ chapter: 'math' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:math')
  for (const text of ['## Equations', '## Inline math', '[[math label1]]', '[[eref label1]]', 'type="align"', '\\begin{align}', '[[$ E = mc^2 $]]', 'MathJax', 'parses `type="..."` as an environment attribute', 'equation-reference-not-resolved']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Footnotes and footnoteblock options', async () => {
  const result = await tool.execute({ chapter: 'footnotes' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:footnotes')
  for (const text of ['[[footnote]]', '[[/footnote]]', '[[footnoteblock]]', 'title="Custom title"', 'title=""', 'Footnotes', 'wj-footnote-list', 'automatically appends']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Bibliography entries, citations, and titles', async () => {
  const result = await tool.execute({ chapter: 'bibliography' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:bibliography')
  for (const text of ['[[bibliography]]', ': label : full reference', '((bibcite bell))', 'title="Custom title"', 'title=""', 'Bibliography item not found', 'wj-bibliography-ref', 'numbered']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Date syntax, examples, and default-format caveat', async () => {
  const result = await tool.execute({ chapter: 'date' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:date')
  for (const text of ['[[date 1216153821]]', '%d. %m. %Y|agohover', '%O', 'Code Wizard', 'interactive widget', 'official-style default', 'Unix timestamp']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Include syntax, parameters, and FIX-024 includes map', async () => {
  const result = await tool.execute({ chapter: 'include' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:include')
  for (const text of ['[[include pagename]]', '[[include :sitename:pagename]]', '|var1=value1', '{$var1}', '{$number_books}', 'cross-site includes', 'single space', '`includes` map', 'not-resolved', 'invalid-include', 'literal includes']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Embedding media Video and Audio with FIX-017 parsing', async () => {
  const result = await tool.execute({ chapter: 'embedding' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:embedding')
  for (const text of ['## Video', '## Audio', '[[embedvideo]]', '[[embedaudio]]', 'Google Video', 'YouTube', 'Odeo.com', '<embed', 'FIX-017', 'placeholder iframe', 'html-blocks/iframe-placeholder']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Embedding code raw-embed parsing and iframe attributes', async () => {
  const result = await tool.execute({ chapter: 'embedding-code' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:embedding-code')
  for (const text of ['## [[embed]] tag', '## [[iframe]] element', 'del.icio.us', '[[embed youtube video="VIDEO_ID"]]', 'html-blocks/iframe-placeholder', 'frameborder', 'scrolling', 'rejected by the patched ftml with malformed-arguments warnings', 'crossorigin']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Iftags conditions and unavailable page tags caveat', async () => {
  const result = await tool.execute({ chapter: 'iftags' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:iftags')
  for (const text of ['[[iftags +tag1 -tag2 tag3]]', 'bare `tag`', 'max 64 characters', 'underscore', 'ListPages', 'empty tag set', 'page-tags-unavailable', 'real site evaluation']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Attached files syntax and FIX-023 deterministic link limitation', async () => {
  const result = await tool.execute({ chapter: 'attachment' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:attachment')
  for (const text of ['[[file filename.pdf | custom-text]]', '[[file /another-page/filename.pdf | custom-text]]', 'default (start) page', 'files/upload UI', 'patched ftml recognizes', 'wjfiles.com/local--files', 'attachment existence/upload metadata', 'filename is displayed']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Users and records fixed profile URLs and avatar differences', async () => {
  const result = await tool.execute({ chapter: 'users' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:users')
  for (const text of ['[[user michal frackowiak]]', '[[*user michal frackowiak]]', 'printuser', 'avatarhover', 'show-avatar', 'http://www.wikidot.com/user:info/michal-frackowiak', 'underscores are preserved', 'inline base64 placeholder', 'userAvatars', 'does not perform a real user/avatar lookup']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Social Bookmarking services and FIX-020 rendered social block', async () => {
  const result = await tool.execute({ chapter: 'social-bookmarking' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:social-bookmarking')
  for (const text of ['[[social]]', '[[social digg,furl,del.icio.us,facebook]]', 'blinklist,blogmarks', 'connotea, simpy, spurl, wists', 'span class="social"', 'block-social', 'Runtime limit', 'sidebar']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Standalone buttons types and FIX-021 rendered anchors', async () => {
  const result = await tool.execute({ chapter: 'buttons' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:buttons')
  for (const text of ['[[button type options]]', 'edit-append', 'edit-sections', 'site-tools', 'edit-meta', 'lock-page', 'text', 'class', 'style', 'wiki-standalone-button', 'WIKIDOT.page.listeners', 'onclick', 'block-button', 'Runtime limit', 'permissions']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Tag-update buttons operations and FIX-022 rendered anchor', async () => {
  const result = await tool.execute({ chapter: 'tag-buttons' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:tag-buttons')
  for (const text of ['[[button set-tags +tag1 -tag2 text="Change tags"]]', '+tag', '-tag', '-*', '-_*', 'removal happens before tag addition', 'permission to edit', 'page reloads', 'class', 'style', 'updateTagsByButton', 'progress_text', 'success_text', 'data-progress-text', 'data-success-text', 'Runtime limit', 'block-button']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool covers Layout Tab view syntax, runtime caveats, and ftml markup', async () => {
  const result = await tool.execute({ chapter: 'layout' }, { signal })
  assert.equal(result.source, 'https://www.wikidot.com/doc-wiki-syntax:layout')
  for (const text of ['## Tab view', '[[tabview]]', '[[tab Title of Tab No. 1]]', '[[/tab]]', '[[/tabview]]', 'cannot be nested', 'TOCs', 'anchor links', 'back button', 'first tab is always shown', 'wj-tabs', 'ARIA roles', 'tab-view-empty', 'tab-switching interaction']) {
    assert.ok(result.guide.includes(text), `guide must include ${text}`)
  }
})

test('reference tool rejects missing or unaudited chapters', async () => {
  await assert.rejects(tool.execute({}, { signal }), /invalid chapter/)
  await assert.rejects(tool.execute({ chapter: 'tabs' }, { signal }), /not in the verified reference/)
  await assert.rejects(tool.execute({ chapter: 'inline-formatting', extra: true }, { signal }), /unknown argument: extra/)
  await assert.rejects(tool.execute(null, { signal }), /expected an object/)
})
