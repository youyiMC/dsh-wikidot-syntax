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

test('FIX-021: source/print/custom buttons render standalone anchors with attributes', async () => {
  const source = await render('[[button source style="background-image: url(x); color: #444"]]')
  assert.ok(source.html.includes('<a class="wiki-standalone-button" href="javascript:;" onclick="WIKIDOT.page.listeners.viewSourceClick(event)" style="background-image: url(x); color: #444">view source</a>'))
  assert.deepEqual(source.warnings, [])
  assert.deepEqual(source.conformance, [])

  const custom = await render('[[button edit text="Edit this page" class="btn"]]')
  assert.ok(custom.html.includes('<a class="wiki-standalone-button btn" href="javascript:;" onclick="WIKIDOT.page.listeners.editClick(event)">Edit this page</a>'))
  const print = await render('[[button print]]')
  assert.ok(print.html.includes('WIKIDOT.page.listeners.printClick(event)">print</a>'))
  assert.deepEqual(custom.conformance, [])
})

test('FIX-021: all documented button types render their labels and handlers', async () => {
  const buttons = [
    ['edit', 'edit', 'editClick(event)'],
    ['edit-append', 'append', 'append(event)'],
    ['edit-sections', 'edit sections', 'toggleEditSections(event)'],
    ['history', 'history', 'historyClick(event)'],
    ['print', 'print', 'printClick(event)'],
    ['files', 'files', 'filesClick(event)'],
    ['tags', 'tags', 'editTags(event)'],
    ['source', 'view source', 'viewSourceClick(event)'],
    ['backlinks', 'backlinks', 'backlinksClick(event)'],
    ['talk', 'talk', 'pageUnixName'],
    ['delete', 'delete', 'deletePage(event)'],
    ['rename', 'rename', 'renamePage(event)'],
    ['site-tools', 'site tools', 'siteTools(event)'],
    ['edit-meta', 'edit meta', 'editMetaClick(event)'],
    ['watchers', 'watchers', 'watchersClick(event)'],
    ['parent', 'parent', 'parentClick(event)'],
    ['lock-page', 'lock page', 'blockClick(event)'],
  ]
  const source = buttons.map(([type]) => `[[button ${type}]]`).join(' ')
  const result = await render(source)
  assert.equal((result.html.match(/class="wiki-standalone-button"/g) || []).length, buttons.length)
  for (const [type, label, handler] of buttons) {
    assert.ok(result.html.includes(`WIKIDOT.page.listeners.${handler}`) || result.html.includes(`window.location.href=`) && handler === 'pageUnixName', type)
    assert.ok(result.html.includes(`>${label}</a>`), `${type} label ${label}`)
  }
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-021: unknown types and missing type fall back; inline and multiple buttons render', async () => {
  for (const input of ['[[button madeup text="x"]]', '[[button]]']) {
    const result = await render(input)
    assert.ok(result.html.includes('[[button'))
    assert.ok(result.warnings.some(warning => warning.rule === 'block-button'))
    assert.deepEqual(result.conformance, [])
  }
  const inline = await render('before [[button print]] after')
  assert.ok(inline.html.includes('before <a class="wiki-standalone-button"'))
  assert.ok(inline.html.includes('>print</a> after'))
  assert.deepEqual(inline.warnings, [])
  const multiple = await render('[[button print]]\n\n[[button source]]')
  assert.equal((multiple.html.match(/class="wiki-standalone-button"/g) || []).length, 2)
  assert.deepEqual(multiple.conformance, [])
})

test('FIX-021: button-like text in code stays literal and is not rendered', async () => {
  const result = await render('[[code]]\n[[button print]]\n[[/code]]')
  assert.ok(result.html.includes('[[button print]]'))
  assert.equal(result.html.includes('wiki-standalone-button'), false)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})
