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

test('date with explicit format renders odate markup and a deterministic date', async () => {
  const result = await render('[[date 1216153821 format="%d. %m. %Y|agohover"]]')
  assert.match(result.html, /class="odate time_1216153821 format_[^"]+"/)
  assert.match(result.html, />15\. 07\. 2008<\/span>/)
  assert.match(result.html, /cursor: help/)
  const dateNode = result.ast.elements[0].data.elements[0]
  assert.equal(dateNode.element, 'date')
  const date = dateNode.data
  assert.equal(date.format, '%d. %m. %Y')
  assert.equal(date.hover, true)
  assert.deepEqual(result.conformance, [])
})

test('FIX-014: default date matches the official DateTime example without a format class', async () => {
  const result = await render('[[date 1216153821]]')
  assert.match(result.html, /<span class="odate time_1216153821"/)
  assert.match(result.html, />15 Jul 2008 20:30<\/span>/)
  assert.equal(result.html.includes('format_'), false)
  const date = result.ast.elements[0].data.elements[0].data
  assert.equal(date.format, null)
  assert.equal(date.hover, false)
  assert.deepEqual(result.conformance, [])
  const second = await render('[[date 681746400]]')
  assert.match(second.html, />09 Aug 1991 14:00<\/span>/)
})

test('a date block works inside a heading and with a relative %O format', async () => {
  const heading = await render('+++ Minutes from [[date 1234567890 format="%e %B|agohover"]]')
  assert.match(heading.html, /<h3 id="toc0">Minutes from <span class="odate/)
  assert.match(heading.html, />13 February<\/span>/)
  const relative = await render('[[date 681746400 format="James is %O young"]]')
  assert.match(relative.html, /James is [^<]*days ago young/)
  assert.deepEqual(relative.conformance, [])
})

test('malformed or missing timestamps stay literal with parser warnings', async () => {
  for (const input of ['[[date abc]]', '[[date]]']) {
    const result = await render(input)
    assert.match(result.html, /\[\[date/)
    assert.ok(result.warnings.length > 0)
  }
})
