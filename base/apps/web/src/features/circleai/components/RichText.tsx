import type { ReactNode } from 'react'
import { CALLOUT_DEFAULT_EMOJI } from '@orbit/editor/schema'
import { t } from '@/features/circleai/i18n'
import { MarkdownText } from './MarkdownText'

type Node = Record<string, any>

const SAFE_HREF = /^(https?:\/\/|\/|mailto:)/i
const HEADING = ['text-xl', 'text-lg', 'text-base']

function inline(content: unknown): ReactNode {
  if (!Array.isArray(content)) return typeof content === 'string' ? content : null
  return content.map((item: Node, index) => {
    if (item.type === 'link') {
      const href = String(item.href ?? '')
      const label = inline(item.content)
      return SAFE_HREF.test(href) ? (
        <a key={index} href={href} className="text-primary underline" onClick={(event) => event.stopPropagation()}>{label}</a>
      ) : <span key={index}>{label}</span>
    }
    if (item.type === 'mention') return <span key={index} className="rounded-sm bg-primary/10 px-0.5 font-medium text-primary">@{item.props?.name ?? ''}</span>
    if (item.type === 'math') return <code key={index} className="rounded-sm bg-sunken px-1 italic">{item.props?.latex ?? ''}</code>
    const styles = (item.styles ?? {}) as Record<string, boolean>
    let out: ReactNode = typeof item.text === 'string' ? item.text : ''
    if (styles.code) out = <code className="rounded-sm bg-sunken px-1">{out}</code>
    if (styles.bold) out = <strong>{out}</strong>
    if (styles.italic) out = <em>{out}</em>
    if (styles.strike) out = <s>{out}</s>
    if (styles.underline) out = <u>{out}</u>
    return <span key={index}>{out}</span>
  })
}

function table(block: Node): ReactNode {
  const rows = (Array.isArray(block.content?.rows) ? block.content.rows : []) as { cells?: unknown[] }[]
  if (!rows.length) return null
  const cell = (value: unknown) => inline((value as Node)?.content ?? value)
  return (
    <span className="block overflow-x-auto">
      <table className="border-collapse text-sm">
        <thead>
          <tr>{(rows[0]!.cells ?? []).map((value, i) => <th key={i} className="min-w-24 border border-border px-2 py-1 text-left font-medium">{cell(value)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, r) => (
            <tr key={r}>{(row.cells ?? []).map((value, i) => <td key={i} className="min-w-24 border border-border px-2 py-1">{cell(value)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </span>
  )
}

function render(blocks: readonly unknown[]): ReactNode[] {
  const out: { list?: 'ul' | 'ol'; start?: number; el: ReactNode }[] = []
  blocks.forEach((value, at) => {
    const block = value as Node
    const props = (block.props ?? {}) as Record<string, any>
    const children = Array.isArray(block.children) && block.children.length
      ? <div className="ml-4 flex flex-col gap-1">{render(block.children)}</div> : null
    const body = inline(block.content)
    let node: ReactNode
    switch (block.type) {
      case 'heading': node = <span className={`block font-semibold ${HEADING[Math.min(Number(props.level) || 1, 3) - 1]}`}>{body}</span>; break
      case 'toggleListItem': node = <span className="block">{'• '}{body}</span>; break
      case 'bulletListItem': case 'numberedListItem': node = <span>{body}</span>; break
      case 'checkListItem': node = <span className="block"><input type="checkbox" checked={!!props.checked} readOnly aria-label={props.checked ? t('Done') : t('Not done')} className="mr-1.5 align-middle" />{body}</span>; break
      case 'quote': node = <span className="block border-l-2 border-border pl-2 text-muted-foreground">{body}</span>; break
      case 'codeBlock': node = <span className="block whitespace-pre-wrap rounded-md bg-sunken px-2 py-1 font-mono text-sm">{body}</span>; break
      case 'callout': node = <span className="flex gap-2 rounded-md bg-sunken px-2 py-1"><span aria-hidden>{props.emoji || CALLOUT_DEFAULT_EMOJI}</span><span>{body}</span></span>; break
      case 'table': node = table(block); break
      default: node = body ? <span className="block">{body}</span> : null
    }
    const list = block.type === 'bulletListItem' ? 'ul' : block.type === 'numberedListItem' ? 'ol' : undefined
    if (list) out.push({ list, start: Number(props.start) || undefined, el: <li key={at}>{node}{children}</li> })
    else if (node) out.push({ el: <div key={at} className="flex flex-col gap-1">{node}{children}</div> })
    else if (children) out.push({ el: <div key={at}>{children}</div> })
  })
  // Consecutive list items become one real list.
  const grouped: ReactNode[] = []
  for (let at = 0; at < out.length; at++) {
    const { list, start, el } = out[at]
    if (!list) { grouped.push(el); continue }
    const run = [el]
    while (out[at + 1]?.list === list) run.push(out[++at].el)
    const Tag = list
    grouped.push(<Tag key={at} start={list === 'ol' ? start : undefined} className={`ml-4 ${list === 'ul' ? 'list-disc' : 'list-decimal'}`}>{run}</Tag>)
  }
  return grouped
}

/** Saved editor blocks as read-only text, or the markdown copy when the record has no blocks. */
export function RichText({ blocks, text }: { blocks?: unknown; text: string }) {
  if (!Array.isArray(blocks) || !blocks.length) return <MarkdownText text={text} />
  return <div className="flex flex-col gap-1 text-sm">{render(blocks)}</div>
}
