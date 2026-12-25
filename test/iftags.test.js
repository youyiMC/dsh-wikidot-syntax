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
const render = (wikitext, includeAst = true, tags) => tool.execute(
  tags === undefined ? { wikitext, includeAst } : { wikitext, includeAst, tags },
  { signal },
)

test('positive tag condition is hidden because this render has an empty tag set', async () => {
  const result = await render('[[iftags +science]]\nThis page is labeled as: science.\n[[/iftags]]')
  assert.equal(result.html, '')
  assert.deepEqual(result.ast.elements, [])
  const finding = result.conformance.find(issue => issue.rule === 'page-tags-unavailable')
  assert.ok(finding)
  assert.equal(finding.chapter, 'iftags')
})

test('negative tag condition is true with empty page tags and is still flagged', async () => {
  const result = await render('[[iftags -bug]]\nNot bug shown\n[[/iftags]]')
  assert.equal(result.html, '<p>Not bug shown</p>')
  assert.equal(result.conformance.find(issue => issue.rule === 'page-tags-unavailable').occurrences, 1)
})

test('positive plus negative and bare tag conditions follow the empty-tag evaluation', async () => {
  const combo = await render('[[iftags +bug -fixed]]\nBug unfixed\n[[/iftags]]')
  assert.equal(combo.html, '')
  const bare = await render('[[iftags science]]\nShown if tagged\n[[/iftags]]')
  assert.equal(bare.html, '')
})

test('all block occurrences are counted and surrounding text outside the condition remains', async () => {
  const result = await render('before [[iftags +a]]x[[/iftags]] after\n\n[[iftags -b]]y[[/iftags]]')
  assert.match(result.html, /before/)
  assert.match(result.html, /after/)
  assert.equal(result.conformance.find(issue => issue.rule === 'page-tags-unavailable').occurrences, 2)
})

test('shown conditional content still supports ordinary Wikitext', async () => {
  const result = await render('[[iftags -hidden]]\n**Formatted** text\n[[/iftags]]')
  assert.equal(result.html, '<p><strong>Formatted</strong> text</p>')
})

test('FIX-025: tags argument evaluates positive/negative conditions against real page tags', async () => {
  const positive = await render('[[iftags +science]]\nScience shown.\n[[/iftags]]', true, ['science'])
  assert.equal(positive.html, '<p>Science shown.</p>')
  assert.deepEqual(positive.conformance, [])
  const negative = await render('[[iftags -bug]]\nNo bug shown.\n[[/iftags]]', true, ['bug', 'fixed'])
  assert.equal(negative.html, '')
  assert.deepEqual(negative.conformance, [])
  const combo = await render('[[iftags +bug -fixed]]\nOnly unfixed bugs.\n[[/iftags]]', true, ['bug'])
  assert.equal(combo.html, '<p>Only unfixed bugs.</p>')
  const explicitEmpty = await render('[[iftags -bug]]\nShown for an explicitly untagged page.\n[[/iftags]]', true, [])
  assert.equal(explicitEmpty.html, '<p>Shown for an explicitly untagged page.</p>')
  assert.deepEqual(explicitEmpty.conformance, [])
  await assert.rejects(() => render('[[iftags +bug]]x[[/iftags]]', true, 'bug'), /invalid tags: expected an array of strings/)
  await assert.rejects(() => render('[[iftags +bug]]x[[/iftags]]', true, [123]), /invalid tags: expected an array of strings/)
})
