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

test('official multiline comment produces no rendered output', async () => {
  const result = await render('[!--\nThis text will not be rendered.\n--]', true)
  assert.equal(result.html, '')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.deepEqual(result.ast.elements, [])
})

test('inline comments disappear while surrounding text remains', async () => {
  const result = await render('before [!-- hidden --] after')
  assert.equal(result.html, '<p>before  after</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('text inside code and raw literals is not treated as a comment', async () => {
  const code = await render('[[code]]\n[!-- visible example --]\n[[/code]]')
  assert.match(code.html, /\[!-- visible example --\]/)
  assert.doesNotMatch(code.html, /wj-invisible/)
  const raw = await render('@@[!-- visible example --]@@')
  assert.match(raw.html, /\[!-- visible example --\]/)
})

test('an unclosed comment falls back to literal text with warnings', async () => {
  const result = await render('before [!-- never closed')
  assert.equal(result.html, '<p>before [!-- never closed</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'comment'))
  assert.deepEqual(result.conformance, [])
})

test('comment syntax is not HTML comment syntax', async () => {
  const result = await render('<!-- visible -->')
  assert.match(result.html, /visible/)
  assert.notEqual(result.html, '')
})
