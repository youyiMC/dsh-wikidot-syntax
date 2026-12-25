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

const official = `The first pulsar was observed by J. Bell and A. Hewish ((bibcite bell)). Another reference [see ((bibcite guy))].

[[bibliography]]
: bell : Bell, J.; Hewish, A.; Pilkington, J. D. H.; Scott, P. F.; and Collins, R. A. //Observation of a Rapidly Pulsating Radio Source.// Nature 217, 709, 1968.
: guy : Guy, R. K. //Modular Difference Sets and Error Correcting Codes.// §C10 in Unsolved Problems in Number Theory, 2nd ed. New York: Springer-Verlag, pp. 118-121, 1994.
[[/bibliography]]`

test('official bibliography example renders numbered citations and formatted entries', async () => {
  const result = await render(official)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.match(result.html, /<wj-bibliography-ref-marker[^>]*data-id="1">1<\/wj-bibliography-ref-marker>/)
  assert.match(result.html, /<wj-bibliography-ref-marker[^>]*data-id="2">2<\/wj-bibliography-ref-marker>/)
  assert.match(result.html, /<div class="wj-bibliography-title title">Bibliography<\/div>/)
  assert.equal((result.html.match(/class="wj-bibliography-item bibitem"/g) ?? []).length, 2)
  assert.match(result.html, /<em>Observation of a Rapidly Pulsating Radio Source\.<\/em>/)
  assert.equal(result.ast.elements.some(node => node.element === 'bibliography-block'), true)
})

test('custom and empty bibliography titles render', async () => {
  const custom = await render('Text ((bibcite a)).\n\n[[bibliography title="Custom title"]]\n: a : Reference A\n[[/bibliography]]')
  assert.match(custom.html, /<div class="wj-bibliography-title title">Custom title<\/div>/)
  const empty = await render('Text ((bibcite a)).\n\n[[bibliography title=""]]\n: a : Reference A\n[[/bibliography]]')
  assert.match(empty.html, /<div class="wj-bibliography-title title"><\/div>/)
})

test('an unknown bibliography label renders an inline error without parser warnings', async () => {
  const result = await render('Text ((bibcite nope)).\n\n[[bibliography]]\n: a : Reference A\n[[/bibliography]]')
  assert.match(result.html, /<span class="wj-error-inline">Bibliography item not found<\/span>/)
  assert.deepEqual(result.warnings, [])
})

test('the same bibliography entry can be cited multiple times with the same number', async () => {
  const result = await render('((bibcite a))\n\n[[bibliography]]\n: a : A\n[[/bibliography]]\n\n((bibcite a))')
  assert.equal((result.html.match(/data-id="1"/g) ?? []).length, 2)
})
