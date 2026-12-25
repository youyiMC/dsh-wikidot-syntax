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

test('basic include tag stays literal and reports both parser warnings and conformance', async () => {
  const result = await render('[[include pagename]]')
  assert.match(result.html, /\[\[include pagename\]\]/)
  assert.ok(result.warnings.some(warning => warning.rule === 'block-include'))
  const finding = result.conformance.find(issue => issue.rule === 'not-resolved')
  assert.ok(finding)
  assert.equal(finding.chapter, 'include')
  assert.equal(finding.occurrences, 1)
})

test('site-qualified and parameterized include forms stay literal', async () => {
  const site = await render('[[include :www:pagename]]')
  assert.match(site.html, /\[\[include :www:pagename\]\]/)
  const params = await render('[[include pagename\n|var1=value1\n|number_books=43\n|title=Best Wiki Ever\n]]')
  assert.match(params.html, /\[\[include pagename/)
  assert.match(params.html, /\|var1=value1/)
  assert.ok(params.warnings.some(warning => warning.rule === 'block-include'))
})

test('include tags inside surrounding text still count as one unresolved include', async () => {
  const result = await render('Before\n[[include pagename]]\nAfter')
  assert.equal(result.conformance.find(issue => issue.rule === 'not-resolved').occurrences, 1)
  assert.match(result.html, /Before/)
  assert.match(result.html, /After/)
})

test('include inside a code block stays literal with no include finding', async () => {
  const result = await render('[[code]]\n[[include pagename]]\n[[/code]]')
  assert.match(result.html, /\[\[include pagename\]\]/)
  assert.equal(result.conformance.some(issue => issue.chapter === 'include'), false)
})

test('variable placeholders are not substituted when no include is resolved', async () => {
  const result = await render('{$var1} {$title}')
  assert.match(result.html, /\{\$var1\}|var1/)
  assert.match(result.html, /\{\$title\}|title/)
  assert.equal(result.conformance.some(issue => issue.chapter === 'include'), false)
})

test('FIX-024: includes map expands page content, parameters, variables, and site-qualified keys', async () => {
  const basic = await tool.execute({
    wikitext: '[[include pagename]]',
    includes: { pagename: 'Included **bold** text.' },
  }, { signal })
  assert.equal(basic.html, '<p>Included <strong>bold</strong> text.</p>')
  assert.deepEqual(basic.warnings, [])
  assert.deepEqual(basic.conformance, [])

  const params = await tool.execute({
    wikitext: '[[include pagename\n|var1=value1\n|num=43\n]]',
    includes: { pagename: 'Value: {$var1} / {$num}' },
  }, { signal })
  assert.match(params.html, /Value: value1/)
  assert.match(params.html, /\/ 43/)
  assert.deepEqual(params.warnings, [])
  assert.deepEqual(params.conformance, [])

  const site = await tool.execute({
    wikitext: '[[include :www:pagename]]',
    includes: { 'www:pagename': 'Site included.' },
  }, { signal })
  assert.equal(site.html, '<p>Site included.</p>')
  assert.deepEqual(site.warnings, [])

  const missing = await tool.execute({
    wikitext: '[[include missing-page]]',
    includes: { other: 'x' },
  }, { signal })
  assert.match(missing.html, /\[\[include missing-page\]\]/)
  assert.ok(missing.warnings.some(warning => warning.rule === 'block-include'))
  assert.deepEqual(missing.conformance, [])

  await assert.rejects(tool.execute({ wikitext: 'x', includes: [] }, { signal }), /invalid includes/)
  await assert.rejects(tool.execute({ wikitext: 'x', includes: { a: 1 } }, { signal }), /invalid includes/)
})
