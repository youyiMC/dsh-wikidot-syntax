import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/inline-formatting.json', import.meta.url)
const fixture = JSON.parse(await readFile(fixtureUrl, 'utf8'))
const signal = new AbortController().signal

function loadTools() {
  const registered = new Map()
  apply({
    tools: {
      register(definition) {
        registered.set(definition.name, definition)
        return () => {}
      },
    },
  })
  return registered
}

const tools = loadTools()
const tool = tools.get('wikidot_render')
assert.ok(tool, 'apply() must register wikidot_render')

async function render(wikitext, includeAst = false) {
  return tool.execute({ wikitext, includeAst }, { signal })
}

test('fixture identifies the official Inline Formatting page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:inline-formatting')
  assert.equal(fixture.checkedAt, '2026-12-22')
})

for (const example of fixture.tableExamples) {
  test(`official example: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
    assert.equal(Object.hasOwn(result, 'ast'), false)
  })
}

for (const example of fixture.proseExamples) {
  test(`official prose rule: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  })
}

test('includeAst returns the ftml container nesting for bold italics', async () => {
  const result = await render('//**italic and bold**//', true)
  assert.equal(result.html, '<p><em><strong>italic and bold</strong></em></p>')
  const paragraph = result.ast.elements[0]
  assert.equal(paragraph.element, 'container')
  assert.equal(paragraph.data.type, 'paragraph')
  const italics = paragraph.data.elements[0]
  assert.equal(italics.element, 'container')
  assert.equal(italics.data.type, 'italics')
  const bold = italics.data.elements[0]
  assert.equal(bold.element, 'container')
  assert.equal(bold.data.type, 'bold')
  assert.equal(bold.data.elements.map(part => part.data).join(''), 'italic and bold')
})

test('includeAst exposes span attributes, color, and the isolated id', async () => {
  const styled = await render('[[span style="color:red"]]custom //span// element[[/span]]', true)
  const span = styled.ast.elements[0].data.elements[0]
  assert.equal(span.data.type, 'span')
  assert.deepEqual(span.data.attributes, { style: 'color:red' })
  assert.equal(span.data.elements.some(part => part.data?.type === 'italics'), true)

  const colored = await render('##44FF88|custom-code##', true)
  const color = colored.ast.elements[0].data.elements[0]
  assert.equal(color.element, 'color')
  assert.equal(color.data.color, '#44FF88')

  const identified = await render('[[span id="mySpan"]]x[[/span]]', true)
  const identifiedSpan = identified.ast.elements[0].data.elements[0]
  assert.deepEqual(identifiedSpan.data.attributes, { id: 'u-mySpan' })
})

test('an unmatched bold opener falls back to literal text and reports warnings', async () => {
  const result = await render('before **unclosed', true)
  assert.equal(result.html, '<p>before **unclosed</p>')
  assert.ok(result.warnings.length > 0)
  assert.ok(result.warnings.some(warning => warning.rule === 'bold'))
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].data.elements.map(part => part.data).join(''), 'before **unclosed')
})

test('an unclosed comment falls back to literal text and reports warnings', async () => {
  const result = await render('before [!-- never closed')
  assert.equal(result.html, '<p>before [!-- never closed</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'comment'))
})

test('the model-facing rendering includes HTML, AST, and warnings only when applicable', async () => {
  const withAst = await render('**bold**', true)
  const output = tool.output.render({ wikitext: '**bold**', includeAst: true }, withAst)
  assert.equal(output.length, 1)
  assert.equal(output[0].type, 'text')
  assert.match(output[0].text, /^HTML:\n<p><strong>bold<\/strong><\/p>/)
  assert.match(output[0].text, /\n\nAST:\n/)
  assert.match(output[0].text, /\n\nParse warnings: none\n\n/)
  assert.match(output[0].text, /Documented syntax findings: none \(current checks cover Links gaps, Images gaps, HTML-block iframe placeholder, undefined Math equation labels, Include tags, Iftag condition gaps\)$/)

  const withoutAst = await render('[!-- hidden --]')
  const emptyOutput = tool.output.render({ wikitext: '[!-- hidden --]' }, withoutAst)
  assert.match(emptyOutput[0].text, /^HTML:\n\n\nParse warnings: none\n\n/)
  assert.match(emptyOutput[0].text, /Documented syntax findings: none \(current checks cover Links gaps, Images gaps, HTML-block iframe placeholder, undefined Math equation labels, Include tags, Iftag condition gaps\)$/)
  assert.doesNotMatch(emptyOutput[0].text, /\nAST:\n/)
})
