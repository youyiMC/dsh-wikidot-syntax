import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/typography.json', import.meta.url)
const fixture = JSON.parse(await readFile(fixtureUrl, 'utf8'))
const signal = new AbortController().signal

function loadTool() {
  let registered
  apply({
    tools: {
      register(definition) {
        if (definition.name === 'wikidot_render') registered = definition
        return () => {}
      },
    },
  })
  assert.ok(registered)
  return registered
}

const tool = loadTool()

async function render(wikitext, includeAst = false) {
  return tool.execute({ wikitext, includeAst }, { signal })
}

test('fixture identifies the official Typography page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:typography')
  assert.equal(fixture.checkedAt, '2026-12-22')
  assert.equal(fixture.examples.length, 7)
})

for (const example of fixture.examples) {
  test(`official example: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  })
}

test('the typography substitutions are represented as ordinary paragraph text in the AST', async () => {
  for (const example of fixture.examples) {
    const result = await render(example.input, true)
    const paragraph = result.ast.elements[0]
    assert.equal(paragraph.element, 'container')
    assert.equal(paragraph.data.type, 'paragraph')
    assert.equal(paragraph.data.elements.map(part => part.data).join(''), example.wikidotText)
  }
})

test('right-pointing guillemets work at line starts and after a paragraph break', async () => {
  const result = await render('before\n\n>>quotation<<\n\nafter')
  assert.equal(result.html, '<p>before</p><p>»quotation«</p><p>after</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('a line-leading reverse guillemet with trailing plain text is fixed without touching real blockquotes', async () => {
  const guillemet = await render('>>quotation<< plus trailing text')
  assert.equal(guillemet.html, '<p>»quotation« plus trailing text</p>')

  for (const input of ['>>quoted text\n>>still quoted', '>>quoted <<yes>>']) {
    const quote = await render(input)
    assert.match(quote.html, /^<blockquote><blockquote>/)
    assert.equal(Object.hasOwn(quote, 'sourceAdjusted'), false)
  }
  const mixedQuote = await render('>>quoted <<yes>>')
  assert.match(mixedQuote.html, /quoted «yes»/)
})

test('the shim discloses its source adjustment and warning-offset consequence', async () => {
  const adjusted = await render('>>quotation<<', true)
  assert.equal(adjusted.sourceAdjusted, true)
  assert.deepEqual(adjusted.warnings, [])
  const blocks = tool.output.render({ wikitext: '>>quotation<<', includeAst: true }, adjusted)
  assert.match(blocks[0].text, /Source note: an invisible comment was prepended/)
  assert.match(blocks[0].text, /parse-warning spans refer to that adjusted source/)

  const plain = await render('<<quotation>>')
  assert.equal(Object.hasOwn(plain, 'sourceAdjusted'), false)
})

test('the guillemet compatibility shim leaves code blocks, raw spans, and comments alone', async () => {
  const code = await render('[[code]]\n>>quotation<<\n[[/code]]')
  assert.match(code.html, /&gt;&gt;quotation&lt;&lt;/)
  assert.doesNotMatch(code.html, /»quotation«/)

  const raw = await render('@@>>quotation<<@@')
  assert.match(raw.html, /&gt;&gt;quotation&lt;&lt;/)
  assert.doesNotMatch(raw.html, /»quotation«/)

  const comment = await render('[!--\n>>quotation<<\n--]')
  assert.equal(comment.html, '')
})

test('valid spaced em dashes stay clean', async () => {
  const result = await render('a -- b -- c')
  assert.equal(result.html, '<p>a — b — c</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('ftml accepts the spaced ellipsis variant as an extra lenient form', async () => {
  const result = await render('dots . . .')
  assert.equal(result.html, '<p>dots …</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

for (const input of [
  'word--word',
  'word --word',
  'word-- word',
  'word --\nnext',
  '--',
  '-- a --',
]) {
  test(`FIX-031: dash pair without surrounding spaces stays literal with warnings: ${JSON.stringify(input)}`, async () => {
    const result = await render(input)
    assert.equal(result.html.includes('—'), false)
    assert.match(result.html, /--/)
    assert.ok(result.warnings.length > 0)
    assert.ok(result.warnings.some(warning => warning.rule === 'dash' || warning.rule === 'strikethrough-dash'))
    assert.deepEqual(result.conformance, [])
  })
}

test('valid dash-strikethrough delimiters continue to render as strikethrough', async () => {
  for (const input of [
    '--strikethrough text--',
    'a -- b-- c',
    '--a-- --b--',
    'x --a-- y',
  ]) {
    const result = await render(input)
    assert.match(result.html, /<s>/)
    assert.deepEqual(result.conformance, [])
  }
})

test('a mixed line keeps the unspaced pair literal while rendering valid strikethrough', async () => {
  const result = await render('word--word and --strike--')
  assert.equal(result.html, '<p>word--word and <s>strike</s></p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'dash'))
  assert.deepEqual(result.conformance, [])
})

test('dashes inside code blocks, raw spans, and comments are not conformance issues', async () => {
  for (const input of [
    '[[code]]\nword--word\n[[/code]]',
    '@@word--word@@',
    '[!-- word--word --]',
  ]) {
    const result = await render(input)
    assert.deepEqual(result.conformance, [])
  }
})

test('the unspaced dash fallback is visible as a parse warning in model-facing output', async () => {
  const result = await render('word--word')
  const blocks = tool.output.render({ wikitext: 'word--word' }, result)
  assert.match(blocks[0].text, /Parse warnings /)
  assert.match(blocks[0].text, /"rule":"dash"/)
  assert.match(blocks[0].text, /Documented syntax findings: none/)
})
