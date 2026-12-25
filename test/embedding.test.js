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

test('FIX-017: embedvideo parses into html contents; only renderer placeholder is flagged', async () => {
  const result = await render('[[embedvideo]]\n<embed style="width:400px;" src="http://video.google.com/player.swf?docId=1"></embed>\n[[/embedvideo]]', true)
  assert.equal(result.html, '<iframe src="https://example.com/" crossorigin></iframe>')
  assert.equal(result.ast.elements[0].element, 'html')
  assert.match(result.ast.elements[0].data.contents, /<embed style="width:400px;"/)
  assert.deepEqual(result.warnings, [])
  const finding = result.conformance.find(issue => issue.rule === 'iframe-placeholder')
  assert.ok(finding)
  assert.equal(finding.chapter, 'html-blocks')
  assert.equal(finding.occurrences, 1)
  assert.equal(result.conformance.some(issue => issue.chapter === 'embedding'), false)
})

test('FIX-017: embedaudio also parses and reports renderer placeholder occurrence', async () => {
  const result = await render('[[embedaudio]]\n<embed src="http://www.odeo.com/player.swf" width="300" height="52"></embed>\n[[/embedaudio]]', true)
  assert.equal(result.html, '<iframe src="https://example.com/" crossorigin></iframe>')
  assert.equal(result.ast.elements[0].element, 'html')
  assert.match(result.ast.elements[0].data.contents, /odeo\.com\/player\.swf/)
  assert.equal(result.conformance.find(issue => issue.rule === 'iframe-placeholder').occurrences, 1)
  assert.deepEqual(result.warnings, [])
})

test('both media tags in one document produce two placeholder findings', async () => {
  const result = await render('[[embedvideo]]\n<embed src="a">\n[[/embedvideo]]\n\n[[embedaudio]]\n<embed src="b">\n[[/embedaudio]]')
  assert.deepEqual(result.html, '<iframe src="https://example.com/" crossorigin></iframe><iframe src="https://example.com/" crossorigin></iframe>')
  assert.equal(result.conformance.find(issue => issue.rule === 'iframe-placeholder').occurrences, 2)
  assert.equal(result.conformance.some(issue => issue.rule === 'embeds-not-supported'), false)
})

test('embedvideo/audio blocks tolerate inline use and empty bodies through the same html path', async () => {
  const inline = await render('before [[embedvideo]]<b>x</b>[[/embedvideo]] after')
  assert.match(inline.html, /^<p>before <\/p><iframe /)
  assert.match(inline.html, /<\/iframe><p> after<\/p>$/)
  assert.equal(inline.warnings.some(warning => warning.rule === 'block-embed'), false)
  const empty = await render('[[embedvideo]]\n[[/embedvideo]]')
  assert.equal(empty.html, '<iframe src="https://example.com/" crossorigin></iframe>')
})

test('media tags inside a code block remain literal code and create no html finding', async () => {
  const result = await render('[[code]]\n[[embedvideo]]\n[[/code]]')
  assert.ok(result.html.includes('[[embedvideo]]'))
  assert.equal(result.conformance.some(issue => issue.chapter === 'embedding' || issue.chapter === 'html-blocks'), false)
})
