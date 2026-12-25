import assert from 'node:assert/strict'
import { test } from 'node:test'

import { apply } from '../index.js'

const signal = new AbortController().signal
const tool = (() => {
  let registered
  apply({ tools: { register(definition) { if (definition.name === 'wikidot_render') registered = definition; return () => {} } } })
  assert.ok(registered)
  return registered
})()
const render = (wikitext, includeAst = false) => tool.execute({ wikitext, includeAst }, { signal })

test('official basic definition list example renders dt/dd pairs', async () => {
  const result = await render(': Item 1 : Something\n: Item 2 : Something else', true)
  assert.equal(result.html, '<dl><dt>Item 1</dt><dd>Something</dd><dt>Item 2</dt><dd>Something else</dd></dl>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const list = result.ast.elements[0]
  assert.equal(list.element, 'definition-list')
  assert.equal(list.data[0].key_string, 'Item 1')
  assert.equal(list.data[1].key_string, 'Item 2')
})

test('official multi-line definition example uses space-underscore continuation', async () => {
  const result = await render(': Item 1 : Something _\nanother line\n: Item 2 : Something else', true)
  assert.equal(result.html, '<dl><dt>Item 1</dt><dd>Something<br>another line</dd><dt>Item 2</dt><dd>Something else</dd></dl>')
  assert.deepEqual(result.warnings, [])
  assert.equal(result.ast.elements[0].data[0].value.some(part => part.element === 'line-break'), true)
})

test('three or more entries render in one definition list', async () => {
  const result = await render(': A : one\n: B : two\n: C : three')
  assert.equal(result.html, '<dl><dt>A</dt><dd>one</dd><dt>B</dt><dd>two</dd><dt>C</dt><dd>three</dd></dl>')
})

test('terms and definitions support inline formatting', async () => {
  const result = await render(': **Term** : //definition//')
  assert.equal(result.html, '<dl><dt><strong>Term</strong></dt><dd><em>definition</em></dd></dl>')
})

test('malformed or incomplete definition-list lines fall back to paragraphs', async () => {
  for (const input of [':Item :Def', ': Item only', ': Item 1:Something', ': Term :', ': : Definition', ' : Item : Something']) {
    const result = await render(input)
    assert.ok(result.html.startsWith('<p>'), input)
    assert.deepEqual(result.warnings, [])
  }
})

test('a colon inside the definition does not create another term', async () => {
  const result = await render(': Term : a : b')
  assert.equal(result.html, '<dl><dt>Term</dt><dd>a : b</dd></dl>')
})

test('single-line and multi-line definition list entries can be combined', async () => {
  const source = '\n: Item 1 : Something\n\n: Item 2 : Something else\n'
  const result = await render(source)
  assert.equal(result.html, '<dl><dt>Item 1</dt><dd>Something</dd></dl><dl><dt>Item 2</dt><dd>Something else</dd></dl>')
})
