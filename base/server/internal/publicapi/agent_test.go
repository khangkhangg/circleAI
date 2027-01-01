package publicapi_test

import (
	"context"
	"fmt"
	"strings"
	"testing"

	"github.com/coollabsio/orbit/server/internal/apitokens"
	"github.com/coollabsio/orbit/server/internal/httpx"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/platform/timestamp"
	"github.com/coollabsio/orbit/server/internal/publicapi"
	"github.com/coollabsio/orbit/server/internal/testdb"
	"github.com/coollabsio/orbit/server/internal/tokenapi"
)

// A tasks:draft token holds no task access: every direct read and write is a 403.
func TestDraftOnlyTokenCannotWriteDirectly(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database)
		draft := f.token(f.owner, nil, apitokens.TasksDraft)
		body := fmt.Sprintf(`{"project_id":%q,"status_id":%q,"title":"Draft"}`, f.project.ID, f.firstStatus())
		for _, call := range [][]string{{"POST", "/tasks", body}, {"GET", "/tasks", ""}, {"DELETE", "/tasks/ENG-1", ""}} {
			if r := draft.call(call[0], f.base+call[1], call[2]); r.status != 403 || r.code() != "insufficient_scope" {
				t.Fatalf("%v: %d %s", call, r.status, r.raw)
			}
		}
	})
}

// A service account over its daily write cap gets 429 rate_limited with Retry-After; its audit row names the channel.
func TestServiceAccountDailyWriteCap(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database)
		f.router = httpx.NewRouter()
		publicapi.Register(f.router, publicapi.Deps{Tokens: apitokens.NewStore(database),
			API: tokenapi.New(database, "http://orbit.test").WithWriteCap(2)})
		issued, err := apitokens.NewStore(database).Create(context.Background(), f.workspace, f.owner, "Bot",
			apitokens.Projects{All: true}, []apitokens.Scope{apitokens.TasksWrite}, true, nil, "test", timestamp.Now())
		if err != nil {
			t.Fatal(err)
		}
		bot := client{f: f, token: issued.Token}
		body := fmt.Sprintf(`{"project_id":%q,"status_id":%q,"title":"Bot task"}`, f.project.ID, f.firstStatus())
		first := bot.call("POST", f.base+"/tasks", body)
		if first.status != 201 || bot.call("POST", f.base+"/tasks", body).status != 201 {
			t.Fatalf("writes under the cap: %d %s", first.status, first.raw)
		}
		over := bot.call("POST", f.base+"/tasks", body)
		if over.status != 429 || over.code() != "rate_limited" || over.header.Get("Retry-After") == "" {
			t.Fatalf("third write: %d %s %v", over.status, over.raw, over.header)
		}
		var metadata string
		err = f.database.Pool().QueryRowContext(context.Background(),
			"SELECT metadata_json FROM audit_events WHERE action = $1 AND resource_id = $2", "task.created",
			first.body["id"].(string)).Scan(&metadata)
		if err != nil || !strings.Contains(metadata, `"channel":"api"`) || !strings.Contains(metadata, "api_token_id") {
			t.Fatalf("audit metadata: %q %v", metadata, err)
		}
	})
}
