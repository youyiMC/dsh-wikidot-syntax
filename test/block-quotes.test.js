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

const official = [
  'This is normal text here.',
  '',
  '> Indent me! The quick brown fox jumps over the lazy dog. \\',
  'Now this the time for all good men to come to the aid of \\',
  'their country. Notice how we can continue the block-quote \\',
  'in the same "paragraph" by using a backslash at the end of \\',
  'the line.',
  '>',
  '> Another block, leading to...',
  '>> Second level of indenting. This second is indented even \\',
  'more than the previous one.',
  '',
  'Back to normal text.',
].join('\n')

test('official block-quote example renders nested blocks and backslash joins', async () => {
  const result = await render(official, true)
  assert.equal(result.html,
    '<p>This is normal text here.</p><blockquote><p>Indent me! The quick brown fox jumps over the lazy dog. Now this the time for all good men to come to the aid of their country. Notice how we can continue the block-quote in the same &quot;paragraph&quot; by using a backslash at the end of the line.</p><p>Another block, leading to…</p><blockquote><p>Second level of indenting. This second is indented even more than the previous one.</p></blockquote></blockquote><p>Back to normal text.</p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const topTypes = result.ast.elements.map(element => element.element === 'container' ? element.data.type : element.element)
  assert.deepEqual(topTypes, ['paragraph', 'blockquote', 'paragraph'])
})

test('a single quoted line renders a blockquote with a paragraph', async () => {
  const result = await render('> Hello')
  assert.equal(result.html, '<blockquote><p>Hello</p></blockquote>')
})

test('consecutive quote lines become a line break; a bare > starts a new paragraph', async () => {
  const result = await render('> one\n> two\n>\n> three')
  assert.equal(result.html, '<blockquote><p>one<br>two</p><p>three</p></blockquote>')
})

test('nested quote levels render nested blockquotes', async () => {
  const result = await render('> one\n>> two\n> three')
  assert.equal(result.html, '<blockquote><p>one</p><blockquote><p>two</p></blockquote><p>three</p></blockquote>')
})

test('backslash at end of quoted line joins into the same paragraph', async () => {
  const result = await render('> first \\\nsecond')
  assert.equal(result.html, '<blockquote><p>first second</p></blockquote>')
})

test('a blockquote ends at a blank line and text after it is normal', async () => {
  const result = await render('Before\n> quote\nAfter')
  assert.equal(result.html, '<p>Before</p><blockquote><p>quote</p></blockquote><p>After</p>')
})

test('leading spaces do not start a blockquote; ftml also accepts missing post-marker space leniently', async () => {
  const indented = await render(' > quote')
  assert.equal(indented.html, '<p> &gt; quote</p>')
  const noSpace = await render('>Hello')
  assert.equal(noSpace.html, '<blockquote><p>Hello</p></blockquote>')
})
