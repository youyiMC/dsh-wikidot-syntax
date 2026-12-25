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
const render = (wikitext, options = {}) => tool.execute({ wikitext, includeAst: false, ...options }, { signal })

test('single image URL renders an img with ftml image class', async () => {
  const result = await render('[[image http://www.example.com/image.jpg]]')
  assert.equal(result.html, '<p><img src="http://www.example.com/image.jpg" class="image" crossorigin></p>')
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
})

test('single image supports link, alt, title, dimensions, style, and class', async () => {
  const result = await render('[[image http://www.example.com/image.jpg link="http://www.example.com" alt="a photo of me" title="a title" width="200px" height="150px" style="border: 1px solid red;" class="mystyle"]]')
  for (const part of ['href="http://www.example.com"', 'src="http://www.example.com/image.jpg"', 'alt="a photo of me"', 'title="a title"', 'width="200px"', 'height="150px"', 'style="border: 1px solid red;"', 'class="image mystyle"']) {
    assert.ok(result.html.includes(part), part)
  }
  assert.deepEqual(result.conformance, [])
})

test('image link forms support wiki pages, new windows, anchor suppression, and anchors', async () => {
  assert.match((await render('[[image http://e.com/a.jpg link="wiki-page"]]')).html, /href="\/wiki-page"/)
  const blank = await render('[[image http://e.com/a.jpg link="*http://example.com"]]')
  assert.match(blank.html, /<a href="http:\/\/example\.com" target="_blank">/)
  assert.match((await render('[[image http://e.com/a.jpg link="#"]]')).html, /href="#"/)
  assert.match((await render('[[image http://e.com/a.jpg link="#anchor"]]')).html, /href="#anchor"/)
})

test('alignment prefixes use image-container alignment classes', async () => {
  const result = await render('[[=image http://e.com/a.jpg]] [[<image http://e.com/b.jpg]] [[>image http://e.com/c.jpg]] [[f<image http://e.com/d.jpg]] [[f>image http://e.com/e.jpg]]')
  for (const cls of ['aligncenter', 'alignleft', 'alignright', 'floatleft', 'floatright']) assert.match(result.html, new RegExp(`image-container ${cls}`))
})

test('local attachment URLs are generated for filenames and page-relative sources', async () => {
  const result = await render('[[image exampleimage.jpg]] [[image /another-page/exampleimage.jpg]]')
  assert.match(result.html, /https:\/\/wikidot\.wjfiles\.com\/local--files\/wikidot-syntax-check\/exampleimage\.jpg/)
  assert.match(result.html, /https:\/\/wikidot\.wjfiles\.com\/local--files\/another-page\/exampleimage\.jpg/)
})

test('FIX-008: local image size presets use resized-images URLs with default alt; external size stays inert', async () => {
  for (const size of ['square', 'thumbnail', 'small', 'medium']) {
    const result = await render(`[[image example.jpg size="${size}"]]`)
    assert.match(result.html, new RegExp(`https://wikidot\\.wjfiles\\.com/local--resized-images/wikidot-syntax-check/example\\.jpg/${size}\\.jpg`))
    assert.ok(result.html.includes('alt="example.jpg"'))
    assert.equal(result.html.includes(`size="${size}"`), false)
  }
  const cross = await render('[[image /another-page/example.png size="medium" alt="custom"]]')
  assert.match(cross.html, /local--resized-images\/another-page\/example\.png\/medium\.jpg/)
  assert.ok(cross.html.includes('alt="custom"'))
  const external = await render('[[image http://e.com/a.jpg size="square"]]')
  assert.match(external.html, /<img[^>]+size="square"/)
  assert.equal(external.html.includes('local--resized-images'), false)
})

test('FIX-007: :first and flickr sources resolve through imageSources; unmapped tokens keep findings', async () => {
  for (const source of [':first', 'flickr:83001279']) {
    const result = await render(`[[image ${source}]]`)
    assert.match(result.html, /local--files\/wikidot-syntax-check\//)
    const finding = result.conformance.find(issue => issue.rule === 'special-sources-not-resolved')
    assert.ok(finding, source)
    assert.equal(finding.chapter, 'images')
  }

  const first = await render('[[image :first size="square"]]', {
    includeAst: true,
    imageSources: { first: 'https://example.com/first.jpg?size=small&v=2' },
  })
  assert.ok(first.html.includes('src="https://example.com/first.jpg?size=small&amp;v=2"'))
  assert.equal(first.html.includes('local--resized-images/wikidot-syntax-check/:first'), false)
  assert.deepEqual(first.ast.elements[0].data.elements[0].data.source, {
    type: 'url',
    data: 'https://example.com/first.jpg?size=small&v=2',
  })
  assert.deepEqual(first.conformance, [])

  const flickr = await render('[[image flickr:83001279]]', {
    imageSources: { 'flickr:83001279': 'https://live.staticflickr.com/example.jpg' },
  })
  assert.ok(flickr.html.includes('src="https://live.staticflickr.com/example.jpg"'))
  assert.deepEqual(flickr.conformance, [])

  const partial = await render('[[image :first]] [[image flickr:1]]', {
    imageSources: { ':first': 'https://example.com/first.jpg' },
  })
  assert.ok(partial.html.includes('src="https://example.com/first.jpg"'))
  assert.equal(partial.conformance.find(issue => issue.rule === 'special-sources-not-resolved').occurrences, 1)

  const code = await render('[[code]]\n[[image :first]] [[image flickr:83001279]]\n[[/code]]')
  assert.deepEqual(code.conformance, [])
  await assert.rejects(render('x', { imageSources: [] }), /invalid imageSources/)
  await assert.rejects(render('x', { imageSources: { ':first': 3 } }), /invalid imageSources/)
})

test('FIX-006: gallery explicit list renders a gallery container with resized images, links, and alt text', async () => {
  const gallery = '[[gallery size="small"]]\n: first.jpg alt="A" link="wiki-page"\n: /another-page/second.png alt="B" link="*http://example.com"\n[[/gallery]]'
  const result = await render(gallery)
  assert.ok(result.html.startsWith('<div class="gallery">'))
  assert.match(result.html, /local--resized-images\/wikidot-syntax-check\/first\.jpg\/small\.jpg/)
  assert.match(result.html, /local--resized-images\/another-page\/second\.png\/small\.jpg/)
  assert.match(result.html, /alt="A"/)
  assert.match(result.html, /alt="B"/)
  assert.match(result.html, /href="\/wiki-page"/)
  assert.match(result.html, /href="http:\/\/example\.com"[^>]*target="_blank"/)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])

  const empty = await render('[[gallery]]\n[[/gallery]]')
  assert.equal(empty.html, '<div class="gallery"></div>')
  assert.ok(empty.warnings.some(warning => warning.rule === 'block-gallery' && warning.kind === 'not-supported-mode'))
  assert.deepEqual(empty.conformance, [])
})

test('FIX-006: gallery list rejects URL sources and gallery inside code stays literal', async () => {
  const url = await render('[[gallery]]\n: http://example.com/a.jpg alt="A"\n[[/gallery]]')
  assert.equal(url.html, '<div class="gallery"></div>')
  const warning = url.warnings.find(item => item.rule === 'block-gallery' && item.kind === 'block-malformed-arguments')
  assert.ok(warning)
  assert.deepEqual(url.conformance, [])

  const code = await render('[[code]]\n[[gallery]]\n: a.png\n[[/gallery]]\n[[/code]]')
  assert.ok(code.html.includes('[[gallery]]'))
  assert.ok(code.html.includes(': a.png'))
  assert.equal(code.html.includes('class="gallery"'), false)
})
