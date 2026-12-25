/**
 * Project ftml parse-warning kinds into short, failure-driven re-anchor hints.
 *
 * This is not a second grammar specification. Hints only tell an AI how to
 * inspect/repair the construct that ftml already rejected; authoritative
 * syntax details stay in the ftml kernel and the audited reference guides.
 */
const KIND_GUIDANCE = {
  'recursion-depth-exceeded': {
    id: 'nesting-depth',
    hint: 'Nesting exceeded ftml\'s recursion limit. Reduce nesting depth or split the content into simpler constructs.',
  },
  'end-of-input': {
    id: 'close-open-construct',
    hint: 'Input ended while a construct was still open. Check that paired delimiters (blocks, links, quotes, formatting) are closed.',
  },
  'no-rules-match': {
    id: 'literal-fallback',
    hint: 'This token sequence matched no syntax rule and fell back to literal text. Check delimiter pairing and whether the construct must start on its own line.',
  },
  'rule-failed': {
    id: 'syntax-rule-failed',
    hint: 'The syntax rule did not match, so text fell back or stayed partly literal. Check delimiters and spacing, then query the matching reference chapter.',
  },
  'not-supported-mode': {
    id: 'unsupported-mode',
    hint: 'This syntax is not supported in the current parsing mode; do not rely on it in this document type.',
  },
  'not-start-of-line': {
    id: 'start-of-line',
    hint: 'This construct must start on its own line. Move it after a line/paragraph break.',
  },
  'invalid-include': {
    id: 'invalid-include',
    hint: 'The include block is malformed or could not be substituted. Check the include target/parameters; ftml does not fetch page contents by itself.',
  },
  'list-empty': {
    id: 'list-needs-item',
    hint: 'A list container is empty or lacks list items. Add items with the documented list prefix or remove the wrapper.',
  },
  'list-contains-non-item': {
    id: 'list-non-item',
    hint: 'A list contains content that is not a list item. Keep each item on its own line with the list prefix and matching indentation.',
  },
  'list-item-outside-list': {
    id: 'list-item-placement',
    hint: 'A list item was found outside a list. Put it on its own line in the intended list or remove the list marker.',
  },
  'list-depth-exceeded': {
    id: 'list-depth',
    hint: 'List nesting exceeded the allowed depth. Flatten or split the list.',
  },
  'table-contains-non-row': {
    id: 'table-non-row',
    hint: 'A table contains content that is not a table row. Rows begin and end with ||; remove unrelated text or move it outside the table.',
  },
  'table-row-contains-non-cell': {
    id: 'table-row-non-cell',
    hint: 'A table row contains content that is not a cell. Use doubled pipes || consistently for cell boundaries.',
  },
  'table-row-outside-table': {
    id: 'table-row-placement',
    hint: 'A table row appears outside a table. Put it on a line with the table syntax or remove stray || markers.',
  },
  'table-cell-outside-table': {
    id: 'table-cell-placement',
    hint: 'A table cell marker appears outside a table row. Check that || pairs form complete rows inside the table.',
  },
  'tabview-empty': {
    id: 'tabview-needs-tab',
    hint: 'A tab view has no tabs. Add documented [[tab ...]] children or remove the empty [[tabview]] wrapper.',
  },
  'tabview-contains-non-tab': {
    id: 'tabview-non-tab',
    hint: 'A tab view contains content that is not a tab. Keep only tab children directly inside [[tabview]].',
  },
  'tab-outside-tabview': {
    id: 'tab-placement',
    hint: 'A tab appears outside a tab view. Place [[tab]] blocks inside [[tabview]]...[[/tabview]].',
  },
  'footnotes-nested': {
    id: 'footnote-nesting',
    hint: 'Footnotes cannot be nested inside footnotes. Move the nested footnote outside the outer footnote.',
  },
  'blockquote-depth-exceeded': {
    id: 'blockquote-depth',
    hint: 'Block quote nesting exceeded the allowed depth. Flatten or split the quote.',
  },
  'ruby-text-outside-ruby': {
    id: 'ruby-text-placement',
    hint: 'Ruby text appears outside a ruby annotation. Use the documented ruby/annotation wrapper.',
  },
  'bibliography-contains-non-definition-list': {
    id: 'bibliography-content',
    hint: 'A bibliography block may contain only a definition list. Move unrelated content outside the bibliography.',
  },
  'no-such-block': {
    id: 'unknown-block',
    hint: 'The block name is not known to ftml. Check spelling/case and the official block name in the reference guide.',
  },
  'block-disallows-star': {
    id: 'block-no-star',
    hint: 'This block does not allow the * invocation form. Remove the star from the block tag.',
  },
  'block-disallows-score': {
    id: 'block-no-score',
    hint: 'This block does not allow the _ score invocation form. Remove the underscore from the block tag.',
  },
  'block-missing-name': {
    id: 'block-name-required',
    hint: 'The block/name or required target is missing. Check the block header after [[.',
  },
  'block-missing-close-brackets': {
    id: 'block-close-brackets',
    hint: 'A block header is missing its closing ]]. Check both the opening tag and its arguments.',
  },
  'block-malformed-arguments': {
    id: 'block-arguments',
    hint: 'Block arguments are malformed. Use documented key="value" quoting and only allowed attributes/values; check the block header and closing bracket.',
  },
  'block-missing-arguments': {
    id: 'block-required-arguments',
    hint: 'A block is missing a required target/argument. Check the block header against the reference chapter.',
  },
  'block-expected-end': {
    id: 'block-ending',
    hint: 'The block body was not structured as expected at this point. Check matching closing tags and block-specific body rules.',
  },
  'block-end-mismatch': {
    id: 'block-end-mismatch',
    hint: 'The closing block name does not match the opening block. Make pairs identical, for example [[note]]...[[/note]].',
  },
  'no-such-embed': {
    id: 'unknown-embed',
    hint: 'This embed name is not known to ftml. Check the documented embedding syntax.',
  },
  'no-such-module': {
    id: 'unknown-module',
    hint: 'This module name is not known to ftml. Check spelling and the documented module syntax.',
  },
  'module-missing-name': {
    id: 'module-name-required',
    hint: 'A module invocation is missing its module name. Check the opening triple-bracket tag.',
  },
  'no-such-page': {
    id: 'missing-page',
    hint: 'The referenced page could not be found for include/expansion. Supply the page through the integration layer or check its name.',
  },
  'no-such-variable': {
    id: 'missing-variable',
    hint: 'The referenced variable was not found or substituted. Check its name and the available include/page data.',
  },
  'invalid-url': {
    id: 'invalid-url',
    hint: 'The link URL target is invalid. Use an absolute URL, a leading / path, an anchor, or an official supported InterWiki form.',
  },
  'not-supported-inline': {
    id: 'block-must-be-own-line',
    hint: 'This block is only valid as a block on its own line(s), not inline inside text. Move it after a line break with proper closing tags.',
  },
}

