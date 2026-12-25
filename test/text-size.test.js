import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/text-size.json', import.meta.url)
const fixture = JSON.parse(await readFile(fixtureUrl, 'utf8'))
const signal = new AbortController().signal

function loadTool() {
  let registered
  apply({
    tools: {
      register(definition) {
        if (definition.name === 'wikidot_render') registered = definition
        return () => {}
      },
    },
  })
  assert.ok(registered)
  return registered
}

const tool = loadTool()

async function render(wikitext, includeAst = false) {
  return tool.execute({ wikitext, includeAst }, { signal })
}

test('fixture identifies the official Text Size page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:text-size')
  assert.equal(fixture.checkedAt, '2026-12-22')
  assert.equal(fixture.examples.filter(example => example.kind === 'relative').length, 8)
  assert.equal(fixture.examples.filter(example => example.kind === 'absolute').length, 8)
})

for (const example of fixture.examples) {
  test(`official example: ${example.name}`, async () => {
    const result = await render(example.input)
    assert.equal(result.html, example.ftmlHtml)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  })
}

test('size tags can be nested and keep both span layers in the AST', async () => {
  const result = await render('[[size 150%]]outer [[size smaller]]inner[[/size]] end[[/size]]', true)
  assert.equal(
    result.html,
    '<p><span style="font-size: 150%;">outer <span style="font-size: smaller;">inner</span> end</span></p>',
  )
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  const outer = result.ast.elements[0].data.elements[0]
  assert.equal(outer.data.type, 'size')
  assert.equal(outer.data.attributes.style, 'font-size: 150%;')
  const inner = outer.data.elements.find(part => part.element === 'container')
  assert.equal(inner.data.type, 'size')
  assert.equal(inner.data.attributes.style, 'font-size: smaller;')
})

test('legacy keyword medium is accepted by the kernel', async () => {
  const result = await render('[[size medium]]medium text[[/size]]')
  assert.equal(result.html, '<p><span style="font-size: medium;">medium text</span></p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('surrounding spaces in a valid size value are trimmed before checking', async () => {
  const result = await render('[[size  12px  ]]text[[/size]]')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

for (const value of ['12pt', '2vh', 'huge', '12PX', '123456px', '120', '1.2.3em', '12px; color:red']) {
  test(`FIX-029: invalid size value falls back with a kernel warning and specialized reanchor: ${value}`, async () => {
    const result = await render(`[[size ${value}]]text[[/size]]`)
    assert.equal(result.html.includes('font-size:'), false)
    assert.match(result.html, /\[\[size /)
    const warning = result.warnings.find(item => item.rule === 'block-size')
    assert.ok(warning)
    assert.equal(warning.kind, 'block-malformed-arguments')
    assert.equal(warning.reanchor.id, 'text-size-value')
    assert.equal(warning.reanchor.referenceChapter, 'text-size')
    assert.match(warning.reanchor.hint, /1-5 character number with em or px or %/)
    assert.deepEqual(result.conformance, [])
  })
}

test('repeated invalid values each fall back and get their own located warning', async () => {
  const result = await render('[[size 12pt]]a[[/size]] and [[size 12pt]]b[[/size]]')
  const warnings = result.warnings.filter(item => item.rule === 'block-size')
  assert.equal(warnings.length, 2)
  assert.ok(warnings[1].line === 1 && warnings[1].column > warnings[0].column)
  assert.deepEqual(result.conformance, [])
})

test('model-facing output always states documented syntax findings and lists issues when present', async () => {
  const good = await render('[[size 7px]]ok[[/size]]')
  const goodBlocks = tool.output.render({ wikitext: '[[size 7px]]ok[[/size]]' }, good)
  assert.match(goodBlocks[0].text, /Documented syntax findings: none/)
  assert.match(goodBlocks[0].text, /Parse warnings: none\n\n/)
  assert.match(goodBlocks[0].text, /Documented syntax findings: none \(current checks cover Links gaps, Images gaps, HTML-block iframe placeholder, undefined Math equation labels, Include tags, Iftag condition gaps\)$/)

  const bad = await render('[[size 12pt]]bad[[/size]]')
  const badBlocks = tool.output.render({ wikitext: '[[size 12pt]]bad[[/size]]' }, bad)
  assert.match(badBlocks[0].text, /Parse warnings /)
  assert.match(badBlocks[0].text, /"rule":"block-size"/)
  assert.match(badBlocks[0].text, /"id":"text-size-value"/)
  assert.match(badBlocks[0].text, /Documented syntax findings: none/)
})

test('an unclosed size tag falls back to source text and remains an ftml warning', async () => {
  const result = await render('before [[size 120%]]unclosed')
  assert.equal(result.html, '<p>before [[size 120%]]unclosed</p>')
  assert.ok(result.warnings.some(warning => warning.rule === 'block-size'))
  assert.deepEqual(result.conformance, [])
})

test('text inside code is not reported as an invalid size container', async () => {
  const result = await render('[[code]]\n[[size 12pt]]example[[/size]]\n[[/code]]')
  assert.deepEqual(result.conformance, [])
})
