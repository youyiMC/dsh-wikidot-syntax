import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { CONFORMANCE_SCOPE, findConformanceIssues } from './lib/conformance.js'
import { attachWarningLocations } from './lib/diagnostics.js'
import { applyPageTitles } from './lib/page-titles.js'
import { attachReanchorHints } from './lib/reanchor.js'
import { SYNTAX_GUIDES } from './lib/reference.js'
import { QUICK_RULES, QUICK_RULES_WORKFLOW } from './lib/quick-rules.js'
import { applyUserAvatars } from './lib/user-avatars.js'
import { applySpecialImageSources } from './lib/special-images.js'
import { applyHtmlBlockRendering } from './lib/html-blocks.js'
import {
  prepareReverseGuillemets,
  prepareUniversalEscaping,
  protectRawTypography,
  restoreRawTypographyAst,
  restoreRawTypographyHtml,
  restoreUniversalEscapingAst,
  restoreUniversalEscapingHtml,
} from './lib/source.js'

export const name = 'wikidot-syntax'
export const inject = ['tools']

const TOOL_NAME = 'wikidot_render'
const REFERENCE_TOOL_NAME = 'wikidot_syntax_reference'
const QUICK_RULES_TOOL_NAME = 'wikidot_quick_rules'
const MAX_OUTPUT_BYTES = 16 * 1024 * 1024
const BINARY_PATH = fileURLToPath(
  new URL(`./bin/wikidot-ftml${process.platform === 'win32' ? '.exe' : ''}`, import.meta.url),
)

