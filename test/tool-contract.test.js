import assert from 'node:assert/strict'
import { test } from 'node:test'

import { apply, inject, name } from '../index.js'

const signal = new AbortController().signal

function loadTools() {
  const registered = new Map()
  apply({
    tools: {
      register(definition) {
        registered.set(definition.name, definition)
        return () => {}
      },
    },
  })
  return registered
}

test('plugin exports its DSH dependency contract and registers all three tools', () => {
  assert.equal(name, 'wikidot-syntax')
  assert.deepEqual(inject, ['tools'])
  const tools = loadTools()
  assert.deepEqual([...tools.keys()].sort(), ['wikidot_quick_rules', 'wikidot_render', 'wikidot_syntax_reference'])
  const tool = tools.get('wikidot_render')
  assert.equal(tool.name, 'wikidot_render')
  assert.equal(tool.host, 'independent')
  assert.match(tool.description, /Audited syntax: Inline Formatting, Text Size, Paragraphs and newlines, Typography, Literal Text, Universal Escaping, Comments, Headings, Table of Contents, Horizontal Rules, Lists \(including its three subchapters\), Definition Lists, Block Quotes, Collapsible Blocks, Foldable List, Links, Images, Notes, HTML Blocks, Code Blocks, Tables \(including both subchapters\), Block Formatting Elements, Math, Footnotes, Bibliography, Date, Include, Embedding Media, Embedding Code, Iftags, Attached Files, Users, Social Bookmarking, Standalone Buttons, Tag-Update Buttons, and Layout Elements \(Tab view\)/)
  assert.match(tool.description, /can differ from legacy Wikidot markup/)
  assert.equal(tools.get('wikidot_syntax_reference').host, 'independent')
  assert.equal(tools.get('wikidot_quick_rules').host, 'independent')
})

test('tool parameters and output schema match the documented contract', () => {
  const tool = loadTools().get('wikidot_render')
  assert.equal(tool.parameters.type, 'object')
  assert.deepEqual(tool.parameters.required, ['wikitext'])
  assert.equal(tool.parameters.additionalProperties, false)
  assert.equal(tool.parameters.properties.wikitext.type, 'string')
  assert.equal(tool.parameters.properties.includeAst.type, 'boolean')
  assert.deepEqual(tool.output.schema.required, ['html', 'warnings', 'conformance'])
  assert.equal(tool.output.schema.properties.html.type, 'string')
  assert.equal(tool.output.schema.properties.warnings.type, 'array')
  assert.equal(tool.output.schema.properties.conformance.type, 'array')
  assert.equal(tool.output.schema.properties.ast.type, 'object')
})

test('tool rejects invalid arguments before starting the native helper', async () => {
  const tool = loadTools().get('wikidot_render')
  await assert.rejects(tool.execute({}, { signal }), /invalid wikitext/)
  await assert.rejects(tool.execute({ wikitext: 'x', includeAst: 'yes' }, { signal }), /invalid includeAst/)
  await assert.rejects(tool.execute({ wikitext: 'x', typo: true }, { signal }), /unknown argument: typo/)
  await assert.rejects(tool.execute(null, { signal }), /expected an object/)
})

test('tool is concurrency safe and returns canonical JSON data without AST unless requested', async () => {
  const tool = loadTools().get('wikidot_render')
  assert.equal(tool.isConcurrencySafe(), true)
  const result = await tool.execute({ wikitext: '//ok//' }, { signal })
  assert.equal(result.html, '<p><em>ok</em></p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(Object.keys(result).sort(), ['conformance', 'html', 'warnings'])
  assert.deepEqual(result.conformance, [])
  assert.doesNotThrow(() => JSON.stringify(result))
})
