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
const encodedPage = 'https%3A%2F%2Fwikidot.wikidot.com%2Fwikidot-syntax-check'
const encodedTitle = 'Wikidot%20syntax%20check'

test('FIX-020: default [[social]] renders the 13 available service icons with encoded share links', async () => {
  const result = await render('[[social]]')
  assert.ok(result.html.startsWith('<p><span class="social">'))
  assert.equal((result.html.match(/<img /g) || []).length, 13)
  assert.ok(result.html.includes('https://www.wikidot.com/common--images/social/digg.png'))
  assert.ok(result.html.includes('https://www.wikidot.com/common--images/social/facebook.gif'))
  assert.ok(result.html.includes(`url=${encodedPage}&amp;title=${encodedTitle}`))
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-020: selected service list renders only those icons and services', async () => {
  const result = await render('[[social digg,furl,del.icio.us,facebook]]')
  assert.equal((result.html.match(/<img /g) || []).length, 4)
  for (const icon of ['digg.png', 'furl.png', 'delicious.png', 'facebook.gif']) {
    assert.ok(result.html.includes(`/social/${icon}`), icon)
  }
  assert.ok(result.html.includes(`href="http://digg.com/submit?phase=2&amp;url=${encodedPage}&amp;title=${encodedTitle}"`))
  assert.ok(result.html.includes(`href="http://www.facebook.com/share.php?u=${encodedPage}"`))
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-020: inline, spaced, unknown-service, and multiple social blocks render supported services', async () => {
  const inline = await render('before [[social digg]] after')
  assert.match(inline.html, /before <span class="social">/)
  assert.match(inline.html, /<\/a><\/span> after/)
  assert.deepEqual(inline.warnings, [])

  const spaced = await render('[[social digg, furl, facebook]]')
  assert.equal((spaced.html.match(/<img /g) || []).length, 3)
  assert.deepEqual(spaced.warnings, [])

  const unknown = await render('[[social madeup,digg]]')
  assert.equal((unknown.html.match(/<img /g) || []).length, 1)
  assert.ok(unknown.html.includes('/social/digg.png'))
  assert.ok(unknown.warnings.some(warning => warning.rule === 'block-social' && warning.kind === 'block-malformed-arguments'))
  assert.deepEqual(unknown.conformance, [])

  const multiple = await render('[[social]]\n\n[[social digg]]')
  assert.equal((multiple.html.match(/<img /g) || []).length, 14)
  assert.deepEqual(multiple.warnings, [])
  assert.deepEqual(multiple.conformance, [])
})

test('FIX-020: social inside code stays literal and is not rendered', async () => {
  const result = await render('[[code]]\n[[social]]\n[[/code]]')
  assert.ok(result.html.includes('[[social]]'))
  assert.equal(result.html.includes('<span class="social">'), false)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})
