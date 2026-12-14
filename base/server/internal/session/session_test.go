package session_test

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/coollabsio/orbit/server/internal/httpx"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/session"
)

// A database that cannot answer says nothing about the sign-in, so the answer is not 401.
func TestRequireWhenTheDatabaseFails(t *testing.T) {
	// no migrations, so reading the session fails
	database, err := db.Open(context.Background(), db.NewConfig(filepath.Join(t.TempDir(), "orbit.sqlite")))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = database.Close() })
	auth := session.NewAuthenticator(database, session.SecureCookies())
	status := func(authorization string) int {
		r := httptest.NewRequest(http.MethodGet, "/", nil)
		r.Header.Set("Authorization", authorization)
		_, err := auth.Require(&httpx.Ctx{R: r})
		var problem *httpx.Error
		if !errors.As(err, &problem) {
			t.Fatalf("error = %v", err)
		}
		return problem.Problem.Status
	}
	if got := status("Bearer token"); got != http.StatusServiceUnavailable {
		t.Errorf("failed read: status = %d", got)
	}
	if got := status(""); got != http.StatusUnauthorized {
		t.Errorf("no credential: status = %d", got)
	}
}
