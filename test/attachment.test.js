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

test('FIX-023: current-page file link resolves to the deterministic attachment URL with a label', async () => {
  const result = await render('[[file example.pdf | Download the file]]', true)
  assert.match(result.html, /<p><a href="https:\/\/wikidot\.wjfiles\.com\/local--files\/wikidot-syntax-check\/example\.pdf">Download the file<\/a><\/p>/)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const link = result.ast.elements[0].data.elements[0]
  assert.equal(link.element, 'link')
  assert.equal(link.data.type, 'direct')
  assert.equal(link.data.link, 'https://wikidot.wjfiles.com/local--files/wikidot-syntax-check/example.pdf')
  assert.deepEqual(link.data.label, { text: 'Download the file' })
})

test('FIX-023: cross-page and leading-slash file forms resolve their attachment paths', async () => {
  const cross = await render('[[file /another-page/filename.pdf | Other file]]')
  assert.match(cross.html, /href="https:\/\/wikidot\.wjfiles\.com\/local--files\/another-page\/filename\.pdf">Other file<\/a>/)
  assert.deepEqual(cross.warnings, [])
  assert.deepEqual(cross.conformance, [])
  const leading = await render('[[file /filename.pdf]]')
  assert.match(leading.html, /href="https:\/\/wikidot\.wjfiles\.com\/local--files\/wikidot-syntax-check\/filename\.pdf">filename\.pdf<\/a>/)
  assert.deepEqual(leading.warnings, [])
})

test('FIX-023: multiple file links render independently with no attachment finding', async () => {
  const result = await render('[[file a.pdf]] and [[file b.pdf | B]]')
  assert.equal((result.html.match(/<a href="https:\/\/wikidot\.wjfiles\.com/g) || []).length, 2)
  assert.match(result.html, />a\.pdf<\/a>/)
  assert.match(result.html, />B<\/a>/)
  assert.equal(result.conformance.some(issue => issue.chapter === 'attachment'), false)
  assert.deepEqual(result.warnings, [])
})

test('file-like text in code stays literal and missing file argument warns', async () => {
  const code = await render('[[code]]\n[[file example.pdf]]\n[[/code]]')
  assert.ok(code.html.includes('[[file example.pdf]]'))
  assert.equal(code.conformance.some(issue => issue.chapter === 'attachment'), false)
  const missing = await render('[[file]]')
  assert.match(missing.html, /\[\[file\]\]/)
  assert.ok(missing.warnings.some(warning => warning.rule === 'block-file'))
})
