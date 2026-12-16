import type { ReactNode } from 'react'

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g)
  return parts.map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (/^_[^_]+_$/.test(part)) return <em key={index}>{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part)) return <code key={index} className="rounded-sm bg-sunken px-1">{part.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) return <a key={index} href={link[2]} className="text-primary underline" onClick={(event) => event.stopPropagation()}>{link[1]}</a>
    return part
  })
}

/** Short markdown as read-only text: headings, bullets, numbers, quotes and inline marks. Lines are spans, so it fits inside a button. */
export function MarkdownText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').filter((line) => line.trim()).map((line, index) => {
        const bullet = /^\s*(?:- \[[ x]\] |- )(.*)$/.exec(line)
        const heading = /^#+\s+(.*)$/.exec(line)
        const quote = /^>\s?(.*)$/.exec(line)
        return (
          <span key={index} className={`block ${heading ? 'font-medium' : ''} ${quote ? 'border-l-2 border-border pl-2' : ''}`}>
            {bullet ? <>{'• '}{inline(bullet[1])}</> : inline(heading ? heading[1] : quote ? quote[1] : line)}
          </span>
        )
      })}
    </>
  )
}
