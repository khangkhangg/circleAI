package doc

import (
	"slices"
	"testing"
)

func blockTypes(blocks []any) []string {
	var out []string
	for _, block := range blocks {
		m, _ := block.(map[string]any)
		out = append(out, m["type"].(string))
		if children, ok := m["children"].([]any); ok {
			out = append(out, blockTypes(children)...)
		}
	}
	return out
}

// A description saved with every kind of styling keeps it when it is reopened and a second entry is added.
func TestASecondEntryKeepsTheStylingOfTheFirst(t *testing.T) {
	first := "## Plan\n\n**Bold** and *italic* text\n\n- one\n- two\n\n1. first\n2. second\n\n- [ ] todo\n- [x] done\n\n```go\nx := 1\n```\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n"
	want := []string{"heading", "paragraph", "bulletListItem", "bulletListItem", "numberedListItem", "numberedListItem", "checkListItem", "checkListItem", "codeBlock", "table"}
	blocks := MarkdownToBlocks(first, nil)
	if got := blockTypes(blocks); !slices.Equal(got, want) {
		t.Fatalf("first entry: got %v, want %v", got, want)
	}
	reopened := MarkdownToBlocks(BlocksToMarkdown(blocks, KeepLinks{}), nil)
	if got := blockTypes(reopened); !slices.Equal(got, want) {
		t.Fatalf("reopened: got %v, want %v", got, want)
	}
	merged := Merge(blocks, BlocksToMarkdown(blocks, KeepLinks{})+"\nSecond entry with **bold**\n", nil, KeepLinks{})
	if got := blockTypes(merged); !slices.Equal(got, append(slices.Clone(want), "paragraph")) {
		t.Fatalf("second entry: got %v", got)
	}
}
