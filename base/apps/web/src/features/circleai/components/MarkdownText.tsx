import type { ReactNode } from 'react'

const MARKS = /(\*\*[^*]+\*\*|~~[^~]+~~|<u>[^<]+<\/u>|_[^_]+_|`[^`]+`|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\$[^$]+\$)/g

// An image address that cannot run script: web or same-site only.
const BULLET = /^(\s*)[-*] (.*)$/
const NUMBER = /^(\s*)\d+\. (.*)$/
const safeUrl = (url: string) => /^(https?:\/\/|\/)/.test(url)

function inline(text: string): ReactNode[] {
  return text.split(MARKS).map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{inline(part.slice(2, -2))}</strong>
    if (/^~~[^~]+~~$/.test(part)) return <s key={index}>{inline(part.slice(2, -2))}</s>
    if (/^<u>[^<]+<\/u>$/.test(part)) return <u key={index}>{inline(part.slice(3, -4))}</u>
    if (/^_[^_]+_$/.test(part)) return <em key={index}>{inline(part.slice(1, -1))}</em>
    if (/^`[^`]+`$/.test(part)) return <code key={index} className="rounded-sm bg-sunken px-1">{part.slice(1, -1)}</code>
    if (/^\$[^$]+\$$/.test(part)) return <code key={index} className="rounded-sm bg-sunken px-1 italic">{part.slice(1, -1)}</code>
    const image = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(part)
    if (image) {
      return safeUrl(image[2]) ? (
        <img key={index} src={image[2]} alt={image[1]} className="my-1 inline-block max-h-64 max-w-full rounded-md" />
      ) : (
        image[1]
      )
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) return <a key={index} href={link[2]} className="text-primary underline" onClick={(event) => event.stopPropagation()}>{link[1]}</a>
    return part
  })
}

const CHECK = /^\[([ x])\] (.*)$/

/** Items with an indent level become nested lists; "[ ]" and "[x]" items keep their box. */
function ListNode({ items, ordered }: { items: { level: number; text: string }[]; ordered: boolean }) {
  const build = (from: number, level: number): [ReactNode, number] => {
    const rows: ReactNode[] = []
    let at = from
    while (at < items.length && items[at].level >= level) {
      const item = items[at++]
      const check = CHECK.exec(item.text)
      let nested: ReactNode = null
      if (at < items.length && items[at].level > item.level) [nested, at] = build(at, items[at].level)
      rows.push(
        <li key={at} className={check ? 'list-none' : undefined}>
          {check ? <input type="checkbox" readOnly checked={check[1] === 'x'} aria-label={check[2]} className="mr-1.5 align-middle" /> : null}
          {inline(check ? check[2] : item.text)}
          {nested}
        </li>,
      )
    }
    const Tag = ordered ? 'ol' : 'ul'
    return [<Tag key={from} className={`ml-4 ${ordered ? 'list-decimal' : level ? 'list-circle' : 'list-disc'}`}>{rows}</Tag>, at]
  }
  return build(0, items[0].level)[0]
}

const HEADING_SIZE = ['text-panel', 'text-xl', 'text-lg']
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, '|'))
const isRule = (line = '') => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(line.trim())

/**
 * Short markdown as read-only text: headings, bullets, numbers, quotes, code blocks, tables and inline marks
 * (bold, italic, strike, underline, code, math, links, images). Lines are spans, so it fits inside a button.
 */
export function MarkdownText({ text }: { text: string }) {
  const lines = text.split('\n')
  const out: ReactNode[] = []
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at]
    if (line.trimStart().startsWith('```')) {
      const code: string[] = []
      for (at++; at < lines.length && !lines[at].trimStart().startsWith('```'); at++) code.push(lines[at])
      out.push(<span key={at} className="block whitespace-pre-wrap rounded-sm bg-sunken px-2 py-1 font-mono text-sm">{code.join('\n')}</span>)
      continue
    }
    if (line.trim().startsWith('|') && isRule(lines[at + 1])) {
      const head = cells(line)
      const rows: string[][] = []
      for (at += 2; at < lines.length && lines[at].trim().startsWith('|'); at++) rows.push(cells(lines[at]))
      at--
      out.push(
        <span key={at} className="block overflow-x-auto">
          <table className="border-collapse text-sm">
            <thead>
              <tr>{head.map((cell, i) => <th key={i} className="min-w-24 border border-border px-2 py-1 text-left font-medium">{inline(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, r) => <tr key={r}>{head.map((_, i) => <td key={i} className="min-w-24 border border-border px-2 py-1">{inline(row[i] ?? '')}</td>)}</tr>)}
            </tbody>
          </table>
        </span>,
      )
      continue
    }
    if (!line.trim()) continue
    const bullet = BULLET.exec(line)
    const number = NUMBER.exec(line)
    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    const quote = /^>\s?(.*)$/.exec(line)
    if (bullet || number) {
      const items: { level: number; text: string }[] = []
      const re = bullet ? BULLET : NUMBER
      for (; at < lines.length; at++) {
        const found = re.exec(lines[at])
        if (!found) break
        items.push({ level: Math.floor(found[1].replace(/\t/g, '  ').length / 2), text: found[2] })
      }
      at--
      out.push(<ListNode key={at} items={items} ordered={!bullet} />)
      continue
    }
    out.push(
      <span
        key={at}
        className={`block ${heading ? `${HEADING_SIZE[Math.min(heading[1].length, 3) - 1]} font-semibold` : ''} ${quote ? 'border-l-2 border-border pl-2' : ''}`}
      >
        {inline(heading ? heading[2] : quote ? quote[1] : line)}
      </span>,
    )
  }
  return out.length > 1 ? <div className="flex flex-col gap-1">{out}</div> : <>{out}</>
}
