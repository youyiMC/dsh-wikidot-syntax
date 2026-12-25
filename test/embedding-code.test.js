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

test('FIX-030: official raw embed parses into html contents; only the default renderer placeholder is flagged', async () => {
  const result = await render('[[embed]]\n<script type="text/javascript" src="http://del.icio.us/feeds/js/tags/x"></script>\n[[/embed]]')
  assert.equal(result.html, '<iframe src="https://example.com/" crossorigin></iframe>')
  assert.equal(result.ast.elements[0].element, 'html')
  assert.match(result.ast.elements[0].data.contents, /<script type="text\/javascript"/)
  assert.deepEqual(result.warnings, [])
  const finding = result.conformance.find(issue => issue.rule === 'iframe-placeholder')
  assert.ok(finding)
  assert.equal(finding.chapter, 'html-blocks')
  assert.equal(result.conformance.some(issue => issue.rule === 'raw-embed-not-supported'), false)

  const sandbox = await tool.execute({
    wikitext: '[[embed]]\n<script type="text/javascript" src="http://del.icio.us/feeds/js/tags/x"></script>\n[[/embed]]',
    includeAst: true,
    htmlBlocks: 'sandbox',
  }, { signal })
  assert.match(sandbox.html, /^<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="/)
  assert.ok(sandbox.html.includes('&lt;script type=&quot;text/javascript&quot;'))
  assert.equal(sandbox.html.includes('src="https://example.com/"'), false)
  assert.ok(sandbox.conformance.some(issue => issue.rule === 'sandboxed-preview'))
  assert.deepEqual(sandbox.warnings, [])
})

test('official iframe syntax renders src and allowed attributes', async () => {
  const result = await render('[[iframe http://example.com frameborder="0" align="left" height="300px" width="100%" scrolling="no" class="x" style="border:0;"]]')
  assert.match(result.html, /^<iframe src="http:\/\/example\.com"/)
  assert.match(result.html, /align="left"/)
  assert.match(result.html, /class="x"/)
  assert.match(result.html, /frameborder="0"/)
  assert.match(result.html, /height="300px"/)
  assert.match(result.html, /style="border:0;"/)
  assert.match(result.html, /width="100%"/)
  assert.equal(result.ast.elements[0].element, 'iframe')
  assert.equal(result.ast.elements[0].data.url, 'http://example.com')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-016: invalid iframe align, frameborder, and extra attributes are rejected by the parser', async () => {
  const result = await render('[[iframe http://example.com frameborder="2" align="center" title="x"]]')
  assert.match(result.html, /\[\[iframe/)
  assert.equal(result.html.includes('<iframe'), false)
  assert.ok(result.warnings.length > 0)
  assert.equal(result.conformance.some(issue => issue.rule === 'invalid-iframe-attribute'), false)
})

test('iframe event handlers are rejected; missing URL and unquoted args fall back', async () => {
  const rejected = await render('[[iframe http://example.com onclick="alert(1)"]]')
  assert.match(rejected.html, /\[\[iframe/)
  assert.equal(rejected.html.includes('<iframe'), false)
  assert.ok(rejected.warnings.length > 0)
  const missing = await render('[[iframe]]')
  assert.match(missing.html, /\[\[iframe\]\]/)
  assert.ok(missing.warnings.length > 0)
  const unquoted = await render('[[iframe http://example.com width=400 height=300]]')
  assert.match(unquoted.html, /\[\[iframe/)
  assert.ok(unquoted.warnings.length > 0)
})

test('ftml provides an undocumented youtube/vimeo embed form different from official raw embed', async () => {
  const youtube = await render('[[embed youtube video="dQw4w9WgXcQ"]]')
  assert.match(youtube.html, /<div class="wj-embed"><iframe src="https:\/\/www\.youtube\.com\/embed\/dQw4w9WgXcQ"/)
  assert.deepEqual(youtube.conformance, [])
  const vimeo = await render('[[embed vimeo video="76979871"]]')
  assert.match(vimeo.html, /src="https:\/\/player\.vimeo\.com\/video\/76979871"/)
})

test('safe id extension and numeric/percent dimensions remain accepted', async () => {
  const withId = await render('[[iframe http://example.com id="frame" width="400" height="75.5%"]]')
  assert.match(withId.html, /<iframe /)
  assert.match(withId.html, /id="u-frame"/)
  assert.match(withId.html, /width="400"/)
  assert.match(withId.html, /height="75\.5%"/)
  assert.deepEqual(withId.conformance, [])
})