const tool = {
  name: TOOL_NAME,
  description:
    'Parse and render Wikidot wikitext with ftml. Returns rendered HTML and any parser warnings; '
    + 'set includeAst to also return the ftml syntax tree. Parse warnings include 1-based line and column in the preprocessed text. Pass tags (an array of page tags) to evaluate [[iftags]] accurately; when omitted, an empty tag set is used and reported. Pass pageTitles (page reference to title map) to resolve empty-label internal links like [[[some page|]]]. Pass includes (page reference to wikitext map) to expand [[include]] blocks with caller-provided content. Pass userAvatars (username/slug to image URL map) to replace *user placeholder avatars. Pass imageSources (token to URL map for :first and flickr: sources) to resolve special image sources. htmlBlocks:"sandbox" renders raw html/embed contents in the returned HTML as an opaque sandboxed iframe (srcdoc, allow-scripts) instead of the placeholder; placeholder remains the default. The conformance field reports values or constructs rejected '
    + `by the audited documentation even when ftml is more permissive; it currently checks ${CONFORMANCE_SCOPE}. Use it to check formatting before `
    + 'writing Wikidot source. Audited syntax: Inline Formatting, Text Size, Paragraphs and newlines, Typography, Literal Text, Universal Escaping, Comments, Headings, Table of Contents, Horizontal Rules, Lists (including its three subchapters), Definition Lists, Block Quotes, Collapsible Blocks, Foldable List, Links, Images, Notes, HTML Blocks, Code Blocks, Tables (including both subchapters), Block Formatting Elements, Math, Footnotes, Bibliography, Date, Include, Embedding Media, Embedding Code, Iftags, Attached Files, Users, Social Bookmarking, Standalone Buttons, Tag-Update Buttons, and Layout Elements (Tab view); the HTML is ftml output '
    + 'and can differ from legacy Wikidot markup. A whole-line line-leading >>...<< reverse-quote pattern with no other angle brackets may get '
    + 'an invisible comment prepended; when adjusted, warnings offsets refer to the adjusted source and sourceAdjusted is true. '
    + 'Malformed constructs stay in warnings while parsing continues.',
  parameters: {
    type: 'object',
    properties: {
      wikitext: {
        type: 'string',
        description: 'Wikidot source to parse and render.',
      },
      includeAst: {
        type: 'boolean',
        description: 'Include the full ftml syntax tree as an ast object. Defaults to false.',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Page tags used to evaluate [[iftags]]. When omitted, the tool uses an empty tag set and reports that limitation in conformance.',
      },
      pageTitles: {
        type: 'object',
        additionalProperties: { type: 'string' },
        description: 'Optional map of target page to title for empty-label internal links like [[[some page|]]]. Keys may be "some-page", "site/some-page", or "site:some-page"; values are the displayed titles.',
      },
      includes: {
        type: 'object',
        additionalProperties: { type: 'string' },
        description: 'Optional map of included page reference to wikitext content. When non-empty, ftml expands matching [[include page]] blocks and substitutes their variables; missing pages remain visible literal includes with parser warnings.',
      },
      userAvatars: {
        type: 'object',
        additionalProperties: { type: 'string' },
        description: 'Optional map of username or user slug to avatar image URL for [[*user name]] avatarhover placeholders. Keys and names are normalised by lowercasing and replacing spaces with hyphens.',
      },
      imageSources: {
        type: 'object',
        additionalProperties: { type: 'string' },
        description: 'Optional map of special image source token (:first, flickr:83001279) to a resolved image URL. Matching image AST sources and HTML src values are replaced; unmapped tokens keep the placeholder and conformance warning.',
      },
      htmlBlocks: {
        type: 'string',
        enum: ['placeholder', 'sandbox'],
        description: 'HTML block/raw embed rendering mode. "placeholder" (default) keeps ftml empty example.com iframe; "sandbox" replaces it in the returned HTML with an opaque-origin iframe srcdoc containing the raw block contents (allow-scripts, no same-origin).',
      },
    },
    required: ['wikitext'],
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: {
        html: { type: 'string' },
        warnings: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              token: { type: 'string' },
              rule: { type: 'string' },
              span: {
                type: 'array',
                items: { type: 'integer' },
                description: 'Half-open [start, end] byte offsets into ftml’s preprocessed text.',
              },
              kind: { type: 'string' },
              line: { type: 'integer', description: '1-based line in the preprocessed text.' },
              column: { type: 'integer', description: '1-based Unicode code-point column in the preprocessed line.' },
              reanchor: {
                type: 'object',
                description: 'Short failure-driven repair hint projected from the ftml warning kind, with a matching reference chapter when known.',
                properties: {
                  id: { type: 'string' },
                  hint: { type: 'string' },
                  referenceChapter: { type: 'string' },
                },
                required: ['id', 'hint'],
                additionalProperties: false,
              },
            },
            required: ['token', 'rule', 'span', 'kind', 'line', 'column', 'reanchor'],
            additionalProperties: false,
          },
        },
        ast: { type: 'object', additionalProperties: true },
        sourceAdjusted: {
          type: 'boolean',
          description: 'True when an invisible comment was prepended for a line-leading reverse-quote pattern; warning spans refer to the adjusted source.',
        },
        entityEscapesDecoded: {
          type: 'boolean',
          description: 'True when documented @<...>@ entity escapes were decoded before ftml parsing; warning spans refer to the adjusted source.',
        },
        conformance: {
          type: 'array',
          description: `Documented-syntax findings from the current checks (${CONFORMANCE_SCOPE}).`,
          items: {
            type: 'object',
            properties: {
              chapter: { type: 'string' },
              rule: { type: 'string' },
              value: { type: 'string' },
              occurrences: { type: 'integer' },
              message: { type: 'string' },
            },
            required: ['chapter', 'rule', 'value', 'occurrences', 'message'],
            additionalProperties: false,
          },
        },
      },
      required: ['html', 'warnings', 'conformance'],
      additionalProperties: false,
    },
    render(_args, value) {
      const parts = [`HTML:\n${value.html}`]
      if (Object.hasOwn(value, 'ast')) parts.push(`AST:\n${JSON.stringify(value.ast, null, 2)}`)
      parts.push(value.warnings.length === 0
        ? 'Parse warnings: none'
        : `Parse warnings (span is [start, end] in bytes of preprocessed text; line/column are 1-based in that text):\n${JSON.stringify(value.warnings)}`)
      if (value.conformance.length > 0) {
        parts.push(`Documented syntax findings:\n${value.conformance
          .map(issue => `- [${issue.chapter}/${issue.rule}] ${issue.value} (x${issue.occurrences}): ${issue.message}`)
          .join('\n')}`)
      } else {
        parts.push(`Documented syntax findings: none (current checks cover ${CONFORMANCE_SCOPE})`)
      }
      if (value.sourceAdjusted === true) {
        parts.push(
          'Source note: an invisible comment was prepended before line-leading reverse-guillemet '
          + 'syntax; parse-warning spans refer to that adjusted source.',
        )
      }
      if (value.entityEscapesDecoded === true) {
        parts.push(
          'Source note: documented @<...>@ entity escapes were decoded to literal text before ftml '
          + 'parsing; parse-warning spans refer to the adjusted source.',
        )
      }
      return [{ type: 'text', text: parts.join('\n\n') }]
    },
  },
  host: 'independent',
  isConcurrencySafe: () => true,
  async execute(args, exec) {
    if (typeof args !== 'object' || args === null || Array.isArray(args)) {
      throw new TypeError('invalid arguments: expected an object')
    }
    if (typeof args.wikitext !== 'string') {
      throw new TypeError('invalid wikitext: expected a string')
    }
    if (args.includeAst !== undefined && typeof args.includeAst !== 'boolean') {
      throw new TypeError('invalid includeAst: expected a boolean')
    }
    if (args.tags !== undefined && (!Array.isArray(args.tags) || args.tags.some(tag => typeof tag !== 'string'))) {
      throw new TypeError('invalid tags: expected an array of strings')
    }
    if (args.pageTitles !== undefined && (typeof args.pageTitles !== 'object' || args.pageTitles === null || Array.isArray(args.pageTitles) || Object.values(args.pageTitles).some(title => typeof title !== 'string'))) {
      throw new TypeError('invalid pageTitles: expected an object mapping page references to strings')
    }
    if (args.includes !== undefined && (typeof args.includes !== 'object' || args.includes === null || Array.isArray(args.includes) || Object.values(args.includes).some(content => typeof content !== 'string'))) {
      throw new TypeError('invalid includes: expected an object mapping page references to wikitext strings')
    }
    if (args.userAvatars !== undefined && (typeof args.userAvatars !== 'object' || args.userAvatars === null || Array.isArray(args.userAvatars) || Object.values(args.userAvatars).some(url => typeof url !== 'string'))) {
      throw new TypeError('invalid userAvatars: expected an object mapping users to avatar URLs')
    }
    if (args.imageSources !== undefined && (typeof args.imageSources !== 'object' || args.imageSources === null || Array.isArray(args.imageSources) || Object.values(args.imageSources).some(url => typeof url !== 'string'))) {
      throw new TypeError('invalid imageSources: expected an object mapping special image source tokens to URLs')
    }
    if (args.htmlBlocks !== undefined && args.htmlBlocks !== 'placeholder' && args.htmlBlocks !== 'sandbox') {
      throw new TypeError('invalid htmlBlocks: expected "placeholder" or "sandbox"')
    }
    const unknown = Object.keys(args).filter(key => !['wikitext', 'includeAst', 'tags', 'pageTitles', 'includes', 'userAvatars', 'imageSources', 'htmlBlocks'].includes(key))
    if (unknown.length > 0) {
      throw new TypeError(`unknown argument${unknown.length === 1 ? '' : 's'}: ${unknown.join(', ')}`)
    }

    const guillemetPrepared = prepareReverseGuillemets(args.wikitext)
    const universalPrepared = prepareUniversalEscaping(guillemetPrepared)
    const rawProtected = protectRawTypography(universalPrepared.source)
    const raw = await runFtml({ input: rawProtected.source, includeAst: true, tags: args.tags ?? [], includes: args.includes ?? {} }, exec.signal)
    const parsed = JSON.parse(raw)
    parsed.warnings = attachWarningLocations(parsed.warnings, rawProtected.source)
    parsed.warnings = attachReanchorHints(parsed.warnings)
    if (rawProtected.changed) {
      parsed.html = restoreRawTypographyHtml(parsed.html, rawProtected.sentinels)
      parsed.ast = restoreRawTypographyAst(parsed.ast, rawProtected.sentinels)
    }
    if (universalPrepared.changed) {
      parsed.html = restoreUniversalEscapingHtml(parsed.html, universalPrepared.sentinels)
      parsed.ast = restoreUniversalEscapingAst(parsed.ast, universalPrepared.sentinels)
    }
    if (args.pageTitles !== undefined) {
      parsed.html = applyPageTitles(parsed.ast, parsed.html, args.pageTitles)
    }
    if (args.userAvatars !== undefined) {
      parsed.html = applyUserAvatars(parsed.ast, parsed.html, args.userAvatars)
    }
    if (args.imageSources !== undefined) {
      parsed.html = applySpecialImageSources(parsed.ast, parsed.html, args.imageSources)
    }
    if (args.htmlBlocks === 'sandbox') {
      parsed.html = applyHtmlBlockRendering(parsed.ast, parsed.html, args.htmlBlocks)
    }
    const { ast, ...rest } = parsed
    const result = { ...rest, conformance: findConformanceIssues(ast, args.wikitext, args.tags !== undefined, args.includes !== undefined, args.htmlBlocks ?? 'placeholder') }
    if (guillemetPrepared !== args.wikitext) result.sourceAdjusted = true
    if (universalPrepared.changed) result.entityEscapesDecoded = true
    if (args.includeAst === true) result.ast = ast
    return result
  },
}

