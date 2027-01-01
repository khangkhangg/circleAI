package releasenotes_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"testing"

	"github.com/coollabsio/orbit/server/internal/httpx"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/platform/id"
	"github.com/coollabsio/orbit/server/internal/platform/timestamp"
	"github.com/coollabsio/orbit/server/internal/releasenotes"
	"github.com/coollabsio/orbit/server/internal/session"
	"github.com/coollabsio/orbit/server/internal/testdb"
)

type client struct {
	t      *testing.T
	router *httpx.Router
	token  string
}

func (c client) call(method, path, body string) (int, map[string]any) {
	c.t.Helper()
	request := httptest.NewRequest(method, path, strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")
	if c.token != "" {
		request.Header.Set("Authorization", "Bearer "+c.token)
	}
	response := httptest.NewRecorder()
	c.router.ServeHTTP(response, request)
	var decoded map[string]any
	if response.Body.Len() > 0 && strings.HasPrefix(response.Header().Get("Content-Type"), "application/json") {
		if err := json.Unmarshal(response.Body.Bytes(), &decoded); err != nil {
			c.t.Fatalf("%s %s: %v: %s", method, path, err, response.Body)
		}
	}
	return response.Code, decoded
}

// raw is the body of an unauthenticated GET.
func raw(router *httpx.Router, path string) (int, string) {
	response := httptest.NewRecorder()
	router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
	return response.Code, response.Body.String()
}

type fixture struct {
	router                   *httpx.Router
	owner, member, outsider  client
	memberID                 id.ID
	workspaceID, projectID   id.ID
	notes                    string
	secretName, secretKey    string
	ownerEmail, memberName   string
}

func setup(t *testing.T, database *db.Database, public bool) fixture {
	t.Helper()
	router := httpx.NewRouter()
	auth := session.NewAuthenticator(database, session.SecureCookies())
	f := fixture{router: router, secretName: "Secret Atlas", secretKey: "SAT", ownerEmail: "owner@example.com", memberName: "Mina Member"}
	ownerID := testdb.User(t, database, f.ownerEmail)
	f.memberID = testdb.User(t, database, "member@example.com")
	outsiderID := testdb.User(t, database, "outsider@example.com")
	f.workspaceID = testdb.Workspace(t, database, ownerID, "Acme")
	testdb.Member(t, database, f.workspaceID, f.memberID, "member")
	testdb.Workspace(t, database, outsiderID, "Foreign")
	f.projectID = id.New()
	now := timestamp.Now()
	for _, q := range []struct {
		sql  string
		args []any
	}{
		{"INSERT INTO projects (id, workspace_id, name, project_key, color, created_at, updated_at) VALUES ($1, $2, $3, $4, '#112233', $5, $6)",
			[]any{f.projectID, f.workspaceID, f.secretName, f.secretKey, now, now}},
		{"UPDATE users SET display_name = $1 WHERE id = $2", []any{f.memberName, f.memberID}},
	} {
		if _, err := database.Pool().ExecContext(context.Background(), q.sql, q.args...); err != nil {
			t.Fatal(err)
		}
	}
	releasenotes.Register(router, auth, releasenotes.NewStore(database, f.workspaceID.String()),
		releasenotes.Options{Public: public, BaseURL: "https://changes.example"})
	f.owner = client{t, router, testdb.Session(t, database, ownerID)}
	f.member = client{t, router, testdb.Session(t, database, f.memberID)}
	f.outsider = client{t, router, testdb.Session(t, database, outsiderID)}
	f.notes = "/api/projects/" + f.projectID.String() + "/release-notes"
	return f
}

const draft = `{"version":"v1.4","title_en":"Faster boards","summary_en":"Boards open quickly.","release_id":"rel-private-77",
"items":[{"kind":"new","text_en":"Drag cards between columns"},{"kind":"fixed","text_en":"Dates no longer shift","text_vi":"Ngay khong con lech"}]}`

func publishedNote(t *testing.T, f fixture) string {
	t.Helper()
	status, note := f.owner.call("POST", f.notes, draft)
	if status != http.StatusCreated {
		t.Fatalf("create: %d %v", status, note)
	}
	path := f.notes + "/" + note["id"].(string)
	if status, body := f.owner.call("POST", path+"/publish", ""); status != http.StatusOK {
		t.Fatalf("publish: %d %v", status, body)
	}
	return path
}

func TestManagersWriteAndPublishAndOthersCannot(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		if status, _ := f.member.call("POST", f.notes, draft); status != http.StatusForbidden {
			t.Fatalf("a member who does not manage the project created a note: %d", status)
		}
		if status, _ := f.outsider.call("GET", f.notes, ""); status != http.StatusNotFound {
			t.Fatalf("an outsider got %d, want 404", status)
		}
		if status, _ := (client{t, f.router, ""}).call("GET", f.notes, ""); status != http.StatusUnauthorized {
			t.Fatalf("signed out got %d, want 401", status)
		}
		status, note := f.owner.call("POST", f.notes, draft)
		if status != http.StatusCreated || note["status"] != "draft" || note["slug"] != "v1-4" || note["missing_vi"] != true {
			t.Fatalf("create: %d %v", status, note)
		}
		if status, _ := f.owner.call("POST", f.notes, draft); status != http.StatusConflict {
			t.Fatalf("a second note for v1.4: %d, want 409", status)
		}
		if status, _ := f.owner.call("POST", f.notes, `{"version":"v2","title_en":"X","items":[{"kind":"bogus","text_en":"x"}]}`); status != http.StatusUnprocessableEntity {
			t.Fatalf("an unknown tag: %d, want 422", status)
		}
		path := f.notes + "/" + note["id"].(string)
		if status, _ := f.member.call("POST", path+"/publish", ""); status != http.StatusForbidden {
			t.Fatalf("a member published: %d", status)
		}
		if status, _ := f.owner.call("PATCH", path, `{"title_vi":"Bang nhanh hon","image_url":"http://plain.example/x.png"}`); status != http.StatusUnprocessableEntity {
			t.Fatalf("an http picture: %d, want 422", status)
		}
		status, edited := f.owner.call("PATCH", path, `{"title_vi":"Bang nhanh hon","summary_vi":"Bang mo nhanh.","image_url":"https://cdn.example/a.png","image_alt_en":"A board"}`)
		if status != http.StatusOK || edited["title_vi"] != "Bang nhanh hon" || edited["image"].(map[string]any)["alt_en"] != "A board" {
			t.Fatalf("edit: %d %v", status, edited)
		}
		if status, body := f.owner.call("POST", path+"/publish", ""); status != http.StatusOK || body["status"] != "published" {
			t.Fatalf("publish: %d %v", status, body)
		}
		if status, list := f.owner.call("GET", f.notes, ""); status != http.StatusOK || len(list["items"].([]any)) != 1 {
			t.Fatalf("list: %d %v", status, list)
		}
		if status, body := f.owner.call("POST", path+"/unpublish", ""); status != http.StatusOK || body["status"] != "draft" {
			t.Fatalf("unpublish: %d %v", status, body)
		}
	})
}

