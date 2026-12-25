import assert from 'node:assert/strict'
import { test } from 'node:test'

import { apply } from '../index.js'
import { QUICK_RULES } from '../lib/quick-rules.js'
import { SYNTAX_GUIDES } from '../lib/reference.js'

const signal = new AbortController().signal
const tool = (() => {
  let registered
  apply({ tools: { register(definition) { if (definition.name === 'wikidot_quick_rules') registered = definition; return () => {} } } })
  assert.ok(registered)
  return registered
})()

test('quick-rules soft checklist has at most six unique rules and valid reference chapters', async () => {
  assert.ok(QUICK_RULES.length > 0 && QUICK_RULES.length <= 6)
  assert.equal(new Set(QUICK_RULES.map(rule => rule.id)).size, QUICK_RULES.length)
  for (const rule of QUICK_RULES) {
    assert.ok(rule.rule.length > 20)
    for (const chapter of rule.referenceChapters) assert.ok(chapter in SYNTAX_GUIDES, chapter)
  }
  const result = await tool.execute({}, { signal })
  assert.equal(result.rules.length, QUICK_RULES.length)
  assert.match(result.workflow, /not as a complete grammar/)

  const text = tool.output.render({}, result)[0].text
  for (const rule of result.rules) assert.ok(text.includes(`[${rule.id}]`), rule.id)
  assert.match(text, /validate concrete source with wikidot_render/)
})

test('quick-rules tool validates empty-argument contract', async () => {
  await assert.rejects(tool.execute(null, { signal }), /expected an object/)
  await assert.rejects(tool.execute({ extra: true }, { signal }), /unknown argument: extra/)
})
