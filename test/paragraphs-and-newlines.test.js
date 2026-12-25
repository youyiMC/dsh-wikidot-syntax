import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/paragraphs-and-newlines.json', import.meta.url)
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

test('fixture identifies the official Paragraphs and newlines page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:paragraphs-and-newline')
  assert.equal(fixture.checkedAt, '2026-12-22')
})

for (const example of fixture.examples) {
  test(`official example: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  })
}

test('the first example becomes two paragraph containers with two line-break nodes', async () => {
  const result = await render(fixture.examples[0].input, true)
  assert.equal(result.ast.elements.length, 2)
  assert.equal(result.ast.elements[0].data.type, 'paragraph')
  assert.equal(result.ast.elements[1].data.type, 'paragraph')
  const breaks = result.ast.elements[1].data.elements.filter(part => part.element === 'line-break')
  assert.equal(breaks.length, 2)
})

test('the forced-break example stays one paragraph and contains five break nodes', async () => {
  const result = await render(fixture.examples[1].input, true)
  assert.equal(result.ast.elements.length, 1)
  const parts = result.ast.elements[0].data.elements
  assert.equal(parts.filter(part => part.element === 'line-break').length, 5)
  assert.equal(parts.some(part => part.element === 'container'), false)
})

test('one newline is a line break inside one paragraph', async () => {
  const result = await render('alpha\nbeta', true)
  assert.equal(result.html, '<p>alpha<br>beta</p>')
  assert.equal(result.ast.elements.length, 1)
  assert.equal(result.ast.elements[0].data.type, 'paragraph')
  assert.equal(result.ast.elements[0].data.elements[1].element, 'line-break')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

for (const input of ['alpha\n\nbeta', 'alpha\n\n\n\nbeta', 'alpha\n \nbeta', 'alpha\n   \n\t\nbeta']) {
  test(`blank lines collapse to one paragraph break: ${JSON.stringify(input)}`, async () => {
    const result = await render(input)
    assert.equal(result.html, '<p>alpha</p><p>beta</p>')
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  })
}

test('leading and trailing blank lines do not create empty paragraphs', async () => {
  const result = await render('\n\n\nalpha\n\n\n')
  assert.equal(result.html, '<p>alpha</p>')
  assert.deepEqual(result.warnings, [])
})

test('CRLF and legacy CR newlines behave like LF', async () => {
  const crlf = await render('alpha\r\nbeta\r\n\r\ngamma')
  assert.equal(crlf.html, '<p>alpha<br>beta</p><p>gamma</p>')
  const cr = await render('alpha\rbeta\r\rgamma')
  assert.equal(cr.html, '<p>alpha<br>beta</p><p>gamma</p>')
  assert.deepEqual(crlf.warnings, [])
  assert.deepEqual(cr.warnings, [])
})

test('one forced-break marker removes exactly the preceding space and underscore', async () => {
  const result = await render('alpha _\nbeta')
  assert.equal(result.html, '<p>alpha<br>beta</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('the forced-break marker must end the line', async () => {
  const result = await render('alpha _ \nbeta')
  assert.equal(result.html, '<p>alpha _ <br>beta</p>')
  assert.deepEqual(result.conformance, [])
})

test('ftml also accepts a bare underscore at line start, though the guide requires the documented space form', async () => {
  const result = await render('alpha\n_\nbeta')
  assert.equal(result.html, '<p>alpha<br><br>beta</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-032: ftml-only Lines/Newlines blocks are rejected in Wikidot layout', async () => {
  for (const [input, expectedLiteral] of [
    ['A\n\n[[newlines 2]]\n\nB', '[[newlines 2]]'],
    ['A [[lines 3]] B', '[[lines 3]]'],
  ]) {
    const result = await render(input, true)
    assert.ok(result.html.includes(expectedLiteral))
    assert.equal(result.html.includes('<br><br>'), false)
    const warning = result.warnings.find(item => item.rule === 'block-lines')
    assert.ok(warning)
    assert.equal(warning.kind, 'not-supported-mode')
    assert.deepEqual(result.conformance, [])
  }
})

test('FIX-032: repeated rejected Lines blocks each warn without a conformance finding', async () => {
  const result = await render('[[lines 2]] then [[newlines 3]]')
  assert.equal(result.warnings.filter(warning => warning.rule === 'block-lines').length, 2)
  assert.ok(result.html.includes('[[lines 2]]') && result.html.includes('[[newlines 3]]'))
  assert.deepEqual(result.conformance, [])
})

test('literal Lines block text inside code is not flagged', async () => {
  const result = await render('[[code]]\n[[newlines 3]]\n[[/code]]')
  assert.deepEqual(result.conformance, [])
})

test('model-facing output shows the Lines rejection as a parse warning and clean conformance', async () => {
  const good = await render('alpha\nbeta')
  const goodBlocks = tool.output.render({ wikitext: 'alpha\nbeta' }, good)
  assert.match(
    goodBlocks[0].text,
    /Documented syntax findings: none \(current checks cover Links gaps, Images gaps, HTML-block iframe placeholder, undefined Math equation labels, Include tags, Iftag condition gaps\)$/,
  )

  const bad = await render('A\n\n[[newlines 2]]\n\nB')
  const badBlocks = tool.output.render({ wikitext: 'A\n\n[[newlines 2]]\n\nB' }, bad)
  assert.match(badBlocks[0].text, /"rule":"block-lines"/)
  assert.match(badBlocks[0].text, /"kind":"not-supported-mode"/)
  assert.match(badBlocks[0].text, /Documented syntax findings: none/)
})
