import { readFileSync } from 'node:fs'

const HTML_ENTITIES = JSON.parse(
  readFileSync(new URL('./html-entities.json', import.meta.url), 'utf8'),
)

// Regions where wikitext syntax, including typography markers, must stay literal.
const PROTECTED_REGIONS =
  /(?<!@<)\[\[\s*(code|raw|html|math)\b[^\]]*\]\][\s\S]*?\[\[\s*\/\s*\1\s*\]\]|@@[\s\S]*?@@|\[!--[\s\S]*?--\]/gi

/**
 * Apply a line-aware rewrite only to unprotected source segments. Protected
 * blocks are copied verbatim.
 */
export function mapUnprotected(source, transform) {
  const pattern = new RegExp(PROTECTED_REGIONS.source, PROTECTED_REGIONS.flags)
  let output = ''
  let last = 0
  let match

  while ((match = pattern.exec(source)) !== null) {
    const gap = source.slice(last, match.index)
    output += transform(gap, last === 0 || source[last - 1] === '\n')
    output += match[0]
    last = pattern.lastIndex
  }

  output += transform(source.slice(last), last === 0 || source[last - 1] === '\n')
  return output
}

/**
 * ftml parses a line-leading `>>...<<` as nested blockquotes because the
 * blockquote rule runs before the angle-quote rule. An invisible comment makes
 * the tokenizer leave start-of-line mode, so the documented Wikidot guillemet
 * form renders correctly without adding visible output.
 */
export function prepareReverseGuillemets(source) {
  return mapUnprotected(source, (gap, startsAtLineStart) => {
    const lines = gap.split('\n')
    for (let index = 0; index < lines.length; index++) {
      const atSourceLineStart = index > 0 || startsAtLineStart
      const line = lines[index]
      // Restrict this to a whole-line reverse-quote shape. A genuine nested
      // blockquote may contain other angle-bracket markup, e.g. `>>quoted <<yes>>`,
      // and must not be silently rewritten.
      if (atSourceLineStart && /^>>[^<>\n]+<<[^<>\n]*$/.test(line)) {
        lines[index] = `[!-- --]${line}`
      }
    }
    return lines.join('\n')
  })
}

function chooseRawSentinels(source) {
  const candidates = []
  for (let code = 1; code < 32 && candidates.length < 3; code++) {
    if (code === 9 || code === 10 || code === 13) continue
    const char = String.fromCharCode(code)
    if (!source.includes(char)) candidates.push(char)
  }
  if (candidates.length < 3) throw new Error('unable to allocate raw-text placeholders')
  return { backtick: candidates[0], apostrophe: candidates[1], dot: candidates[2] }
}

function chooseControlSentinels(source, count) {
  const chosen = []
  for (let code = 1; code < 32 && chosen.length < count; code++) {
    if (code === 9 || code === 10 || code === 13) continue
    const char = String.fromCharCode(code)
    if (!source.includes(char)) chosen.push(char)
  }
  if (chosen.length < count) throw new Error('unable to allocate entity-decoding placeholders')
  return chosen
}

export function decodeHtmlEntities(text) {
  return text.replace(
    /&(#(?:[xX][0-9a-fA-F]+|\d+)|[A-Za-z][A-Za-z0-9]+);/g,
    (whole, body) => {
      if (body[0] === '#') {
        const hex = body[1] === 'x' || body[1] === 'X'
        const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10)
        if (!Number.isFinite(code) || code < 0 || code > 0x10FFFF || (code >= 0xD800 && code <= 0xDFFF)) {
          return whole
        }
        return String.fromCodePoint(code)
      }
      return Object.hasOwn(HTML_ENTITIES, body) ? HTML_ENTITIES[body] : whole
    },
  )
}

/**
 * Wikidot's Universal Escaping form @<...>@ decodes HTML entities and then
 * displays the result literally. ftml treats @<...>@ as plain Raw (without
 * decoding), so rewrite those spans to @@...@@ with protected decoded text.
 */
