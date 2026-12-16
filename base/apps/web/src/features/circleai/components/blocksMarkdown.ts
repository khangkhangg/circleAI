type Node = Record<string, unknown>

function inline(content: unknown): string {
  if (!Array.isArray(content)) return ''
  return content.map((item: Node) => {
    if (item.type === 'link') return `[${inline(item.content)}](${String(item.href ?? '')})`
    const raw = typeof item.text === 'string' ? item.text : ''
    const styles = (item.styles ?? {}) as Record<string, boolean>
    if (!raw) return ''
    let out = raw
    if (styles.code) out = `\`${out}\``
    if (styles.bold) out = `**${out}**`
    if (styles.italic) out = `_${out}_`
    if (styles.strike) out = `~~${out}~~`
    return out
  }).join('')
}

function lines(blocks: readonly unknown[], depth: number): string[] {
  const out: string[] = []
  let number = 0
  for (const value of blocks) {
    const block = value as Node
    const props = (block.props ?? {}) as Record<string, unknown>
    const pad = '  '.repeat(depth)
    const body = inline(block.content)
    number = block.type === 'numberedListItem' ? number + 1 : 0
    const children = Array.isArray(block.children) ? lines(block.children, depth + 1) : []
    switch (block.type) {
      case 'heading': out.push(`${'#'.repeat(Number(props.level) || 1)} ${body}`); break
      case 'bulletListItem': out.push(`${pad}- ${body}`, ...children); continue
      case 'numberedListItem': out.push(`${pad}${number}. ${body}`, ...children); continue
      case 'checkListItem': out.push(`${pad}- [${props.checked ? 'x' : ' '}] ${body}`, ...children); continue
      case 'quote': out.push(`> ${body}`); break
      case 'codeBlock': out.push(`\`\`\`${String(props.language ?? '')}\n${body}\n\`\`\``); break
      default: if (body) out.push(body)
    }
    out.push(...children)
  }
  return out
}

/** Editor blocks as markdown, the text the plain-text fields store (lists stay tight, other blocks are blank-line separated). */
export function blocksToMarkdown(blocks: readonly unknown[]): string {
  const list = (type: unknown) => type === 'bulletListItem' || type === 'numberedListItem' || type === 'checkListItem'
  const rows = lines(blocks, 0)
  const flat = blocks as Node[]
  // tight lists: join list lines with a newline, other blocks with a blank line
  let text = ''
  let previous: unknown
  let at = 0
  for (const block of flat) {
    const count = lines([block], 0).length
    const part = rows.slice(at, at + count).join('\n')
    at += count
    if (!part) continue
    text += text ? (list(block.type) && block.type === previous ? '\n' : '\n\n') + part : part
    previous = block.type
  }
  return text
}