func TestANoteWithoutLinesCannotBePublished(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		_, note := f.owner.call("POST", f.notes, `{"version":"v0.1","title_en":"Empty"}`)
		if status, _ := f.owner.call("POST", f.notes+"/"+note["id"].(string)+"/publish", ""); status != http.StatusUnprocessableEntity {
			t.Fatalf("publish without lines: %d, want 422", status)
		}
	})
}

// The privacy test: the note belongs to a private project with a release, a key and people, and none of
// them may appear in the public JSON, the page or the feeds.
func TestAPublishedNoteNeverShowsThePrivateProject(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		if _, err := database.Pool().ExecContext(context.Background(), "UPDATE projects SET private = 1 WHERE id = $1", f.projectID); err != nil {
			t.Fatal(err)
		}
		publishedNote(t, f)
		status, body := raw(f.router, "/api/public/changelog")
		if status != http.StatusOK {
			t.Fatalf("public json: %d %s", status, body)
		}
		var decoded struct {
			Items []map[string]any `json:"items"`
		}
		if err := json.Unmarshal([]byte(body), &decoded); err != nil || len(decoded.Items) != 1 {
			t.Fatalf("public json: %v %s", err, body)
		}
		keys := []string{}
		for key := range decoded.Items[0] {
			keys = append(keys, key)
		}
		sort.Strings(keys)
		if strings.Join(keys, ",") != "fallback,image,items,lang,published_at,slug,summary,title,updated_at,version" {
			t.Fatalf("the public entry has the fields %v", keys)
		}
		feeds := body
		for _, path := range []string{"/changelog", "/changelog/v1-4", "/changelog/feed.xml", "/changelog/feed.json"} {
			status, page := raw(f.router, path)
			if status != http.StatusOK {
				t.Fatalf("%s: %d", path, status)
			}
			feeds += page
		}
		for _, secret := range []string{f.secretName, f.secretKey, f.projectID.String(), f.workspaceID.String(), f.memberID.String(),
			f.ownerEmail, f.memberName, "rel-private-77", "Acme"} {
			if strings.Contains(feeds, secret) {
				t.Fatalf("the public output holds %q", secret)
			}
		}
	})
}

