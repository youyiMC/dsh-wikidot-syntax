import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/literal-text.json', import.meta.url)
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

test('fixture identifies the official Literal Text page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:literal-text')
  assert.equal(fixture.checkedAt, '2026-12-22')
  assert.equal(fixture.examples.length, 2)
})

for (const example of fixture.examples) {
  test(`official example: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
    assert.equal(Object.hasOwn(result, 'sourceAdjusted'), false)
  })
}

test('the official two-line example keeps the first line parsed and the second line literal', async () => {
  const input = `${fixture.examples[0].input}\n\n${fixture.examples[1].input}`
  const result = await render(input, true)
  assert.equal(result.html, `${fixture.examples[0].wikidotHtml}${fixture.examples[1].wikidotHtml}`)
  assert.equal(result.ast.elements.length, 2)
  const raw = result.ast.elements[1].data.elements[0]
  assert.equal(raw.element, 'raw')
  assert.equal(raw.data, 'This //text// does not get **parsed**.')
})

test('raw text is represented as a raw AST node with no parsed child formatting', async () => {
  const result = await render('@@This //text// does not get **parsed**.@@', true)
  const parts = result.ast.elements[0].data.elements
  assert.equal(parts.length, 1)
  assert.equal(parts[0].element, 'raw')
  assert.equal(parts[0].data, 'This //text// does not get **parsed**.')
})

test('html-looking content inside raw is escaped and not rendered as active HTML', async () => {
  const result = await render('@@<b>bold</b> & stuff@@')
  assert.equal(
    result.html,
    '<p><span style="white-space: pre-wrap;">&lt;b&gt;bold&lt;/b&gt; &amp; stuff</span></p>',
  )
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('wikitext markup inside raw stays literal', async () => {
  const input = '@@**bold** [[span style="color:red"]]x[[/span]] [!-- no --]@@'
  const result = await render(input, true)
  assert.equal(result.ast.elements[0].data.elements.length, 1)
  const raw = result.ast.elements[0].data.elements[0]
  assert.equal(raw.element, 'raw')
  assert.equal(raw.data, '**bold** [[span style="color:red"]]x[[/span]] [!-- no --]')
  assert.deepEqual(result.conformance, [])
})

test('typography markers inside raw are protected and restored exactly', async () => {
  const source = "@@``quotation'' -- dots...@@"
  const result = await render(source, true)
  assert.equal(result.html, '<p><span style="white-space: pre-wrap;">``quotation&#39;&#39; -- dots...</span></p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const raw = result.ast.elements[0].data.elements[0]
  assert.equal(raw.element, 'raw')
  assert.equal(raw.data, "``quotation'' -- dots...")
})

test('empty and adjacent at-sign raw forms remain available', async () => {
  for (const [input, text] of [['@@@@', ''], ['@@@@@', '@'], ['@@@@@@', '@@']]) {
    const result = await render(input)
    assert.equal(result.html, `<p><span style="white-space: pre-wrap;">${text}</span></p>`)
    assert.deepEqual(result.conformance, [])
  }
})

test('a raw span cannot cross a newline and falls back to literal markers with warnings', async () => {
  const result = await render('before @@unclosed\nnext', true)
  assert.equal(result.html, '<p>before @@unclosed<br>next</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'raw'))
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].data.elements.some(part => part.element === 'raw'), false)
})

test('an unclosed raw opener falls back to source text and reports warnings', async () => {
  const result = await render('before @@unclosed')
  assert.equal(result.html, '<p>before @@unclosed</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'raw'))
})

test('angle-bracket escaping is handled by the Universal Escaping layer, not reported as a raw incompatibility', async () => {
  const result = await render('@<foo bar>@')
  assert.equal(result.html, '<p><span style="white-space: pre-wrap;">foo bar</span></p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.entityEscapesDecoded, true)
})

test('angle-bracket escapes outside protected regions are decoded, while protected regions are untouched', async () => {
  const repeated = await render('@<a>@ and @<b>@')
  assert.equal(repeated.html.split('white-space: pre-wrap;').length - 1, 2)
  assert.deepEqual(repeated.conformance, [])

  for (const input of [
    '[[code]]\n@<foo>@\n[[/code]]',
    '@@@<foo>@@',
    '[!-- @<foo>@ --]',
  ]) {
    const result = await render(input)
    assert.deepEqual(result.conformance, [], input)
    assert.equal(Object.hasOwn(result, 'entityEscapesDecoded'), false)
  }
})
