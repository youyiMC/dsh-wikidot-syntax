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
const render = (wikitext) => tool.execute({ wikitext }, { signal })

test('internal links normalize page slugs and support labels, categories, anchors, and home', async () => {
  const cases = [
    ['[[[link-to-a-page]]]', '<a class="active" href="/link-to-a-page">link-to-a-page</a>'],
    ['[[[link "TO" a; pagE]]]', '<a class="active" href="/link-to-a-page">link &quot;TO&quot; a; pagE</a>'],
    ['[[[category: sample page]]]', '<a class="active" href="/category:sample-page">sample page</a>'],
    ['[[[some page| custom text]]]', '<a class="active" href="/some-page">custom text</a>'],
    ['[[[doc#toc1|Section 1]]]', '<a class="active" href="/doc#toc1">Section 1</a>'],
    ['[[[/| Home]]]', '<a href="/">Home</a>'],
  ]
  for (const [input, expected] of cases) assert.equal((await render(input)).html, `<p>${expected}</p>`, input)
  const anchor = await render('[[[doc#toc1]]]')
  assert.equal(anchor.html, '<p><a class="active" href="/doc#toc1">doc</a></p>')
})

test('named and bare URL forms render links with correct new-window targets', async () => {
  const cases = [
    ['[[[http://www.wikidot.com | Wikidot]]]', '<a href="http://www.wikidot.com">Wikidot</a>'],
    ['[[[*http://www.wikidot.com | Wikidot]]]', '<a href="http://www.wikidot.com" target="_blank">Wikidot</a>'],
    ['[[[/category:page/option1/option2 | link text]]]', '<a href="/category:page/option1/option2">link text</a>'],
    ['http://www.wikidot.com', '<a href="http://www.wikidot.com">http://www.wikidot.com</a>'],
    ['[http://www.wikidot.com wikidot]', '<a href="http://www.wikidot.com">wikidot</a>'],
    ['[*http://www.wikidot.com wikidot]', '<a href="http://www.wikidot.com" target="_blank">wikidot</a>'],
    ['[/category:page/option1/option2 link text]', '<a href="/category:page/option1/option2">link text</a>'],
    ['[# empty link]', '<a href="javascript:;">empty link</a>'],
  ]
  for (const [input, expected] of cases) assert.equal((await render(input)).html, `<p>${expected}</p>`, input)
})

test('the a tag supports safe attributes and underscore whitespace trimming', async () => {
  const result = await render('[[a href="http://www.wikidot.com" class="x" data-x="1"]]Wikidot[[/a]]')
  assert.match(result.html, /^<p><a /)
  assert.match(result.html, /href="http:\/\/www\.wikidot\.com"/)
  assert.match(result.html, /class="x"/)
  assert.match(result.html, /data-x="1"/)
  assert.match(result.html, />Wikidot<\/a><\/p>$/)
})

test('anchors define a u- prefixed name and references link to the plain fragment target', async () => {
  assert.equal((await render('[[# anchor-name]]')).html, '<p><a name="u-anchor-name"></a></p>')
  assert.equal((await render('[#anchor-name text to display]')).html, '<p><a href="#anchor-name">text to display</a></p>')
})

test('simple email becomes a mailto link', async () => {
  const result = await render('support@example.com')
  assert.match(result.html, /class="wiki-email"/)
  assert.match(result.html, /href="mailto:support@example\.com">support@example\.com/)
})

test('FIX-004 default: empty internal label without page title data keeps TODO and a finding', async () => {
  const empty = await render('[[[some page|]]]')
  assert.match(empty.html, /TODO: actual title \(wikidot some-page\)/)
  assert.ok(empty.conformance.some(issue => issue.rule === 'empty-link-label-title-unavailable'))
  assert.equal(empty.conformance.some(issue => issue.rule === 'labelled-email-not-parsed'), false)
})

test('FIX-004 adapter: pageTitles resolves empty internal labels in HTML and AST, with escaping', async () => {
  const result = await tool.execute({
    wikitext: '[[[some page|]]] and [[[:foo:bar page|]]]',
    includeAst: true,
    pageTitles: { 'some-page': 'Some Page', 'foo/bar-page': 'Bar & <Foo>' },
  }, { signal })
  assert.match(result.html, /href="\/some-page">Some Page<\/a>/)
  assert.match(result.html, /href="https:\/\/foo\.wikijump\.com\/bar-page">Bar &amp; &lt;Foo&gt;<\/a>/)
  assert.equal(result.html.includes('TODO: actual title'), false)
  assert.deepEqual(result.conformance, [])
  const links = result.ast.elements[0].data.elements.filter(element => element.element === 'link')
  assert.deepEqual(links.map(link => link.data.label), [{ text: 'Some Page' }, { text: 'Bar & <Foo>' }])

  const partial = await tool.execute({
    wikitext: '[[[some page|]]] and [[[missing page|]]]',
    pageTitles: { 'some-page': 'Some Page' },
  }, { signal })
  assert.match(partial.html, /Some Page<\/a>/)
  assert.match(partial.html, /TODO: actual title \(wikidot missing-page\)/)
  assert.equal(partial.conformance.find(issue => issue.rule === 'empty-link-label-title-unavailable').occurrences, 1)

  await assert.rejects(tool.execute({ wikitext: 'x', pageTitles: [] }, { signal }), /invalid pageTitles/)
  await assert.rejects(tool.execute({ wikitext: 'x', pageTitles: { 'a': 3 } }, { signal }), /invalid pageTitles/)
})

