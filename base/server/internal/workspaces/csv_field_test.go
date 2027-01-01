package workspaces

import "testing"

func TestCSVFieldQuotesFormulaStarts(t *testing.T) {
	for _, in := range []string{"=1+1", "+1", "-1", "@a", "\tx", "\rx", "\ufeff=1"} {
		if got := csvField(in); got != `"'`+in+`"` {
			t.Errorf("csvField(%q) = %q", in, got)
		}
	}
	if got := csvField("plain"); got != `"plain"` {
		t.Errorf("plain: %q", got)
	}
}
