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

test('FIX-010: official code block preserves literal contents and renders legacy div.code markup', async () => {
  const result = await render('[[code]]\nThis is an example code block!\n[[/code]]')
  assert.equal(result.html, '<div class="code"><pre><code>This is an example code block!</code></pre></div>')
  assert.equal(result.html.includes('wj-code'), false)
  assert.equal(result.ast.elements[0].element, 'code')
  assert.equal(result.ast.elements[0].data.contents, 'This is an example code block!')
  assert.equal(result.ast.elements[0].data.language, null)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('wiki syntax inside code remains literal text', async () => {
  const result = await render('[[code]]\n**not bold** [[[link]]] + heading\n[[/code]]')
  assert.ok(result.html.includes('**not bold** [[[link]]] + heading'))
  assert.equal(result.html.includes('<strong>'), false)
})

test('include tags inside code stay literal and a leading space is preserved', async () => {
  const result = await render('[[code]]\n[[include foo]]\n [[include bar]]\n[[/code]]')
  assert.equal(result.ast.elements[0].data.contents, '[[include foo]]\n [[include bar]]')
  assert.match(result.html, /\[\[include foo\]\]\n \[\[include bar\]\]/)
  assert.deepEqual(result.warnings, [])
})

test('FIX-010: documented code type values stay in AST language while Wikidot markup escapes content', async () => {
  const php = await render('[[code type="php"]]\n<?php\necho "hi";\n?>\n[[/code]]')
  assert.match(php.html, /^<div class="code"><pre><code>/)
  assert.ok(php.html.includes('&lt;?php'))
  assert.equal(php.ast.elements[0].data.language, 'php')
  const js = await render('[[code type="javascript"]]\nconst x = 1 < 2;\n[[/code]]')
  assert.ok(js.html.includes('const x = 1 &lt; 2;'))
  assert.equal(js.ast.elements[0].data.language, 'javascript')
})

test('FIX-028: undocumented code type warns via ftml, keeps the block, and gets a code-type reanchor', async () => {
  const result = await render('[[code type="madeup"]]\nx\n[[/code]]')
  assert.match(result.html, /^<div class="code"><pre><code>x<\/code><\/pre><\/div>$/)
  assert.equal(result.ast.elements[0].data.language, 'madeup')
  const warning = result.warnings.find(item => item.rule === 'block-code')
  assert.ok(warning)
  assert.equal(warning.kind, 'block-malformed-arguments')
  assert.equal(warning.reanchor.id, 'code-type-or-arguments')
  assert.equal(warning.reanchor.referenceChapter, 'code-blocks')
  assert.match(warning.reanchor.hint, /php, html, cpp, css, diff, dtd, java, javascript, perl, python, ruby, and xml/)
  assert.equal(result.conformance.some(issue => issue.rule === 'unsupported-type' || issue.chapter === 'code-blocks'), false)
})

test('FIX-010: inline code tags now fall back literally with a not-supported-inline warning', async () => {
  const result = await render('before [[code]]x[[/code]] after')
  assert.equal(result.html, '<p>before [[code]]x[[/code]] after</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'block-code' && warning.kind === 'not-supported-inline'))
  assert.equal(result.conformance.some(issue => issue.chapter === 'code-blocks'), false)
})

test('FIX-010: Wikidot layout omits ftml web-component panel markup and does not claim highlighting', async () => {
  const result = await render('[[code]]\nhello\n[[/code]]')
  assert.equal(result.html, '<div class="code"><pre><code>hello</code></pre></div>')
  assert.equal(result.html.includes('wj-code-panel'), false)
  assert.equal(result.html.includes('wj-code-copy'), false)
  assert.equal(result.html.includes('hl-'), false)
})
