/**
 * Adapter for image sources that need site data the local parser cannot know:
 * :first (first image attachment on a page) and flickr:<photo-id>.
 *
 * Callers may provide `imageSources` mapping the exact source token to a
 * concrete image URL. The projection updates both the AST and the rendered
 * <img> src, and leaves unmapped special sources unchanged for the
 * conformance warning.
 */
const SPECIAL_SOURCE = /^(?::first|flickr:)/
const RESIZE_SIZES = ['square', 'thumbnail', 'small', 'medium']

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function lookup(imageSources, token) {
  if (Object.hasOwn(imageSources, token)) return imageSources[token]
  if (token === ':first' && Object.hasOwn(imageSources, 'first')) return imageSources.first
  return undefined
}

/** True when this AST image source still needs site data to resolve. */
export function isUnresolvedSpecialImage(node) {
  return node?.element === 'image'
    && node.data?.source?.type === 'file1'
    && SPECIAL_SOURCE.test(node.data.source.data?.file ?? '')
}

export function applySpecialImageSources(ast, html, imageSources) {
  if (imageSources === undefined) return html
  const replacements = new Map()
  const visit = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    if (node.element === 'image' && node.data?.source?.type === 'file1') {
      const token = node.data.source.data?.file
      const url = typeof token === 'string' ? lookup(imageSources, token) : undefined
      if (typeof url === 'string' && url.length > 0) {
        replaceHtmlSource(html, replacements, token, url)
        node.data.source = { type: 'url', data: url }
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') visit(value)
    }
  }
  visit(ast)
  let updated = html
  for (const [original, replacement] of replacements) {
    updated = updated.replaceAll(original, replacement)
  }
  return updated
}

function replaceHtmlSource(html, replacements, token, url) {
  const prefix = 'https://wikidot.wjfiles.com/local--'
  const page = 'wikidot-syntax-check'
  const escaped = escapeAttribute(url)
  replacements.set(`${prefix}files/${page}/${token}`, escaped)
  for (const size of RESIZE_SIZES) {
    replacements.set(`${prefix}resized-images/${page}/${token}/${size}.jpg`, escaped)
  }
  return html
}
