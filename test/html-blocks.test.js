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

const official = `[[html]]
<h1>Custom HTML</h1>
<p>Something else</p>
<img src="anything.png" alt="hello ;-)"/>
[[/html]]`

test('official HTML block keeps raw contents in the AST and renders ftml placeholder iframe', async () => {
  const result = await render(official)
  assert.equal(result.html, '<iframe src="https://example.com/" crossorigin></iframe>')
  assert.deepEqual(result.warnings, [])
  assert.equal(result.ast.elements[0].element, 'html')
  assert.equal(result.ast.elements[0].data.contents, '<h1>Custom HTML</h1>\n<p>Something else</p>\n<img src="anything.png" alt="hello ;-)"/>')
  const finding = result.conformance.find(issue => issue.rule === 'iframe-placeholder')
  assert.ok(finding)
  assert.equal(finding.chapter, 'html-blocks')
  assert.equal(finding.occurrences, 1)

  const sandbox = await tool.execute({ wikitext: official, includeAst: true, htmlBlocks: 'sandbox' }, { signal })
  assert.match(sandbox.html, /^<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="/)
  assert.ok(sandbox.html.includes('&lt;h1&gt;Custom HTML&lt;/h1&gt;'))
  assert.ok(sandbox.html.includes('&lt;img src=&quot;anything.png&quot;'))
  assert.equal(sandbox.html.includes('src="https://example.com/"'), false)
  const preview = sandbox.conformance.find(issue => issue.rule === 'sandboxed-preview')
  assert.ok(preview)
  assert.equal(preview.chapter, 'html-blocks')
  assert.equal(preview.occurrences, 1)
  assert.equal(sandbox.conformance.some(issue => issue.rule === 'iframe-placeholder'), false)
  assert.deepEqual(sandbox.warnings, [])
  await assert.rejects(tool.execute({ wikitext: 'x', htmlBlocks: 'raw' }, { signal }), /invalid htmlBlocks/)
})

test('wiki syntax inside an HTML block is not processed', async () => {
  const result = await render('[[html]]\n**not bold** [[[link]]] + heading\n[[/html]]')
  assert.equal(result.ast.elements[0].data.contents, '**not bold** [[[link]]] + heading')
})

test('raw HTML styled with a wrapper div is retained in AST', async () => {
  const source = '[[html]]\n<div style="background-color: black; color: lightgreen">\n<p>This is a test.</p>\n</div>\n[[/html]]'
  const result = await render(source)
  assert.match(result.ast.elements[0].data.contents, /style="background-color: black; color: lightgreen"/)
})

test('script content is retained in the AST even though rendered iframe is a placeholder', async () => {
  const result = await render('[[html]]\n<script>alert(1)</script>\n[[/html]]')
  assert.equal(result.ast.elements[0].data.contents, '<script>alert(1)</script>')
  assert.equal(result.html.includes('alert(1)'), false)
})

test('multiple HTML blocks each report an occurrence while placeholder src stays the same', async () => {
  const block = '[[html]]\n<b>Hi</b>\n[[/html]]'
  const result = await render(`${block}\n\n${block}`)
  assert.equal(result.html, '<iframe src="https://example.com/" crossorigin></iframe><iframe src="https://example.com/" crossorigin></iframe>')
  assert.equal(result.conformance.find(issue => issue.rule === 'iframe-placeholder').occurrences, 2)
})

test('ftml accepts inline HTML blocks and extra attributes leniently', async () => {
  const inline = await render('before [[html]]<b>x</b>[[/html]] after')
  assert.match(inline.html, /<iframe src="https:\/\/example\.com\/" crossorigin><\/iframe>/)
  const attrs = await render('[[html class="x"]]\n<b>Hi</b>\n[[/html]]')
  assert.equal(attrs.html, '<iframe src="https://example.com/" crossorigin class="x"></iframe>')
  assert.equal(attrs.ast.elements[0].data.attributes.class, 'x')
})
