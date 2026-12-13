package workspaces_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/coollabsio/orbit/server/internal/features"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/testdb"
)

func TestFeaturesAreSetByAdminsOnlyAndRefuseTheirRoutes(t *testing.T) {
	testdb.EachBackendNamed(t, "go_features_", func(t *testing.T, database *db.Database) {
		e := newEnv(t, database)
		member := e.person("member@example.com")
		e.inviteAndAccept(e.owner, "member@example.com", "member", member)
		off := map[string]any{"disabled": []string{"mail", "dms", "nope"}}

		if got := member.do("PUT", e.base+"/features", off); got.status != http.StatusForbidden {
			t.Fatalf("member: %d %s", got.status, got.raw)
		}
		if got := e.owner.do("PUT", e.base+"/features", off); got.status != http.StatusOK {
			t.Fatalf("owner: %d %s", got.status, got.raw)
		}
		stored := e.scalar("SELECT disabled_features FROM workspaces WHERE id = $1", e.workspace)
		if stored != `["dms","mail"]` {
			t.Fatalf("stored %v", stored)
		}

		passed := 0
		guarded := features.Guard(database)(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { passed++ }))
		for _, path := range []string{"/mail/threads", "/chat/dms", "/views"} {
			recorder := httptest.NewRecorder()
			guarded.ServeHTTP(recorder, httptest.NewRequest("GET", e.base+path, nil))
			if want := map[string]int{"/mail/threads": 403, "/chat/dms": 403, "/views": 200}[path]; recorder.Code != want {
				t.Fatalf("%s: %d", path, recorder.Code)
			}
		}
		if passed != 1 {
			t.Fatalf("passed %d", passed)
		}
	})
}
