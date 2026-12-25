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

test('four alignment block forms render text-align divs', async () => {
  const result = await render('[[<]]\nleft\n[[/<]]\n[[>]]\nright\n[[/>]]\n[[=]]\ncenter\n[[/=]]\n[[==]]\njustify\n[[/==]]')
  assert.equal(result.html, '<div style="text-align: left;"><p>left</p></div><div style="text-align: right;"><p>right</p></div><div style="text-align: center;"><p>center</p></div><div style="text-align: justify;"><p>justify</p></div>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('single-line = prefix centers a line', async () => {
  const result = await render('= Centered line')
  assert.equal(result.html, '<div style="text-align: center;">Centered line</div>')
})

test('div blocks support custom class/style/data and span attributes', async () => {
  const result = await render('[[div class="x" style="float:left; width: 45%; padding: 0 2%" data-x="1"]]\nleft column\n[[/div]]\n[[span class="s" style="color:red" data-a="1"]]hello[[/span]]')
  assert.match(result.html, /<div class="x" data-x="1" style="float:left; width: 45%; padding: 0 2%"><p>left column<\/p><\/div>/)
  assert.match(result.html, /<span class="s" data-a="1" style="color:red">hello<\/span>/)
})

test('div blocks nest and IDs receive a single u- prefix', async () => {
  const result = await render('[[div class="outer"]]\nouter\n[[div id="myCarousel" class="carousel slide"]]\ninner\n[[/div]]\n[[/div]]\n[[div id="u-myCarousel"]]\ny\n[[/div]]')
  assert.match(result.html, /<div class="outer"><p>outer<\/p><div class="carousel slide" id="u-myCarousel"><p>inner<\/p><\/div><\/div>/)
  assert.match(result.html, /<div id="u-myCarousel"><p>y<\/p><\/div>/)
})

test('underscore div form trims surrounding whitespace', async () => {
  const result = await render('Before\n[[div_ class="x"]]\nA\n[[/div_]]\nAfter')
  assert.equal(result.html, '<p>Before</p><div class="x">A</div><p>After</p>')
})

test('four tildes clear floats with an empty clearing div', async () => {
  const result = await render('left\n~~~~\nright')
  assert.match(result.html, /<div style="clear:both; height: 0px; font-size: 1px"><\/div>/)
})

test('ftml filters event handlers but tolerates extra title attributes beyond docs', async () => {
  const result = await render('[[div onclick="alert(1)" title="x"]]\nhi\n[[/div]]')
  assert.match(result.html, /<div title="x"><p>hi<\/p><\/div>/)
  assert.equal(result.html.includes('onclick'), false)
})
