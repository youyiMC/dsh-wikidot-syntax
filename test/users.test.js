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

test('user block renders a printuser link without an avatar', async () => {
  const result = await render('[[user michal frackowiak]]')
  assert.match(result.html, /^<p><span class="printuser"><a href="http:\/\/www\.wikidot\.com\/user:info\/michal-frackowiak" onclick="WIKIDOT\.page\.listeners\.userInfo\(0\); return false;">michal frackowiak<\/a><\/span><\/p>$/)
  assert.deepEqual(result.warnings, [])
  const user = result.ast.elements[0].data.elements[0]
  assert.equal(user.element, 'user')
  assert.equal(user.data.name, 'michal frackowiak')
  assert.equal(user.data['show-avatar'], false)
})

test('star user block renders avatarhover and a placeholder image plus name', async () => {
  const result = await render('[[*user michal frackowiak]]')
  assert.match(result.html, /<span class="printuser avatarhover">/)
  assert.match(result.html, /<img class="small" src="data:image\/png;base64,/)
  assert.match(result.html, />michal frackowiak<\/a>/)
  const user = result.ast.elements[0].data.elements[0]
  assert.equal(user.data['show-avatar'], true)
})

test('user blocks work inline inside surrounding text', async () => {
  const result = await render('Hello [[user alice]] and [[*user bob]]!')
  assert.match(result.html, /^<p>Hello <span class="printuser">.*<\/span> and <span class="printuser avatarhover">.*<\/span>!<\/p>$/)
})

test('user names with underscores are preserved and missing names warn', async () => {
  const named = await render('[[user john_doe]]')
  assert.match(named.html, />john_doe<\/a>/)
  assert.equal(named.ast.elements[0].data.elements[0].data.name, 'john_doe')
  for (const input of ['[[user]]', '[[*user]]']) {
    const result = await render(input)
    assert.match(result.html, /\[\[/)
    assert.ok(result.warnings.some(warning => warning.rule === 'block-user'))
  }
})

test('FIX-018: official hyphenated absolute profile slug; real avatar remains a placeholder', async () => {
  const result = await render('[[*user michal frackowiak]]')
  assert.equal(result.html.includes('https://www.wikidot.com/avatar.php'), false)
  assert.equal(result.html.includes('href="http://www.wikidot.com/user:info/michal-frackowiak"'), true)
  assert.equal(result.html.includes('href="/user:info/michal frackowiak"'), false)
  assert.equal(result.html.includes('data:image/png;base64,'), true)
  const underscored = await render('[[user john_doe]]')
  assert.match(underscored.html, /href="http:\/\/www\.wikidot\.com\/user:info\/john_doe"/)
  const upper = await render('[[user Michal Frackowiak]]')
  assert.match(upper.html, /href="http:\/\/www\.wikidot\.com\/user:info\/michal-frackowiak"/)
  assert.match(upper.html, />Michal Frackowiak<\/a>/)
})

test('FIX-019 adapter: userAvatars replaces only *user placeholder avatars and escapes URLs', async () => {
  const result = await tool.execute({
    wikitext: '[[user alice]] and [[*user michal frackowiak]] and [[*user John Doe]] and [[*user Bob Smith]]',
    includeAst: true,
    userAvatars: {
      'michal-frackowiak': 'https://example.com/avatar.png?v=1&size=small',
      'John Doe': 'https://example.com/john.jpg',
    },
  }, { signal })
  assert.match(result.html, /<img class="small" src="https:\/\/example\.com\/avatar\.png\?v=1&amp;size=small"[^>]*>/)
  assert.match(result.html, /src="https:\/\/example\.com\/john\.jpg"/)
  assert.match(result.html, /<img class="small" src="data:image\/png;base64,/)
  assert.equal(result.html.includes('src="https://example.com/avatar.png?v=1&size=small"'), false)
  assert.equal(result.html.includes('TODO: actual title'), false)
  assert.deepEqual(result.warnings, [])
  assert.deepEqual(result.conformance, [])
  assert.match(result.html, /<span class="printuser"><a /)

  const noAvatarUser = await tool.execute({
    wikitext: '[[user alice]]',
    userAvatars: { alice: 'https://example.com/alice.jpg' },
  }, { signal })
  assert.equal(noAvatarUser.html.includes('<img'), false)

  await assert.rejects(tool.execute({ wikitext: 'x', userAvatars: [] }, { signal }), /invalid userAvatars/)
  await assert.rejects(tool.execute({ wikitext: 'x', userAvatars: { alice: 3 } }, { signal }), /invalid userAvatars/)
})
