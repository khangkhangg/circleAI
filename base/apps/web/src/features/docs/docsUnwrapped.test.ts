import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const ATTRS = new Set(['placeholder', 'title', 'aria-label', 'label', 'alt', 'text', 'description', 'hint'])
// Names, codes and examples that stay English on purpose.
const KEEP = /^(URL$|PDF|CSV|Markdown|Notion|Obsidian|ZIP|Esc|Ctrl|Enter|ntn_|https?:|us-east)/

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    if (e.isDirectory()) return files(p)
    return /\.tsx$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : []
  })

const english = (s: string) => /[A-Za-z]{3,}/.test(s) && !KEEP.test(s.trim())

test('docs files have no English text outside t()', () => {
  const left: string[] = []
  for (const file of files(join(import.meta.dir))) {
    const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const at = (n: ts.Node) => `${file.split('features')[1]}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`
    const inT = (n: ts.Node) => {
      for (let q = n.parent; q; q = q.parent) {
        if (ts.isCallExpression(q) && /^(t|tn)$/.test(q.expression.getText())) return true
      }
      return false
    }
    const visit = (n: ts.Node) => {
      if (ts.isJsxText(n)) {
        const text = n.text.replace(/\s+/g, ' ').trim()
        if (english(text)) left.push(`${at(n)} ${text}`)
      } else if (ts.isJsxAttribute(n) && ATTRS.has(n.name.getText()) && n.initializer) {
        const check = (m: ts.Node) => {
          const compared = ts.isBinaryExpression(m.parent) && /^[!=]==?$/.test(m.parent.operatorToken.getText())
          if ((ts.isStringLiteral(m) || ts.isNoSubstitutionTemplateLiteral(m)) && /^[A-Z]/.test(m.text) && english(m.text) && !compared && !inT(m)) left.push(`${at(m)} ${m.text}`)
          ts.forEachChild(m, check)
        }
        check(n.initializer)
      }
      ts.forEachChild(n, visit)
    }
    visit(sf)
  }
  expect(left).toEqual([])
})
