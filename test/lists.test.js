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

test('bulleted list official example creates bullets and an indented sub-list', async () => {
  const result = await render('* Bullet 1\n* Bullet 2\n * Bullet 2.1', true)
  assert.equal(result.html, '<ul><li>Bullet 1</li><li>Bullet 2</li><ul><li>Bullet 2.1</li></ul></ul>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].data.type, 'bullet')
  assert.ok(result.ast.elements[0].data.items.some(item => item.element === 'list'))
})

test('bulleted list continuation uses space-underscore at end of line', async () => {
  const result = await render('* Bullet 1 _\n another line\n* Bullet 2\n * Bullet 2.1')
  assert.equal(result.html, '<ul><li>Bullet 1<br> another line</li><li>Bullet 2</li><ul><li>Bullet 2.1</li></ul></ul>')
  assert.deepEqual(result.warnings, [])
})

test('numbered list official example creates ordered lists and nesting', async () => {
  const result = await render('# Item 1\n# Item 2\n # Item 2.1', true)
  assert.equal(result.html, '<ol><li>Item 1</li><li>Item 2</li><ol><li>Item 2.1</li></ol></ol>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].data.type, 'numbered')
})

test('numbered list continuation works like the bulleted form', async () => {
  const result = await render('# Item 1 _\n another line\n# Item 2\n # Item 2.1')
  assert.equal(result.html, '<ol><li>Item 1<br> another line</li><li>Item 2</li><ol><li>Item 2.1</li></ol></ol>')
  assert.deepEqual(result.warnings, [])
})

test('bulleted and numbered lists can be mixed and nested', async () => {
  const result = await render('* Bullet\n# Numbered\n * Nested bullet\n # Nested numbered')
  assert.equal(result.html, '<ul><li>Bullet</li></ul><ol><li>Numbered</li><ul><li>Nested bullet</li></ul><ol><li>Nested numbered</li></ol></ol>')
  assert.deepEqual(result.warnings, [])
})

test('native list markers need a following space', async () => {
  assert.equal((await render('*Item')).html, '<p>*Item</p>')
  assert.equal((await render('#Item')).html, '<p>#Item</p>')
})

test('advanced ul/ol/li blocks render nested lists with their attributes', async () => {
  const source = '[[ul]]\n [[li class="item1" data-toggle="data1"]]Item1[[/li]]\n [[li style="color: red;"]]Item 2\n  [[ol]]\n    [[li]]Item 2.1[[/li]]\n    [[li]]Item 2.2[[/li]]\n  [[/ol]]\n [[/li]]\n[[/ul]]'
  const result = await render(source, true)
  assert.equal(result.html, '<ul><li class="item1" data-toggle="data1">Item1</li><li style="color: red;">Item 2<br>  <ol><li>Item 2.1</li><li>Item 2.2</li></ol><br> </li></ul>')
  assert.deepEqual(result.warnings, [])
  assert.equal(result.ast.elements[0].data.type, 'bullet')
  const second = result.ast.elements[0].data.items[1]
  assert.equal(second.attributes.style, 'color: red;')
  assert.ok(second.elements.some(part => part.element === 'list' && part.data.type === 'numbered'))
})

test('underscore forms trim whitespace in nested advanced lists', async () => {
  const source = '[[ul_]]\n[[li_]]Item 2\n[[ol_]]\n[[li_]]Item 2.1[[/li_]]\n[[li_]]Item 2.2[[/li_]]\n[[/ol_]]\n[[/li_]]\n[[/ul_]]'
  const result = await render(source)
  assert.equal(result.html, '<ul><li>Item 2<ol><li>Item 2.1</li><li>Item 2.2</li></ol></li></ul>')
})

test('user-defined advanced-list ids are prefixed with u- exactly once', async () => {
  const source = '[[ul id="myAdvancedList"]]\n[[li]]x[[/li]]\n[[/ul]]\n\n[[ul id="u-myAdvancedList"]]\n[[li]]y[[/li]]\n[[/ul]]'
  const result = await render(source, true)
  assert.equal(result.html, '<ul id="u-myAdvancedList"><li>x</li></ul><ul id="u-myAdvancedList"><li>y</li></ul>')
  assert.equal(result.ast.elements[0].data.attributes.id, 'u-myAdvancedList')
  assert.equal(result.ast.elements[1].data.attributes.id, 'u-myAdvancedList')
})

test('advanced lists accept data and style arguments and remain clean', async () => {
  const result = await render('[[ol class="steps" data-step="1" style="color: blue;"]]\n[[li]]One[[/li]]\n[[/ol]]')
  assert.match(result.html, /<ol class="steps" data-step="1" style="color: blue;">/)
  assert.match(result.html, /<li>One<\/li>/)
  assert.deepEqual(result.conformance, [])
})
