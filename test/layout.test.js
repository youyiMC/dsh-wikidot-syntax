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

const official = `[[tabview]]
[[tab Title of Tab No. 1]]
Content of Tab No. 1.
[[/tab]]
[[tab Title of Tab No. 2]]
Content of Tab No. 2.
[[/tab]]
[[tab Title of Tab No. 3]]
Content of Tab No. 3.
[[/tab]]
[[/tabview]]`

test('official tabview example renders three buttons and panels with first selected', async () => {
  const result = await render(official)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.match(result.html, /^<wj-tabs class="wj-tabs">/)
  assert.equal((result.html.match(/<wj-tabs-button class="wj-tabs-button"/g) ?? []).length, 3)
  assert.equal((result.html.match(/<div class="wj-tabs-panel"/g) ?? []).length, 3)
  assert.equal((result.html.match(/aria-selected="true"/g) ?? []).length, 1)
  assert.equal((result.html.match(/aria-selected="false"/g) ?? []).length, 2)
  assert.match(result.html, /role="tablist"/)
  assert.match(result.html, />Title of Tab No\. 1</)
  assert.match(result.html, /<p>Content of Tab No\. 1\.<\/p>/)
  assert.match(result.html, /<div class="wj-tabs-panel"[^>]* hidden><p>Content of Tab No\. 2\.<\/p><\/div>/)
  const tabView = result.ast.elements[0]
  assert.equal(tabView.element, 'tab-view')
  assert.deepEqual(tabView.data.map(tab => tab.label), ['Title of Tab No. 1', 'Title of Tab No. 2', 'Title of Tab No. 3'])
})

test('tab content supports Wikitext while tab titles stay literal text', async () => {
  const result = await render('[[tabview]]\n[[tab **Bold** and //italic//]]\n**content**\n[[/tab]]\n[[/tabview]]')
  assert.match(result.html, /role="tab"[^>]*aria-label="\*\*Bold\*\* and \/\/italic\/\/"[^>]*>\*\*Bold\*\* and \/\/italic\/\/<\/wj-tabs-button>/)
  assert.match(result.html, /<p><strong>content<\/strong><\/p>/)
  assert.equal(result.html.includes('<strong>Bold</strong>'), false)
})

test('a single-tab view works and its client IDs differ between renders', async () => {
  const source = '[[tabview]]\n[[tab Only]]\nHello\n[[/tab]]\n[[/tabview]]'
  const first = await render(source)
  const second = await render(source)
  assert.match(first.html, /id="wj-id-/)
  assert.match(first.html, /Hello/)
  const ids = html => [...html.matchAll(/id="(wj-id-[^"]+)"/g)].map(match => match[1])
  assert.notDeepEqual(ids(first.html), ids(second.html))
  assert.equal(first.html.includes('hidden'), false)
})

test('empty and malformed tabviews stay literal with parser warnings', async () => {
  for (const input of ['[[tabview]]\n[[/tabview]]', 'before [[tabview]]x[[/tabview]] after']) {
    const result = await render(input)
    assert.match(result.html, /\[\[tabview\]\]/)
    assert.ok(result.warnings.some(warning => warning.rule === 'block-tabview'))
  }
})