test('FIX-003: official single-bracket email links support labels and no-label form', async () => {
  const labelled = await render('[support@example.com email me!]')
  assert.equal(labelled.html, '<p><a href="mailto:support@example.com">email me!</a></p>')
  assert.deepEqual(labelled.warnings, [])
  assert.deepEqual(labelled.conformance, [])
  const unlabelled = await render('[support@example.com]')
  assert.equal(unlabelled.html, '<p><a href="mailto:support@example.com">support@example.com</a></p>')
  assert.deepEqual(unlabelled.conformance, [])
  const bare = await render('support@example.com')
  assert.match(bare.html, /class="wiki-email"/)
})

test('FIX-002: official single-bracket InterWiki links now render directly', async () => {
  const cases = [
    ['[wikipedia:Albert_Einstein]', '<a href="https://wikipedia.org/wiki/Albert_Einstein">Albert_Einstein</a>'],
    ['[wikipedia:Albert_Einstein Albert]', '<a href="https://wikipedia.org/wiki/Albert_Einstein">Albert</a>'],
    ['[wikipedia:it:Albert_Einstein Albert]', '<a href="https://wikipedia.org/wiki/it:Albert_Einstein">Albert</a>'],
    ['[google:free+wiki]', '<a href="https://google.com/search?q=free+wiki">free+wiki</a>'],
    ['[dictionary:wiki]', '<a href="https://dictionary.com/browse/wiki">wiki</a>'],
  ]
  for (const [input, expected] of cases) {
    const result = await render(input)
    assert.equal(result.html, `<p>${expected}</p>`, input)
    assert.deepEqual(result.warnings, [])
    assert.deepEqual(result.conformance, [])
  }
  const unknown = await render('[madeup:Albert_Einstein]')
  assert.equal(unknown.html, '<p>[madeup:Albert_Einstein]</p>')
  assert.deepEqual(unknown.conformance, [])
})

test('the internal bang triple-bracket interwiki form works in ftml', async () => {
  const result = await render('[[[!wikipedia:Albert_Einstein|Albert]]]')
  assert.equal(result.html, '<p><a href="https://wikipedia.org/wiki/Albert_Einstein">Albert</a></p>')
  const google = await render('[[[!google:free+wiki]]]')
  assert.equal(google.html, '<p><a href="https://google.com/search?q=free+wiki">free+wiki</a></p>')
})

test('Magic URI paths and hash fragments pass through when embedded in a URL', async () => {
  const edit = await render('[http://site-name.wikidot.com/page-name#_editpage Edit]')
  assert.equal(edit.html, '<p><a href="http://site-name.wikidot.com/page-name#_editpage">Edit</a></p>')
  const title = await render('[http://site-name.wikidot.com/page-name/title/whatever Edit with title]')
  assert.equal(title.html, '<p><a href="http://site-name.wikidot.com/page-name/title/whatever">Edit with title</a></p>')
  const bareHash = await render('#_wantedpages')
  assert.equal(bareHash.html, '<p>#_wantedpages</p>')
})

test('ftml link gaps are reported as documented-syntax findings instead of staying silent', async () => {
  const cases = [
    ['[[[some page|]]]', 'empty-link-label-title-unavailable', '[[[some page|]]]'],
  ]
  for (const [input, rule, value] of cases) {
    const result = await render(input)
    const finding = result.conformance.find(issue => issue.rule === rule)
    assert.ok(finding, `${input} should report ${rule}`)
    assert.equal(finding.chapter, 'links')
    assert.equal(finding.value, value)
  }
  const interwiki = await render('[wikipedia:Albert_Einstein]')
  assert.equal(interwiki.conformance.some(issue => issue.rule === 'official-interwiki-not-parsed'), false)
  const email = await render('[support@example.com email me!]')
  assert.equal(email.conformance.some(issue => issue.rule === 'labelled-email-not-parsed'), false)
})