export function prepareUniversalEscaping(source) {
  const spans = []
  mapUnprotected(source, (gap) => {
    gap.replace(/@<([^\n]*?)>@/g, (_whole, body) => {
      spans.push(decodeHtmlEntities(body))
      return _whole
    })
    return gap
  })
  if (spans.length === 0) return { source, changed: false, sentinels: null }

  const forbidden = source + spans.join('')
  const [at, newline, carriageReturn, tab] = chooseControlSentinels(forbidden, 4)
  const sentinels = { at, newline, carriageReturn, tab }
  const replacements = new Map([
    ['@', at],
    ['\n', newline],
    ['\r', carriageReturn],
    ['\t', tab],
  ])
  const transformed = mapUnprotected(source, gap => gap.replace(
    /@<([^\n]*?)>@/g,
    (_whole, body) => {
      const decoded = decodeHtmlEntities(body)
      const protectedBody = [...decoded].map(char => replacements.get(char) ?? char).join('')
      return `@@${protectedBody}@@`
    },
  ))
  return { source: transformed, changed: true, sentinels }
}

function restoreUniversalValue(value, sentinels) {
  if (typeof value === 'string') {
    return value
      .split(sentinels.at).join('@')
      .split(sentinels.newline).join('\n')
      .split(sentinels.carriageReturn).join('\r')
      .split(sentinels.tab).join('\t')
  }
  if (Array.isArray(value)) return value.map(item => restoreUniversalValue(item, sentinels))
  if (value !== null && typeof value === 'object') {
    const restored = {}
    for (const [key, item] of Object.entries(value)) restored[key] = restoreUniversalValue(item, sentinels)
    return restored
  }
  return value
}

export function restoreUniversalEscapingHtml(html, sentinels) {
  return restoreUniversalValue(html, sentinels)
}

export function restoreUniversalEscapingAst(ast, sentinels) {
  return restoreUniversalValue(ast, sentinels)
}

/**
 * ftml runs typography preprocessing before raw-text extraction, which turns
 * backtick quote markers or ellipses inside @@...@@ into typographic glyphs.
 * Wikidot's classic parser extracts Raw before Typography, so the literal span
 * must keep its source characters. Replace the affected characters with
 * one-byte placeholders (preserving warning offsets), then restore after parse.
 */
export function protectRawTypography(source) {
  const sentinels = chooseRawSentinels(source)
  let changed = false
  const protectedSource = source.replace(/@@[^\n]*?@@/g, (span) => {
    const body = span.slice(2, -2).replace(/[`'.]/g, (char) => {
      changed = true
      if (char === '`') return sentinels.backtick
      if (char === "'") return sentinels.apostrophe
      return sentinels.dot
    })
    return `@@${body}@@`
  })
  return { source: changed ? protectedSource : source, sentinels, changed }
}

export function restoreRawTypographyHtml(html, sentinels) {
  return html
    .split(sentinels.backtick).join('`')
    .split(sentinels.apostrophe).join('&#39;')
    .split(sentinels.dot).join('.')
}

function restoreValue(value, sentinels) {
  if (typeof value === 'string') {
    return value
      .split(sentinels.backtick).join('`')
      .split(sentinels.apostrophe).join("'")
      .split(sentinels.dot).join('.')
  }
  if (Array.isArray(value)) return value.map(item => restoreValue(item, sentinels))
  if (value !== null && typeof value === 'object') {
    const restored = {}
    for (const [key, item] of Object.entries(value)) restored[key] = restoreValue(item, sentinels)
    return restored
  }
  return value
}

export function restoreRawTypographyAst(ast, sentinels) {
  return restoreValue(ast, sentinels)
}

/**
 * Count double-hyphen runs that ftml will turn into an em dash even though the
 * documented form requires spaces on both sides. A tiny stack mirrors the
 * unmatched `--` delimiter behavior of ftml's dash-strikethrough rule.
 */
export function countIncludeTags(source) {
  let total = 0
  mapUnprotected(source.replace(/\r\n?/g, '\n'), (gap) => {
    total += [...gap.matchAll(/\[\[\s*include\b/gim)].length
    return gap
  })
  return total
}

export function countIftags(source) {
  let total = 0
  mapUnprotected(source.replace(/\r\n?/g, '\n'), (gap) => {
    total += [...gap.matchAll(/\[\[\s*iftags\b[^\]]*\]\]/gim)].length
    return gap
  })
  return total
}
