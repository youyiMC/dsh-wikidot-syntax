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

test('[[toc]] renders a linked list for the page headings', async () => {
  const result = await render('[[toc]]\n\n+ First\n++ Second\n+ Third')
  assert.match(result.html, /<div id="wj-toc">/)
  assert.match(result.html, /<div class="title">Table of Contents<\/div>/)
  assert.match(result.html, /<a href="#toc0">First<\/a>/)
  assert.match(result.html, /<a href="#toc1">Second<\/a>/)
  assert.match(result.html, /<a href="#toc2">Third<\/a>/)
  assert.match(result.html, /<h1 id="toc0">First<\/h1>/)
  assert.match(result.html, /<h2 id="toc1">Second<\/h2>/)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('nested headings create nested TOC lists in the AST', async () => {
  const result = await render('[[toc]]\n\n+ First\n++ Second\n+ Third', true)
  const toc = result.ast['table-of-contents']
  assert.ok(toc.length > 0)
  assert.match(JSON.stringify(toc), /#toc0/)
  assert.match(JSON.stringify(toc), /#toc1/)
  assert.match(result.html, /<ul><li><a href="#toc0">First<\/a><\/li><ul>/)
})

test('float variants add the documented left/right TOC classes', async () => {
  const right = await render('[[f>toc]]\n\n+ Heading')
  const left = await render('[[f<toc]]\n\n+ Heading')
  assert.match(right.html, /<div id="wj-toc" class="wj-float-right">/)
  assert.match(left.html, /<div id="wj-toc" class="wj-float-left">/)
  assert.match(right.html, /href="#toc0">Heading/)
  assert.match(left.html, /href="#toc0">Heading/)
})

test('asterisk after heading pluses hides the heading from the TOC', async () => {
  const source = '[[toc]]\n\n+* Hidden\n++* Also hidden\n+ Visible'
  const result = await render(source, true)
  assert.match(result.html, /<h1>Hidden<\/h1>/)
  assert.match(result.html, /<h2>Also hidden<\/h2>/)
  assert.match(result.html, /<h1 id="toc0">Visible<\/h1>/)
  assert.doesNotMatch(result.html, /href="#toc1"/)
  assert.equal(result.ast.elements[1].data.type.header['has-toc'], false)
  assert.equal(result.ast.elements[2].data.type.header['has-toc'], false)
  assert.equal(result.ast.elements[3].data.type.header['has-toc'], true)
  assert.equal(JSON.stringify(result.ast['table-of-contents']).includes('Hidden'), false)
})

test('the asterisk form requires a space after the star', async () => {
  const result = await render('+*Hidden\n+ Visible')
  assert.equal(result.html, '<p>+*Hidden</p><h1 id="toc0">Visible</h1>')
})

test('a TOC with no headings renders an empty list', async () => {
  const result = await render('[[toc]]', true)
  assert.match(result.html, /<div id="wj-toc">/)
  assert.match(result.html, /<div id="wj-toc-list"><\/div>/)
  assert.equal(result.ast['table-of-contents'], undefined)
})

test('ftml accepts toc inline or with trailing text, though docs ask for its own line', async () => {
  const inline = await render('before [[toc]] after\n\n+ First')
  assert.match(inline.html, /<p>before <\/p><div id="wj-toc">/)
  assert.match(inline.html, /<p>after<\/p>/)
  const trailing = await render('[[toc]] trailing\n\n+ First')
  assert.match(trailing.html, /<div id="wj-toc">/)
  assert.match(trailing.html, /<p>trailing<\/p>/)
})