const referenceTool = {
  name: REFERENCE_TOOL_NAME,
  description:
    'Get the verified Wikidot source syntax for one official documentation chapter before writing '
    + 'or reviewing wikitext. Currently inline-formatting, text-size, paragraphs-and-newline, typography, literal-text, universal-escaping, comments, headings, table-of-contents, horizontal-rules, lists, definition-lists, block-quotes, collapsible-blocks, foldable-list, links, images, notes, html-blocks, code-blocks, tables, block-formatting-elements, math, footnotes, bibliography, date, include, embedding, embedding-code, iftags, attachment, users, social-bookmarking, buttons, tag-buttons, and layout are audited. Returns authoring rules, '
    + 'examples, and known ftml rendering differences. Use wikidot_render to validate a concrete snippet.',
  parameters: {
    type: 'object',
    properties: {
      chapter: {
        type: 'string',
        enum: ['inline-formatting', 'text-size', 'paragraphs-and-newline', 'typography', 'literal-text', 'universal-escaping', 'comments', 'headings', 'table-of-contents', 'horizontal-rules', 'lists', 'definition-lists', 'block-quotes', 'collapsible-blocks', 'foldable-list', 'links', 'images', 'notes', 'html-blocks', 'code-blocks', 'tables', 'block-formatting-elements', 'math', 'footnotes', 'bibliography', 'date', 'include', 'embedding', 'embedding-code', 'iftags', 'attachment', 'users', 'social-bookmarking', 'buttons', 'tag-buttons', 'layout'],
        description: 'The verified documentation chapter to retrieve.',
      },
    },
    required: ['chapter'],
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: {
        chapter: { type: 'string' },
        source: { type: 'string' },
        guide: { type: 'string' },
      },
      required: ['chapter', 'source', 'guide'],
      additionalProperties: false,
    },
    render(_args, value) {
      return [{ type: 'text', text: value.guide }]
    },
  },
  host: 'independent',
  isConcurrencySafe: () => true,
  async execute(args, exec) {
    if (typeof args !== 'object' || args === null || Array.isArray(args)) {
      throw new TypeError('invalid arguments: expected an object')
    }
    if (typeof args.chapter !== 'string') {
      throw new TypeError('invalid chapter: expected a string')
    }
    const unknown = Object.keys(args).filter(key => key !== 'chapter')
    if (unknown.length > 0) {
      throw new TypeError(`unknown argument${unknown.length === 1 ? '' : 's'}: ${unknown.join(', ')}`)
    }
    const entry = SYNTAX_GUIDES[args.chapter]
    if (entry === undefined) {
      throw new RangeError(
        `chapter "${args.chapter}" is not in the verified reference; available: ${Object.keys(SYNTAX_GUIDES).join(', ')}`,
      )
    }
    return { chapter: args.chapter, ...entry }
  },
}

