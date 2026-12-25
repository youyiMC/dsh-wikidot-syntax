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

test('FIX-022: official tag-update examples render anchors with ordered tag alterations', async () => {
  const examples = [
    ['[[button set-tags +tag1 -tag2 text="Change tags"]]', '+tag1 -tag2'],
    ['[[button set-tags +favorite +_book -_movie text="Change tags"]]', '+favorite +_book -_movie'],
    ['[[button set-tags +favorite -* text="Change tags"]]', '+favorite -*'],
    ['[[button set-tags -* -_* text="Change tags"]]', '-* -_*'],
    ['[[button set-tags -* +favorite +_book text="Change tags"]]', '-* +favorite +_book'],
  ]
  for (const [input, alterations] of examples) {
    const result = await render(input)
    assert.ok(result.html.includes('<a class="wiki-standalone-button" href="javascript:;"'))
    assert.ok(result.html.includes(`onclick="WIKIDOT.page.listeners.updateTagsByButton(event, &#39;${alterations}&#39;)"`), input)
    assert.ok(result.html.includes('>Change tags</a>'))
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  }
})

test('FIX-022: class/style/progress/success options and aliases render on the anchor', async () => {
  const styled = await render('[[button set-tags +review text="To review" class="btn btn-default" style="color:red" progress_text="Sending to review" success_text="Thx"]]')
  assert.ok(styled.html.includes('class="wiki-standalone-button btn btn-default"'))
  assert.ok(styled.html.includes('style="color:red"'))
  assert.ok(styled.html.includes('data-progress-text="Sending to review"'))
  assert.ok(styled.html.includes('data-success-text="Thx"'))
  assert.ok(styled.html.includes('>To review</a>'))
  const hyphenated = await render('[[button set-tags +tag1 text="Go" progress-text="Wait" success-text="OK"]]')
  assert.ok(hyphenated.html.includes('data-progress-text="Wait"'))
  assert.ok(hyphenated.html.includes('data-success-text="OK"'))
  assert.deepEqual(styled.warnings, [])
  assert.deepEqual(styled.conformance, [])
})

test('FIX-022: inline and multiple tag buttons render; missing text/invalid alterations fall back', async () => {
  const inline = await render('before [[button set-tags +tag1 text="Go"]] after')
  assert.ok(inline.html.includes('before <a class="wiki-standalone-button"'))
  assert.ok(inline.html.includes('>Go</a> after'))
  assert.deepEqual(inline.warnings, [])

  const multiple = await render('[[button set-tags +a text="One"]]\n\n[[button set-tags -b text="Two"]]')
  assert.equal((multiple.html.match(/class="wiki-standalone-button"/g) || []).length, 2)
  assert.ok(multiple.html.includes('&#39;+a&#39;'))
  assert.ok(multiple.html.includes('&#39;-b&#39;'))

  for (const input of ['[[button set-tags +tag1]]', '[[button set-tags tag1 text="x"]]']) {
    const result = await render(input)
    assert.ok(result.html.includes('[[button set-tags'))
    assert.ok(result.warnings.some(warning => warning.rule === 'block-button'))
    assert.deepEqual(result.conformance, [])
  }
})

test('FIX-022: tag-update buttons inside code stay literal and are not rendered', async () => {
  const result = await render('[[code]]\n[[button set-tags +tag1 text="Change tags"]]\n[[/code]]')
  assert.ok(result.html.includes('[[button set-tags +tag1'))
  assert.ok(result.html.includes('Change tags'))
  assert.equal(result.html.includes('updateTagsByButton'), false)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})
