const MARK = /^\s*(?:\d+[.)]|[-*])\s+/

/** The list under the "Requirements" heading of a feature doc, each with its line number in the doc. */
export function requirementLines(doc: string): { at: number; text: string }[] {
  const lines = doc.split('\n')
  const head = lines.findIndex((line) => /^#*\s*requirements:?\s*$/i.test(line.trim()))
  const found: { at: number; text: string }[] = []
  for (let at = head + 1; head >= 0 && at < lines.length; at++) {
    const line = lines[at]!
    if (MARK.test(line)) found.push({ at, text: line.replace(MARK, '').trim() })
    else if (line.trim()) break
  }
  return found
}
