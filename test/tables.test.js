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

const simple = `||~ head 1 ||~ head 2 ||~ head 3 ||
|| cell 1 || cell 2 || cell 3 ||
|||| long cell 4 || cell 5 ||
||cell 6 |||| long cell 7 ||
|||||| looong cell 8||`

test('official simple table example renders headers, cells, and column spans', async () => {
  const result = await render(simple)
  assert.equal(result.html,
    '<table class="wiki-content-table"><tbody><tr><th>head 1</th><th>head 2</th><th>head 3</th></tr><tr><td>cell 1</td><td>cell 2</td><td>cell 3</td></tr><tr><td colspan="2">long cell 4</td><td>cell 5</td></tr><tr><td>cell 6</td><td colspan="2">long cell 7</td></tr><tr><td colspan="3">looong cell 8</td></tr></tbody></table>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.equal(result.ast.elements[0].element, 'table')
  assert.equal(result.ast.elements[0].data.rows[0].cells[0].header, true)
})

test('official multi-line cell example uses space-underscore and renders br inside a cell', async () => {
  const source = `|| lines must start and end || with double vertical bars || nothing ||
|| cells are separated by || double vertical bars || nothing ||
|||| you can span multiple columns by || starting each cell ||
|| with extra cell |||| separators ||
|||||| but perhaps an example is _
the easiest way to see ||`
  const result = await render(source)
  assert.match(result.html, /<td colspan="3">but perhaps an example is<br>the easiest way to see<\/td>/)
  assert.deepEqual(result.warnings, [])
})

test('advanced table elements render with class/style and spans', async () => {
  const source = `[[table class="t" style="border-collapse:collapse;"]]
[[row class="r"]]
[[hcell style="background-color: yellow;"]]header[[/hcell]]
[[/row]]
[[row]]
[[cell class="c" style="color:red;" colspan="2" rowspan="3"]]X[[/cell]]
[[/row]]
[[/table]]`
  const result = await render(source)
  assert.match(result.html, /^<table class="t" style="border-collapse:collapse;"><tbody>/)
  assert.match(result.html, /<tr class="r"><th style="background-color: yellow;">header<\/th><\/tr>/)
  assert.match(result.html, /<tr><td colspan="2" class="c" rowspan="3" style="color:red;">X<\/td><\/tr>/)
  const table = result.ast.elements[0]
  assert.equal(table.data.type, 'advanced')
  assert.equal(table.data.attributes.class, 't')
  assert.equal(table.data.rows[1].cells[0]['column-span'], 2)
})

test('advanced tables can be nested', async () => {
  const source = `[[table]]
[[row]]
[[cell]]
outer
[[table]]
[[row]]
[[cell]]inner[[/cell]]
[[/row]]
[[/table]]
[[/cell]]
[[/row]]
[[/table]]`
  const result = await render(source)
  assert.equal(result.html, '<table><tbody><tr><td>outer<table><tbody><tr><td>inner</td></tr></tbody></table></td></tr></tbody></table>')
  assert.equal((result.html.match(/<table>/g) ?? []).length, 2)
})

test('official advanced header/body example renders hcell as th and cell as td', async () => {
  const source = `[[table]]
[[row]]
[[hcell style="background-color: yellow;"]]
header cell 0.0
[[/hcell]]
[[hcell style="border: 1px solid silver"]]
header cell 0.1
[[/hcell]]
[[/row]]
[[row]]
[[cell style="border: 1px solid silver" colspan="2"]]
cell 1.0
[[/cell]]
[[cell style="background-color: yellow;"]]
cell 1.2
[[/cell]]
[[/row]]
[[/table]]`
  const result = await render(source)
  assert.match(result.html, /<th style="background-color: yellow;">header cell 0\.0<\/th>/)
  assert.match(result.html, /<td colspan="2" style="border: 1px solid silver">cell 1\.0<\/td>/)
  assert.match(result.html, /<td style="background-color: yellow;">cell 1\.2<\/td>/)
})
