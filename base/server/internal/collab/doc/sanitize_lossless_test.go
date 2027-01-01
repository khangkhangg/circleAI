package doc

import "testing"

// A task's stored blocks keep colours, highlight, merged cells and toggle nesting: the Markdown copy
// drops them (it is the search copy), the blocks do not.
func TestTaskBlocksKeepColoursTablesAndToggleNesting(t *testing.T) {
	text := `[
 {"type":"paragraph","props":{"textColor":"red","backgroundColor":"yellow","textAlignment":"center"},
  "content":[{"type":"text","text":"hi","styles":{"textColor":"blue","backgroundColor":"green","bold":true}}],"children":[]},
 {"type":"toggleListItem","props":{},"content":[{"type":"text","text":"more","styles":{}}],
  "children":[{"type":"bulletListItem","props":{"textColor":"red"},"content":[{"type":"text","text":"in","styles":{}}],"children":[]}]},
 {"type":"table","props":{},"content":{"type":"tableContent","rows":[{"cells":[
  {"type":"tableCell","props":{"colspan":2,"rowspan":1,"backgroundColor":"gray","colwidth":[120,80]},
   "content":[{"type":"text","text":"wide","styles":{}}]}]}]},"children":[]}
]`
	blocks := mustBlocks(t, text)
	policy := LinkPolicy{Kind: DocKindTask, WorkspaceID: sanitizeWorkspace, DocID: sanitizeDoc}
	assertJSON(t, "task", SanitizeBlocksFor(blocks, policy), text)
}
