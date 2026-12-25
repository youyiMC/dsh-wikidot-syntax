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

test('official short collapsible example renders custom show/hide labels and content', async () => {
  const source = '[[collapsible show="+ Show whatever" hide="- Hide whatever"]]\nWhatever text to show/hide.\n[[/collapsible]]'
  const result = await render(source, true)
  assert.match(result.html, /<details class="wj-collapsible" data-show-top>/)
  assert.match(result.html, />\+ Show whatever</)
  assert.match(result.html, />- Hide whatever</)
  assert.match(result.html, /Whatever text to show\/hide\./)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const collapsible = result.ast.elements[0]
  assert.equal(collapsible.element, 'collapsible')
})

test('default collapsible has ftml labels; docs label caveat is recorded', async () => {
  const result = await render('[[collapsible]]\nHidden text\n[[/collapsible]]')
  assert.match(result.html, />\+ open block</)
  assert.match(result.html, />- hide block</)
  assert.match(result.html, /Hidden text/)
})

test('hideLocation both shows a second hide control; top is default', async () => {
  const both = await render('[[collapsible hideLocation="both"]]\nContent\n[[/collapsible]]')
  assert.match(both.html, /data-show-top data-show-bottom/)
  assert.match(both.html, /wj-collapsible-button-bottom/)
  const top = await render('[[collapsible]]\nContent\n[[/collapsible]]')
  assert.doesNotMatch(top.html, /data-show-bottom/)
})

test('folded="no" renders an open details element by default', async () => {
  const result = await render('[[collapsible folded="no"]]\nShown by default\n[[/collapsible]]')
  assert.match(result.html, /<details class="wj-collapsible" open data-show-top>/)
  assert.match(result.html, /Shown by default/)
})

test('collapsible blocks can be nested and contain ordinary formatting', async () => {
  const result = await render('[[collapsible show="+ outer"]]\nouter **bold**\n[[collapsible show="+ inner"]]\ninner\n[[/collapsible]]\n[[/collapsible]]')
  assert.equal((result.html.match(/<details/g) ?? []).length, 2)
  assert.match(result.html, /<strong>bold<\/strong>/)
  assert.match(result.html, /\+ inner/)
})

test('ftml accepts an inline collapsible block even though the docs require own-line tags', async () => {
  const result = await render('before [[collapsible]]x[[/collapsible]] after')
  assert.match(result.html, /^<p>before <\/p><details/)
  assert.match(result.html, /<p> after<\/p>$/)
})
