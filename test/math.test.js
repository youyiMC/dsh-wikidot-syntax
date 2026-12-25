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

test('official labeled equation preserves LaTeX source and renders an equation number', async () => {
  const source = `[[math label1]]
\\rho _{\\rm GJ} = -\\sigma (r) \\left[ (1 - \\eta _{\\ast }^2 {\\kappa \\over {\\eta ^3}}) \\cos \\chi \\right.
+ \\left. {3\\over 2} \\theta (\\eta) H(\\eta)
\\xi \\sin \\chi \\cos \\phi \\right]
[[/math]]`
  const result = await render(source)
  assert.match(result.html, /<div class="wj-math wj-math-block" data-name="label1">/)
  assert.match(result.html, /<span class="wj-equation-number">/)
  assert.match(result.html, /<code class="wj-math-source wj-hidden"/)
  assert.match(result.html, /<wj-math-ml class="wj-math-ml"><math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML" display="block">/)
  assert.equal(result.ast.elements[0].element, 'math')
  assert.equal(result.ast.elements[0].data.name, 'label1')
  assert.match(result.ast.elements[0].data['latex-source'], /\\rho _\{\\rm GJ\} = -\\sigma/)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('FIX-011: type attribute selects an environment and preserves an optional label', async () => {
  const unlabeled = await render('[[math type="align"]]\nE = mc^2\n[[/math]]')
  assert.doesNotMatch(unlabeled.html, /data-name=/)
  assert.match(unlabeled.ast.elements[0].data['latex-source'], /^\\begin\{align\}\nE = mc\^2\n\\end\{align\}$/)
  assert.deepEqual(unlabeled.conformance, [])
  const labeled = await render('[[math label2 type="matrix"]]\na & b\n[[/math]]')
  assert.match(labeled.html, /data-name="label2"/)
  assert.match(labeled.ast.elements[0].data['latex-source'], /^\\begin\{matrix\}\na & b\n\\end\{matrix\}$/)
  assert.deepEqual(labeled.warnings, [])

  const invalid = await render('[[math type="madeup"]]\nE = mc^2\n[[/math]]')
  assert.match(invalid.html, /\[\[math type=&quot;madeup&quot;\]\]/)
  assert.ok(invalid.warnings.length > 0)
  assert.deepEqual(invalid.conformance, [])
})

test('environment supplied with begin/end works without a finding', async () => {
  const result = await render('[[math]]\n\\begin{align}\nE = mc^2\n\\end{align}\n[[/math]]')
  assert.match(result.html, /wj-math-block/)
  assert.match(result.ast.elements[0].data['latex-source'], /\\begin\{align\}/)
  assert.deepEqual(result.conformance, [])
})

test('FIX-012: eref resolves a defined label to the equation number without a finding', async () => {
  const result = await render('[[math label1]]\nE = mc^2\n[[/math]]\n\nEq. ([[eref label1]])')
  assert.match(result.html, /<wj-equation-ref-marker[^>]*data-name="label1">1<\/wj-equation-ref-marker>/)
  assert.deepEqual(result.conformance, [])

  const forward = await render('Forward [[eref later]]\n\n[[math later]]\nx\n[[/math]]')
  assert.match(forward.html, /<wj-equation-ref-marker[^>]*data-name="later">1<\/wj-equation-ref-marker>/)
  assert.deepEqual(forward.conformance, [])
})

test('undefined equation labels keep the literal name and are flagged', async () => {
  const result = await render('[[math label1]]\nx\n[[/math]]\n\n[[math label2]]\ny\n[[/math]]\n\n[[eref label2]] and [[eref missing]]')
  assert.match(result.html, /<wj-equation-ref-marker[^>]*data-name="label2">2<\/wj-equation-ref-marker>/)
  assert.match(result.html, /<wj-equation-ref-marker[^>]*data-name="missing">missing<\/wj-equation-ref-marker>/)
  const finding = result.conformance.find(issue => issue.rule === 'equation-reference-not-resolved')
  assert.ok(finding)
  assert.equal(finding.occurrences, 1)
  assert.equal(finding.value, '[[eref missing]]')
})

test('official inline math example renders inline math with preserved source', async () => {
  const source = '[[$ E = mc^2 $]] is much more popular than\n[[$ G_{\\mu\\nu} - \\Lambda g_{\\mu\\nu} = \\kappa T_{\\mu\\nu} $]]'
  const result = await render(source)
  assert.match(result.html, /<span class="wj-math wj-math-inline"><code class="wj-math-source wj-hidden"/)
  assert.match(result.html, /<wj-math-ml class="wj-math-ml"><math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML" display="inline">/)
  assert.match(result.html, /<msup><mi>c<\/mi><mn>2<\/mn><\/msup>/)
  assert.match(result.html, /E = mc\^2/)
  assert.match(result.html, /G_\{\\mu\\nu\} - \\Lambda g_\{\\mu\\nu\} = \\kappa T_\{\\mu\\nu\}/)
  assert.match(result.html, / is much more popular than<br>/)
})
