/**
 * Optional local preview for ftml HTML blocks / raw embed blocks.
 *
 * ftml deliberately delegates real hosting to the site runtime and renders a
 * placeholder iframe. With htmlBlocks:"sandbox", the plugin substitutes an
 * iframe srcdoc built from the AST html element contents. Scripts run only in
 * an opaque-origin sandbox (allow-scripts), never with same-origin access to
 * the surrounding DSH page.
 */
const PLACEHOLDER_IFRAME = /<iframe\b[^>]*\bsrc="https:\/\/example\.com\/?"[^>]*>(?:<\/iframe>)?/g

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function applyHtmlBlockRendering(ast, html, mode) {
  if (mode !== 'sandbox') return html
  const contents = []
  const visit = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node.element === 'html' && typeof node.data?.contents === 'string') {
      contents.push(node.data.contents)
    }
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') visit(value)
    }
  }
  visit(ast)
  if (contents.length === 0) return html

  let index = 0
  return html.replace(PLACEHOLDER_IFRAME, (placeholder) => {
    if (index >= contents.length) return placeholder
    const content = contents[index]
    index += 1
    return `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="${escapeAttribute(content)}"></iframe>`
  })
}
