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
const render = (wikitext) => tool.execute({ wikitext, includeAst: false }, { signal })

test('official note block parses and renders a note container', async () => {
  const result = await render('[[note]]\nThis is an example note.\n[[/note]]')
  assert.equal(result.html, '<div class="wiki-note"><p>This is an example note.</p></div>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('notes support ordinary inline formatting inside', async () => {
  const result = await render('[[note]]\n**Formatted** text\n[[/note]]')
  assert.match(result.html, /<strong>Formatted<\/strong> text/)
})

test('inline note tags are not supported and remain literal with warnings', async () => {
  const result = await render('before [[note]]x[[/note]] after')
  assert.match(result.html, /\[\[note\]\]x\[\[\/note\]\]/)
  assert.ok(result.warnings.some(warning => warning.rule === 'block-note'))
  assert.equal(result.conformance.some(issue => issue.rule === 'markup-difference'), false)
})

test('FIX-009: notes support paragraphs and extra attributes with documented block markup', async () => {
  const result = await render('[[note class="x"]]\nHello\n[[/note]]')
  assert.match(result.html, /<div class="wiki-note x"><p>Hello<\/p><\/div>/)
  assert.deepEqual(result.conformance, [])
  const two = await render('[[note]]\nFirst.\n\nSecond.\n[[/note]]')
  assert.equal(two.html, '<div class="wiki-note"><p>First.</p><p>Second.</p></div>')
  assert.equal(two.html.includes('<p><div'), false)
})

test('note-looking text inside code is not counted as a note', async () => {
  const result = await render('[[code]]\n[[note]]\n[[/note]]\n[[/code]]')
  assert.equal(result.conformance.some(issue => issue.chapter === 'notes'), false)
})
