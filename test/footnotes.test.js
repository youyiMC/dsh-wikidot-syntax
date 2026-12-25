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
const render = (wikitext, includeAst = true) => tool.execute({ wikitext, includeAst }, { signal })

const official = `Some text[[footnote]]And a small footnote.[[/footnote]]. Here we go
with another footnote[[footnote]]Content of another footnote.[[/footnote]].

[[footnoteblock]]`

test('official footnote example renders numbered markers and an ordered list', async () => {
  const result = await render(official)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.match(result.html, /<wj-footnote-ref-marker[^>]*data-id="1">1<\/wj-footnote-ref-marker>/)
  assert.match(result.html, /<wj-footnote-ref-marker[^>]*data-id="2">2<\/wj-footnote-ref-marker>/)
  assert.match(result.html, /<div class="wj-title">Footnotes<\/div>/)
  assert.match(result.html, /<li class="wj-footnote-list-item" data-id="1">.*And a small footnote\./s)
  assert.match(result.html, /<li class="wj-footnote-list-item" data-id="2">.*Content of another footnote\./s)
  assert.equal(result.ast.elements.some(node => node.element === 'footnote-block'), true)
})

test('custom footnoteblock title and empty title are rendered', async () => {
  const custom = await render('Text[[footnote]]Note one.[[/footnote]]\n\n[[footnoteblock title="Custom title"]]')
  assert.match(custom.html, /<div class="wj-title">Custom title<\/div>/)
  const empty = await render('Text[[footnote]]Note one.[[/footnote]]\n\n[[footnoteblock title=""]]')
  assert.match(empty.html, /<div class="wj-title"><\/div>/)
  assert.equal(empty.ast.elements.find(node => node.element === 'footnote-block').data.title, '')
})

test('without an explicit footnoteblock ftml appends the list automatically', async () => {
  const result = await render('Text[[footnote]]Note one.[[/footnote]]')
  assert.match(result.html, /<div class="wj-footnote-list"><div class="wj-title">Footnotes<\/div>/)
  assert.match(result.html, /wj-footnote-ref-marker/)
})

test('footnote bodies support ordinary Wikitext formatting and links', async () => {
  const result = await render('Text[[footnote]]**Bold** and [[[link]]][[/footnote]]\n\n[[footnoteblock]]')
  assert.match(result.html, /<span class="wj-footnote-ref-contents"><strong>Bold<\/strong> and <a class="active" href="\/link">link<\/a><\/span>/)
  assert.match(result.html, /<span class="wj-footnote-list-item-contents"><strong>Bold<\/strong> and <a class="active" href="\/link">link<\/a><\/span>/)
})