const quickRulesTool = {
  name: QUICK_RULES_TOOL_NAME,
  description:
    'Return the six high-frequency Wikidot authoring rules used as a soft checklist before writing. '
    + 'The rules are orientation only; query wikidot_syntax_reference for authoritative chapter details and validate concrete source with wikidot_render.',
  parameters: {
    type: 'object',
    properties: {},
    additionalProperties: false,
  },
  output: {
    schema: {
      type: 'object',
      properties: {
        rules: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              rule: { type: 'string' },
              referenceChapters: { type: 'array', items: { type: 'string' } },
            },
            required: ['id', 'rule', 'referenceChapters'],
            additionalProperties: false,
          },
        },
        workflow: { type: 'string' },
      },
      required: ['rules', 'workflow'],
      additionalProperties: false,
    },
    render(_args, value) {
      const lines = value.rules.map((item, index) =>
        `${index + 1}. [${item.id}] ${item.rule}${item.referenceChapters.length > 0 ? ` (reference: ${item.referenceChapters.join(', ')})` : ''}`)
      return [{ type: 'text', text: `${lines.join('\n')}\n\n${value.workflow}` }]
    },
  },
  host: 'independent',
  isConcurrencySafe: () => true,
  async execute(args, exec) {
    if (typeof args !== 'object' || args === null || Array.isArray(args)) {
      throw new TypeError('invalid arguments: expected an object')
    }
    const unknown = Object.keys(args)
    if (unknown.length > 0) {
      throw new TypeError(`unknown argument${unknown.length === 1 ? '' : 's'}: ${unknown.join(', ')}`)
    }
    return { rules: QUICK_RULES.map(item => ({ ...item, referenceChapters: [...item.referenceChapters] })), workflow: QUICK_RULES_WORKFLOW }
  },
}

