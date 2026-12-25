/**
 * At most six high-frequency authoring rules for the soft-constraint layer.
 *
 * These are deliberately small: they catch common structural mistakes while
 * the ftml renderer and per-chapter reference remain the source of truth.
 */
export const QUICK_RULES = [
  {
    id: 'block-pairing',
    rule: 'Put block tags on their own lines and close each one with the matching [[/name]]; mismatched or inline blocks fall back to literal text.',
    referenceChapters: ['block-formatting-elements', 'notes', 'code-blocks'],
  },
  {
    id: 'table-syntax',
    rule: 'Start and end every table row with ||, and mark header cells with ||~ ... || (for example ||~ Name ||~ Value ||); keep one row per line.',
    referenceChapters: ['tables'],
  },
  {
    id: 'list-syntax',
    rule: 'Start each bullet or numbered item on its own line with * or # followed by a space; repeat the markers for nested levels.',
    referenceChapters: ['lists'],
  },
  {
    id: 'quote-spacing',
    rule: 'Use > followed by a space at the start of each quoted line; keep the space and use one line per quoted paragraph.',
    referenceChapters: ['block-quotes'],
  },
  {
    id: 'code-literal',
    rule: 'Code block contents are literal: do not rely on nested Wikidot markup or include expansion inside [[code]], and use only documented type values (php, html, cpp, css, diff, dtd, java, javascript, perl, python, ruby, xml).',
    referenceChapters: ['code-blocks', 'literal-text'],
  },
  {
    id: 'verify-before-finalize',
    rule: 'For uncertain or newly edited syntax, call wikidot_syntax_reference for the chapter, then wikidot_render; if a warning appears, fix the reported line/column using its reanchor hint and re-render before finalizing.',
    referenceChapters: [],
  },
]

export const QUICK_RULES_WORKFLOW =
  'Use these six rules as a preflight checklist, not as a complete grammar. '
  + 'Query wikidot_syntax_reference for authoritative chapter details, validate concrete source with wikidot_render, and follow the warning line/column plus reanchor hint until it is clean.'
