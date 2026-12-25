import { countIftags, countIncludeTags } from './source.js'
import { countUnresolvedPageLabels } from './page-titles.js'
import { isUnresolvedSpecialImage } from './special-images.js'

export const CONFORMANCE_SCOPE =
  'Links gaps, Images gaps, HTML-block iframe placeholder, undefined Math equation labels, Include tags, Iftag condition gaps'

/**
 * Check constructs whose official syntax is stricter than ftml's permissive
 * rendering. This reads the parsed ftml AST, so markup inside code/comments is
 * not reported by mistake.
 */
export function findConformanceIssues(ast, source = '', tagsProvided = false, includesProvided = false, htmlBlocksMode = 'placeholder') {
  const values = new Map()
  const equationLabels = new Set()
  const collectEquationLabels = (node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) collectEquationLabels(item)
      return
    }
    if (node.element === 'math' && typeof node.data?.name === 'string' && node.data.name.length > 0) {
      equationLabels.add(node.data.name)
    }
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') collectEquationLabels(value)
    }
  }
  collectEquationLabels(ast)
  const unresolvedPageLabels = countUnresolvedPageLabels(ast)
  let unresolvedSpecialImages = 0
  const stack = [ast]

  while (stack.length > 0) {
    const node = stack.pop()
    if (node === null || typeof node !== 'object') continue

    if (Array.isArray(node)) {
      for (let index = node.length - 1; index >= 0; index--) stack.push(node[index])
      continue
    }

    if (node.element === 'html') {
      const rule = htmlBlocksMode === 'sandbox' ? 'sandboxed-preview' : 'iframe-placeholder'
      const key = `html-blocks|${rule}|---`
      const seen = values.get(key)
      if (seen) {
        seen.occurrences += 1
      } else {
        values.set(key, {
          chapter: 'html-blocks',
          rule,
          value: '<iframe>',
          occurrences: 1,
          message:
            htmlBlocksMode === 'sandbox'
              ? 'The raw HTML/embed block is rendered as an opaque-origin sandboxed iframe srcdoc (allow-scripts, no allow-same-origin). This is a local preview, not Wikidot hosted iframe execution: relative URLs, site CSS/JS, popups, downloads, and same-origin access may differ or be blocked.'
              : 'ftml renders an HTML block as an empty placeholder iframe (src="https://example.com/"). The raw contents are present in the AST, but not in the rendered iframe. Pass htmlBlocks:"sandbox" for a local sandboxed srcdoc preview; Wikidot site hosting uses a per-block URL with class="html-block-iframe".',
        })
      }
    }

    if (isUnresolvedSpecialImage(node)) {
      unresolvedSpecialImages += 1
    }

    if (node.element === 'equation-reference') {
      const name = typeof node.data === 'string' ? node.data : ''
      if (equationLabels.has(name)) continue
      const key = 'math|equation-reference-not-resolved|---'
      const seen = values.get(key)
      if (seen) seen.occurrences += 1
      else values.set(key, {
        chapter: 'math', rule: 'equation-reference-not-resolved', value: `[[eref ${name}]]`, occurrences: 1,
        message: 'This equation label is not defined by any [[math label]] block in the document, so ftml keeps the literal label in the reference marker. Check the label spelling or add the missing labeled equation.',
      })
    }

    for (const [key, value] of Object.entries(node)) {
      if (key !== 'attributes' && value !== null && typeof value === 'object') stack.push(value)
    }
  }

  if (unresolvedPageLabels > 0) {
    values.set('links|empty-link-label-title-unavailable|[[[some page|]]]', {
      chapter: 'links', rule: 'empty-link-label-title-unavailable', value: '[[[some page|]]]', occurrences: unresolvedPageLabels,
      message: 'The documented empty-label internal link needs the target page title, but ftml has no site title lookup and keeps a TODO placeholder for this link. Supply the title in the pageTitles argument or use an explicit label.',
    })
  }
  if (unresolvedSpecialImages > 0) {
    values.set('images|special-sources-not-resolved|---', {
      chapter: 'images', rule: 'special-sources-not-resolved', value: ':first / flickr:', occurrences: unresolvedSpecialImages,
      message: 'These :first or flickr: image sources are still unresolved. Pass their concrete image URLs in the imageSources argument (for example {":first":"attachment.jpg","flickr:83001279":"https://..."}); otherwise the parser treats them as attachment paths.',
    })
  }

  const includeCount = countIncludeTags(source)
  if (includeCount > 0 && !includesProvided) {
    values.set('include|not-resolved|---', {
      chapter: 'include', rule: 'not-resolved', value: '[[include page]]', occurrences: includeCount,
      message: 'ftml does not fetch or insert included pages while includes is omitted; [[include]] stays literal text, parameters/variables are not substituted, and parser warnings report invalid-include. Pass the includes map to expand caller-provided page content.',
    })
  }

  const iftagCount = countIftags(source)
  if (iftagCount > 0 && !tagsProvided) {
    values.set('iftags|page-tags-unavailable|---', {
      chapter: 'iftags', rule: 'page-tags-unavailable', value: '[[iftags ...]]', occurrences: iftagCount,
      message: 'wikidot_render evaluates [[iftags]] against an empty page tag set because tags was omitted. Positive/no-modifier tag conditions are therefore false and solely negative conditions are true; pass the page tags via the tags argument for accurate evaluation.',
    })
  }

  return [...values.values()]
}
