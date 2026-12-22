import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { vi } from './vi'

// English that stays on purpose: developer errors, product and provider names, seeded status and field names (qualityKit).
const KEEP = /response was empty|^(https?:|\/pages\/|CircleAI v|webhook-signature)|^(In QA|Found in build)$|^(Cloudflare|Google Cloud|Azure|Bunny|Akamai|Amazon|Issues, Pull request|In Progress|Cancelled)/

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : []
  })

test('tasks and settings have no English sentence outside t(), and every settings nav label has a Vietnamese line', () => {
  const left: string[] = []
  for (const root of ['../tasks', '../settings']) {
    for (const file of files(join(import.meta.dir, root))) {
      const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
      const visit = (node: ts.Node) => {
        if (ts.isStringLiteralLike(node) && /^[A-Z][a-z]+,?( [A-Za-z0-9'.,:()→-]+)+[.!?]?$/.test(node.text) && !KEEP.test(node.text) && !(node.text in vi)) {
          const p = node.parent
          let skip = ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isCaseClause(p) || ts.isLiteralTypeNode(p) || ts.isElementAccessExpression(p) || (ts.isBinaryExpression(p) && /^[!=]==?$/.test(p.operatorToken.getText())) || (ts.isPropertyAssignment(p) && p.name === node)
          for (let q: ts.Node | undefined = p; q; q = q.parent) {
            if (ts.isCallExpression(q) && /^(t|tn|lazy)$/.test(q.expression.getText())) skip = true
            if (ts.isTypeNode(q) || ts.isInterfaceDeclaration(q)) skip = true
            if (ts.isJsxAttribute(q) && !/^(emptyText|placeholder|title|label|aria-label|description|hint|heading|sentence|lead|alt)$/.test(q.name.getText())) skip = true
          }
          if (!skip) left.push(`${file.split('features')[1]}:${sf.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${node.text}`)
        }
        if (ts.isJsxText(node)) {
          const text = node.text.replace(/\s+/g, ' ').trim()
          if (/[A-Za-z]{3,}/.test(text) && !KEEP.test(text)) left.push(`${file.split('features')[1]}:${sf.getLineAndCharacterOfPosition(node.getStart()).line + 1} text ${text}`)
        }
        ts.forEachChild(node, visit)
      }
      visit(sf)
    }
  }
  const nav = readFileSync(join(import.meta.dir, '../settings/settingsNav.ts'), 'utf8')
  const labels = [...nav.matchAll(/(?:label|title): '([^']+)'/g)].map((match) => match[1]).filter((text) => !(text in vi))
  expect([...new Set(left)]).toEqual([])
  expect([...new Set(labels)]).toEqual([])
})
