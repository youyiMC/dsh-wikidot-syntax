import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { apply } from '../index.js'

const fixtureUrl = new URL('./fixtures/universal-escaping.json', import.meta.url)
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

test('fixture identifies the official Universal Escaping page', () => {
  assert.equal(fixture.source, 'https://www.wikidot.com/doc-wiki-syntax:universal-escaping')
  assert.equal(fixture.checkedAt, '2026-12-22')
})

test('the full official Live example matches the documented output', async () => {
  const result = await render(fixture.liveExampleInput, true)
  assert.equal(result.html, fixture.liveExampleHtml)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.entityEscapesDecoded, true)
  const rawNodes = []
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk)
    if (node && typeof node === 'object') {
      if (node.element === 'raw') rawNodes.push(node.data)
      Object.values(node).forEach(walk)
    }
  }
  walk(result.ast)
  assert.equal(rawNodes.includes('Something **not** bold'), true)
  assert.equal(rawNodes.includes('Hello world @@ !!!!'), true)
  assert.equal(rawNodes.includes('@<'), true)
  assert.equal(rawNodes.includes('>@'), true)
})

test('named, decimal, Unicode, and hex entities are decoded exactly once', async () => {
  const result = await render('@<&copy; &#252; &#8212; &auml; &#x41; &amp;lt;>@')
  assert.equal(
    result.html,
    '<p><span style="white-space: pre-wrap;">© ü — ä A &amp;lt;</span></p>',
  )
  assert.deepEqual(result.conformance, [])
})

test('encoded markup characters are decoded and then escaped as visible text', async () => {
  const result = await render('@<&lt;b&gt;bold&lt;/b&gt; &amp; more>@', true)
  assert.equal(
    result.html,
    '<p><span style="white-space: pre-wrap;">&lt;b&gt;bold&lt;/b&gt; &amp; more</span></p>',
  )
  const raw = result.ast.elements[0].data.elements[0]
  assert.equal(raw.element, 'raw')
  assert.equal(raw.data, '<b>bold</b> & more')
})

test('encoded at-signs and line controls cannot terminate the internal literal wrapper', async () => {
  const result = await render('@<a&#64;b &#96;&#96;quote&#39;&#39; &#46;&#46;&#46;>@', true)
  assert.match(result.html, /white-space: pre-wrap;/)
  assert.ok(result.html.includes('a@b'))
  const raw = result.ast.elements[0].data.elements[0]
  assert.equal(raw.data, "a@b ``quote'' ...")
})

test('unknown named entities are left as typed', async () => {
  const result = await render('@<&nonsense; &amp;>@')
  assert.equal(result.html, '<p><span style="white-space: pre-wrap;">&amp;nonsense; &amp;</span></p>')
})

test('protected code, raw, and comments are not entity-decoded', async () => {
  for (const input of [
    '[[code]]\n@<&#252;>@\n[[/code]]',
    '@@@<&#252;>@@',
    '[!-- @<&#252;>@ --]',
  ]) {
    const result = await render(input)
    assert.equal(Object.hasOwn(result, 'entityEscapesDecoded'), false, input)
    assert.deepEqual(result.conformance, [])
  }
})

test('model-facing output discloses entity decoding and offset implications', async () => {
  const result = await render('@<&#252;>@')
  assert.equal(result.entityEscapesDecoded, true)
  const blocks = tool.output.render({ wikitext: '@<&#252;>@' }, result)
  assert.match(blocks[0].text, /entity escapes were decoded/)
  assert.match(blocks[0].text, /parse-warning spans refer to the adjusted source/)
})