function runFtml(payload, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn(BINARY_PATH, [], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
      signal,
    })
    let stdout = ''
    let stderr = ''
    let size = 0
    let overflow = false

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk) => {
      if (overflow) return
      size += Buffer.byteLength(chunk, 'utf8')
      if (size > MAX_OUTPUT_BYTES) {
        overflow = true
        child.kill()
        return
      }
      stdout += chunk
    })
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk
    })
    child.on('error', (error) => {
      if (error?.code === 'ENOENT') {
        reject(new Error(
          `ftml native helper is missing at ${BINARY_PATH}; build it with the plugin's native build command`,
        ))
        return
      }
      reject(error)
    })
    child.on('close', (code, closeSignal) => {
      if (overflow) {
        reject(new Error(`ftml produced more than ${MAX_OUTPUT_BYTES} bytes of output`))
        return
      }
      if (code !== 0) {
        const detail = stderr.trim() || `exit code ${code ?? closeSignal ?? 'unknown'}`
        reject(new Error(`ftml native helper failed: ${detail}`))
        return
      }
      try {
        const value = JSON.parse(stdout)
        if (typeof value !== 'object' || value === null
          || typeof value.html !== 'string' || !Array.isArray(value.warnings)) {
          throw new Error('unexpected response shape')
        }
        resolve(stdout)
      } catch (error) {
        reject(new Error(`ftml native helper returned invalid JSON: ${error.message}`))
      }
    })
    child.stdin.end(JSON.stringify(payload), 'utf8')
  })
}

export function apply(ctx) {
  ctx.tools.register(tool)
  ctx.tools.register(referenceTool)
  ctx.tools.register(quickRulesTool)
}