func TestThePublicRoutesAreOffUnlessConfigured(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, false)
		publishedNote(t, f)
		for _, path := range []string{"/api/public/changelog", "/changelog", "/changelog/v1-4", "/changelog/feed.xml", "/changelog/feed.json"} {
			if status, _ := raw(f.router, path); status != http.StatusNotFound {
				t.Fatalf("%s answered %d while the public changelog is off", path, status)
			}
		}
	})
}

func TestVietnameseFallsBackToEnglishWithAChip(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		publishedNote(t, f)
		_, body := raw(f.router, "/api/public/changelog?lang=vi")
		var decoded struct {
			Items []struct {
				Title    string `json:"title"`
				Lang     string `json:"lang"`
				Fallback bool   `json:"fallback"`
				Items    []struct {
					Text string `json:"text"`
				} `json:"items"`
			} `json:"items"`
		}
		if err := json.Unmarshal([]byte(body), &decoded); err != nil || len(decoded.Items) != 1 {
			t.Fatalf("%v %s", err, body)
		}
		lines := decoded.Items[0].Items
		if decoded.Items[0].Title != "Faster boards" || decoded.Items[0].Lang != "vi" || !decoded.Items[0].Fallback || lines[1].Text != "Ngay khong con lech" {
			t.Fatalf("vi entry: %+v", decoded.Items[0])
		}
	})
}

func TestEditingAPublishedNoteShowsUpdated(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		path := publishedNote(t, f)
		_, body := raw(f.router, "/api/public/changelog")
		if !strings.Contains(body, `"updated_at":null`) {
			t.Fatalf("a new note shows updated: %s", body)
		}
		if status, _ := f.owner.call("PATCH", path, `{"summary_en":"Boards open even quicker."}`); status != http.StatusOK {
			t.Fatal(status)
		}
		_, body = raw(f.router, "/api/public/changelog")
		if strings.Contains(body, `"updated_at":null`) || !strings.Contains(body, "even quicker") {
			t.Fatalf("an edited note shows no update: %s", body)
		}
	})
}

func TestWhatsNewCountsWhatThePersonHasNotSeen(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := setup(t, database, true)
		publishedNote(t, f)
		status, news := f.member.call("GET", "/api/me/whats-new", "")
		if status != http.StatusOK || news["unread"] != float64(1) || len(news["entries"].([]any)) != 1 {
			t.Fatalf("before: %d %v", status, news)
		}
		if status, _ := f.member.call("POST", "/api/me/whats-new/seen", ""); status != http.StatusNoContent {
			t.Fatal(status)
		}
		_, news = f.member.call("GET", "/api/me/whats-new", "")
		if news["unread"] != float64(0) || news["entries"].([]any)[0].(map[string]any)["seen"] != true {
			t.Fatalf("after: %v", news)
		}
		if status, _ := (client{t, f.router, ""}).call("GET", "/api/me/whats-new", ""); status != http.StatusUnauthorized {
			t.Fatalf("signed out: %d", status)
		}
	})
}

func TestSlug(t *testing.T) {
	for version, want := range map[string]string{"v1.4": "v1-4", " Clinic  launch! ": "clinic-launch", "...": ""} {
		if got := releasenotes.Slug(version); got != want {
			t.Errorf("Slug(%q) = %q, want %q", version, got, want)
		}
	}
}
