/**
 * Add human/AI-friendly locations to ftml's byte-span warnings.
 *
 * ftml reports half-open byte spans into the preprocessed text it parsed.
 * JavaScript strings are UTF-16, so line starts are computed on the UTF-8
 * bytes directly. Lines and columns are 1-based; columns count Unicode code
 * points, not UTF-16 code units or bytes.
 */
export function attachWarningLocations(warnings, source) {
  const bytes = Buffer.from(source, 'utf8')
  const lineStarts = [0]
  for (let index = 0; index < bytes.length; index += 1) {
    if (bytes[index] === 0x0a) lineStarts.push(index + 1)
  }

  const locate = (span) => {
    const rawStart = Array.isArray(span) ? span[0] : 0
    const start = Number.isInteger(rawStart)
      ? Math.max(0, Math.min(rawStart, bytes.length))
      : 0

    let low = 0
    let high = lineStarts.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if (lineStarts[middle] <= start) low = middle
      else high = middle - 1
    }

    const prefix = bytes.subarray(lineStarts[low], start).toString('utf8')
    return { line: low + 1, column: [...prefix].length + 1 }
  }

  return warnings.map((warning) => ({ ...warning, ...locate(warning?.span) }))
}
