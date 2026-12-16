const waiting = new Map<string, string>()

/** The markdown a new page starts from; the editor takes it once the page has synced. */
export function startingMarkdown(pageId: string, markdown: string) {
  if (markdown.trim()) waiting.set(pageId, markdown)
}

export function takeStarting(pageId: string) {
  const markdown = waiting.get(pageId)
  waiting.delete(pageId)
  return markdown
}

/** The blank template keeps the page untitled. */
export const titleFor = (template: { id: string; name: string }) => (template.id === 'blank' ? undefined : template.name)
