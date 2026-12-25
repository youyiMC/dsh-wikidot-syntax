/**
 * Adapter projection for the avatar placeholder emitted by ftml.
 *
 * ftml cannot query user records/avatars. Callers may supply a
 * `userAvatars` map (username or slug -> image URL) and this module swaps
 * only the placeholder `src` inside `*user` avatarhover spans.
 */
function normalizeUser(value) {
  return value.trim().toLowerCase().replace(/\s+/g, '-')
}

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function userNamesInRenderOrder(ast) {
  const names = []
  const visit = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node.element === 'user' && node.data?.['show-avatar'] === true && typeof node.data.name === 'string') {
      names.push(node.data.name)
    }
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') visit(value)
    }
  }
  visit(ast)
  return names
}

export function applyUserAvatars(ast, html, userAvatars) {
  if (userAvatars === undefined) return html
  const byUser = new Map(
    Object.entries(userAvatars)
      .filter(([, url]) => typeof url === 'string' && url.length > 0)
      .map(([user, url]) => [normalizeUser(user), url]),
  )
  if (byUser.size === 0) return html

  const names = userNamesInRenderOrder(ast)
  let index = 0
  return html.replace(
    /<span class="printuser avatarhover">[\s\S]*?<\/span>/g,
    (block) => {
      const renderedIndex = index
      index += 1
      const name = names[renderedIndex]
      if (name === undefined) return block
      const url = byUser.get(normalizeUser(name))
      if (url === undefined) return block
      return block.replace(
        /src="data:image\/png;base64,[^"]*"/,
        `src="${escapeAttribute(url)}"`,
      )
    },
  )
}
