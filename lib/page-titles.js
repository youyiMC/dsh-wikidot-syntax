/**
 * Resolve the adapter-only page-title gap for empty internal link labels.
 *
 * ftml's parser knows that `[[[some page|]]]` wants the target page title,
 * but the renderer has no site lookup. Callers may provide a pageTitles map;
 * this module applies those titles to both the HTML and the returned AST.
 */
function escapeHtmlText(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function titleForLink(link, pageTitles) {
  if (link?.type !== 'page' || typeof link.link?.page !== 'string') return undefined
  const page = link.link.page
  const site = typeof link.link.site === 'string' ? link.link.site : 'wikidot'
  const candidates = [`${site}/${page}`, `${site}:${page}`, page]
  for (const candidate of candidates) {
    if (Object.hasOwn(pageTitles, candidate) && typeof pageTitles[candidate] === 'string') {
      return { site, page, title: pageTitles[candidate] }
    }
  }
  return undefined
}

export function applyPageTitles(ast, html, pageTitles) {
  if (pageTitles === undefined) return html
  let updatedHtml = html
  const visit = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node.element === 'link' && node.data?.label === 'page') {
      const resolved = titleForLink(node.data, pageTitles)
      if (resolved !== undefined) {
        node.data.label = { text: resolved.title }
        const placeholder = `TODO: actual title (${resolved.site} ${resolved.page})`
        updatedHtml = updatedHtml.split(placeholder).join(escapeHtmlText(resolved.title))
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') visit(value)
    }
  }
  visit(ast)
  return updatedHtml
}

export function countUnresolvedPageLabels(ast) {
  let count = 0
  const visit = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node.element === 'link' && node.data?.label === 'page') count += 1
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') visit(value)
    }
  }
  visit(ast)
  return count
}
