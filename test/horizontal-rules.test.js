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

test('official four-dash example and longer dash runs render an hr', async () => {
  for (const input of ['----', '-----', '------', '----------']) {
    const result = await render(input, true)
    assert.equal(result.html, '<hr>')
    assert.equal(result.ast.elements[0].element, 'horizontal-rule')
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  }
})

test('a rule on its own line separates surrounding paragraphs', async () => {
  const result = await render('Before\n----\nAfter')
  assert.equal(result.html, '<p>Before</p><hr><p>After</p>')
  assert.deepEqual(result.conformance, [])
})

test('kernel fix: three dashes are ordinary text, not a horizontal rule', async () => {
  const result = await render('---')
  assert.equal(result.html, '<p>---</p>')
  assert.ok(result.warnings.length > 0)
  assert.deepEqual(result.conformance, [])
})

test('three-dash text is never converted to a rule in paragraphs, code, or raw', async () => {
  const two = await render('---\n\n---')
  assert.equal(two.html.includes('<hr>'), false)
  assert.deepEqual(two.conformance, [])
  const code = await render('[[code]]\n---\n[[/code]]')
  assert.equal(code.html.includes('<hr>'), false)
  assert.deepEqual(code.conformance, [])
  const raw = await render('@@---@@')
  assert.equal(raw.html.includes('<hr>'), false)
  assert.deepEqual(raw.conformance, [])
})

test('dashes inside a line or with a leading space are not rules', async () => {
  const inline = await render('Before ---- after')
  assert.equal(inline.html, '<p>Before ---- after</p>')
  assert.deepEqual(inline.conformance, [])
  const indented = await render(' ----')
  assert.ok(indented.html.startsWith('<p>'))
})

test('two dashes and a single dash are not horizontal rules', async () => {
  const two = await render('--')
  assert.equal(two.html, '<p>--</p>')
  assert.ok(two.warnings.length > 0)
  assert.deepEqual(two.conformance, [])
  const one = await render('-')
  assert.equal(one.html, '<p>-</p>')
})

test('ftml accepts trailing spaces or trailing text after a dash run; docs prefer a rule on its own line', async () => {
  const spaces = await render('----   ')
  assert.match(spaces.html, /^<hr>/)
  const text = await render('---- text')
  assert.equal(text.html, '<hr><p> text</p>')
})

test('the model-facing output no longer reports a three-dash conformance finding', async () => {
  const result = await render('---')
  const blocks = tool.output.render({ wikitext: '---' }, result)
  assert.doesNotMatch(blocks[0].text, /too-few-dashes/)
  assert.match(blocks[0].text, /HTML:\n<p>---<\/p>/)
})
