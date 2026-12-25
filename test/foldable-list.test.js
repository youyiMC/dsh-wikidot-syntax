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

const official = `[[div class="foldable-list-container"]]
* Links
 * Wikidot
  * [*http://www.wikidot.com/doc Documentation]
  * [*http://www.wikidot.com/doc:wiki-syntax wiki-syntax]
  * [*http://community.wikidot.com/howto:howto-list How-To's]
 * Search Engines
  * [*http://www.google.com Google]
  * [*http://www.yahoo.com Yahoo]
* Main Category 1
 * [# Main 1 - Sub 1]
 * [# Main 1 - Sub 2]
* Main Category 2
 * [# Main 2 - Sub 1]
 * [# Main 2 - Sub 2]
 * [# Main 2 - Sub 3]
* Main Category 3
 * [# Main 3 - Sub 1]
[[/div]]`

test('official Foldable List example preserves container and three levels of lists', async () => {
  const result = await render(official, true)
  assert.match(result.html, /^<div class="foldable-list-container"><ul>/)
  assert.equal((result.html.match(/<ul>/g) ?? []).length, 7)
  assert.match(result.html, /<li>Links<\/li>/)
  assert.match(result.html, /<li>Wikidot<\/li>/)
  assert.match(result.html, /<li><a href="http:\/\/www\.wikidot\.com\/doc" target="_blank">Documentation<\/a><\/li>/)
  assert.match(result.html, /<a href="javascript:;">Main 1 - Sub 1<\/a>/)
  assert.match(result.html, /<li><a href="javascript:;">Main 3 - Sub 1<\/a><\/li>/)
  assert.match(result.html, /<\/ul><\/div>$/)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].data.type, 'div')
  assert.equal(result.ast.elements[0].data.attributes.class, 'foldable-list-container')
})

test('external and internal placeholder links in the example render their documented target forms', async () => {
  const result = await render('[[div class="foldable-list-container"]]\n* [*http://example.com Example]\n* [# Local Anchor]\n[[/div]]')
  assert.match(result.html, /<a href="http:\/\/example\.com" target="_blank">Example<\/a>/)
  assert.match(result.html, /<a href="javascript:;">Local Anchor<\/a>/)
})
