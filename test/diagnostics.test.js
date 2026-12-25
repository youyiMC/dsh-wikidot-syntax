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
const render = (wikitext) => tool.execute({ wikitext, includeAst: false }, { signal })

test('warnings expose 1-based line and Unicode code-point column from byte spans', async () => {
  const unicode = await render('中文 [[user]] x')
  const user = unicode.warnings.find(warning => warning.rule === 'block-user')
  assert.ok(user)
  assert.deepEqual(user.span, [16, 17])
  assert.equal(user.line, 1)
  assert.equal(user.column, 13)

  const multiline = await render('first\n[[user]]\nthird')
  const secondLine = multiline.warnings.find(warning => warning.rule === 'block-user')
  assert.ok(secondLine)
  assert.equal(secondLine.line, 2)
  assert.equal(secondLine.column, 9)
  assert.ok(multiline.warnings.every(warning => Number.isInteger(warning.line) && Number.isInteger(warning.column)))

  const rendered = tool.output.render({ wikitext: 'first\n[[user]]\nthird' }, multiline)[0].text
  assert.match(rendered, /"line":2,"column":9/)
})

test('warnings carry failure-driven reanchor hints and matching reference chapters', async () => {
  const result = await render('[[user]]')
  const user = result.warnings.find(warning => warning.rule === 'block-user')
  assert.ok(user)
  assert.equal(user.reanchor.id, 'block-required-arguments')
  assert.match(user.reanchor.hint, /required target\/argument/)
  assert.equal(user.reanchor.referenceChapter, 'users')

  const fallback = result.warnings.find(warning => warning.rule === 'fallback')
  assert.ok(fallback)
  assert.equal(fallback.reanchor.id, 'literal-fallback')
  assert.equal('referenceChapter' in fallback.reanchor, false)

  const rendered = tool.output.render({ wikitext: '[[user]]' }, result)[0].text
  assert.match(rendered, /"reanchor":\{"id":"block-required-arguments"/)
})