const RULE_CHAPTERS = {
  bold: 'inline-formatting',
  italics: 'inline-formatting',
  underline: 'inline-formatting',
  superscript: 'inline-formatting',
  subscript: 'inline-formatting',
  strikethrough: 'inline-formatting',
  monospace: 'inline-formatting',
  span: 'inline-formatting',
  color: 'inline-formatting',
  size: 'text-size',
  'block-size': 'text-size',
  comment: 'comments',
  heading: 'headings',
  'table-of-contents': 'table-of-contents',
  'horizontal-rule': 'horizontal-rules',
  'ordered-list': 'lists',
  'unordered-list': 'lists',
  'definition-list': 'definition-lists',
  'block-quote': 'block-quotes',
  'block-collapsible': 'collapsible-blocks',
  'block-foldable': 'foldable-list',
  'link-single': 'links',
  'link-single-new-tab': 'links',
  'link-triple': 'links',
  'link-triple-new-tab': 'links',
  'link-anchor': 'links',
  email: 'links',
  image: 'images',
  gallery: 'images',
  'block-note': 'notes',
  'block-html': 'html-blocks',
  'block-code': 'code-blocks',
  table: 'tables',
  'table-row': 'tables',
  'table-cell': 'tables',
  'block-div': 'block-formatting-elements',
  'block-math': 'math',
  math: 'math',
  'equation-reference': 'math',
  footnote: 'footnotes',
  footnoteblock: 'footnotes',
  bibliography: 'bibliography',
  bibcite: 'bibliography',
  'block-date': 'date',
  'block-include': 'include',
  'block-embedvideo': 'embedding',
  'block-embedaudio': 'embedding',
  'block-iframe': 'embedding-code',
  'block-embed': 'embedding-code',
  'block-iftags': 'iftags',
  'block-file': 'attachment',
  'block-user': 'users',
  'block-social': 'social-bookmarking',
  'block-button': 'buttons',
  'block-set-tags': 'tag-buttons',
  'block-tabview': 'layout',
  tab: 'layout',
  raw: 'literal-text',
}

export function referenceChapterForRule(rule) {
  return typeof rule === 'string' ? RULE_CHAPTERS[rule] : undefined
}

export function reanchorForWarning(warning) {
  if (warning?.rule === 'block-code' && warning?.kind === 'block-malformed-arguments') {
    return {
      id: 'code-type-or-arguments',
      hint: 'Check the code block arguments/type. The documented type values are php, html, cpp, css, diff, dtd, java, javascript, perl, python, ruby, and xml; other types still render but produce this warning.',
      referenceChapter: 'code-blocks',
    }
  }
  if (warning?.rule === 'block-size' && warning?.kind === 'block-malformed-arguments') {
    return {
      id: 'text-size-value',
      hint: 'Use a documented size value: xx-small, x-small, small, medium, large, x-large, xx-large, smaller, larger, or a 1-5 character number with em or px or % (for example 150% or 12px). Invalid values fall back to literal text.',
      referenceChapter: 'text-size',
    }
  }
  const guidance = KIND_GUIDANCE[warning?.kind] ?? {
    id: 'parse-warning',
    hint: 'ftml reported a parse warning for this location. Check the source at the reported line/column and consult the matching reference chapter.',
  }
  const referenceChapter = referenceChapterForRule(warning?.rule)
  return referenceChapter === undefined ? { ...guidance } : { ...guidance, referenceChapter }
}

export function attachReanchorHints(warnings) {
  return warnings.map((warning) => ({
    ...warning,
    reanchor: reanchorForWarning(warning),
  }))
}
