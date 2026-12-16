import { expect, test } from 'bun:test'

const page = await Bun.file(new URL('./AskPage.tsx', import.meta.url)).text()

test('the Ask section titles use the shared 16 px section title, not their own small grey style', () => {
  expect(page).not.toContain('<h2 className="text-sm font-medium text-muted-foreground">')
  expect(page).not.toContain('<h2 className="py-2 text-sm font-medium">')
  expect(page).toContain('SECTION_TITLE')
})

test('no project page shows a blue underlined link at rest', async () => {
  for (const name of ['../ask/AskPage.tsx', '../ask/AskExtras.tsx', '../decisions/DecisionsPage.tsx', '../context/ContextPage.tsx', '../roadmap/RoadmapPage.tsx', '../roadmap/MilestoneList.tsx', '../context/similar.tsx', '../ask/AskSearch.tsx']) {
    expect(await Bun.file(new URL(name, import.meta.url)).text()).not.toMatch(/text-primary underline|underline text-primary/)
  }
})
