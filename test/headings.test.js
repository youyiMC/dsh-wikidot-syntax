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

const official = ['+ Level 1 Heading', '++ Level 2 Heading', '+++ Level 3 Heading', '++++ Level 4 Heading', '+++++ Level 5 Heading', '++++++ Level 6 Heading']

test('official six-line heading example renders h1 through h6', async () => {
  const result = await render(official.join('\n'), true)
  const expected = official.map((line, index) => `<h${index + 1} id="toc${index}">${line.slice(index + 2)}</h${index + 1}>`).join('')
  assert.equal(result.html, expected)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements.length, 6)
  for (let index = 0; index < 6; index++) {
    const header = result.ast.elements[index].data.type.header
    assert.equal(header.level, index + 1)
    assert.equal(header['has-toc'], true)
  }
})

test('headings feed the syntax tree table-of-contents with matching toc links', async () => {
  const result = await render('+ First\n++ Second\n+ Third', true)
  assert.equal(result.html, '<h1 id="toc0">First</h1><h2 id="toc1">Second</h2><h1 id="toc2">Third</h1>')
  const toc = result.ast['table-of-contents']
  assert.ok(toc.length > 0)
  const serialized = JSON.stringify(toc)
  assert.match(serialized, /#toc0/)
  assert.match(serialized, /#toc1/)
  assert.match(serialized, /#toc2/)
})

test('heading text supports inline formatting', async () => {
  const result = await render('++ **Bold** //italic// heading', true)
  assert.equal(result.html, '<h2 id="toc0"><strong>Bold</strong> <em>italic</em> heading</h2>')
  assert.deepEqual(result.warnings, [])
})

test('plus runs without a following space are not headings', async () => {
  for (const input of ['+Heading', '++Heading', '+++Heading']) {
    const result = await render(input)
    assert.equal(result.html, `<p>${input}</p>`)
    assert.equal(result.ast?.elements?.[0]?.data.type, undefined)
  }
})

test('only line-leading plus runs of one through six are headings', async () => {
  for (const input of [' + Not heading', 'Before + not heading', '+++++++ Seven', '++++++++ Eight', '+']) {
    const result = await render(input)
    assert.ok(result.html.startsWith('<p>'), input)
  }
})

test('heading levels may jump or appear out of order', async () => {
  const result = await render('+ First\n\n++++++ Sixth\n++ Second')
  assert.equal(result.html, '<h1 id="toc0">First</h1><h6 id="toc1">Sixth</h6><h2 id="toc2">Second</h2>')
  assert.deepEqual(result.conformance, [])
})

test('headings inside comments or raw literal text are not parsed', async () => {
  const comment = await render('[!--\n+ Not a heading\n--]')
  assert.equal(comment.html, '')
  const raw = await render('@@+ Not a heading@@')
  assert.equal(raw.html, '<p><span style="white-space: pre-wrap;">+ Not a heading</span></p>')
})
