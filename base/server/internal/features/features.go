// Package features lets a workspace turn Orbit features off and refuses their API routes.
package features

import (
	"context"
	"encoding/json"
	"net/http"
	"regexp"
	"slices"

	"github.com/coollabsio/orbit/server/internal/httpx"
	"github.com/coollabsio/orbit/server/internal/platform/db"
)

// Keys are the features a workspace can turn off. The web app has the same list in lib/features.ts.
var Keys = []string{"chat", "dms", "mail", "docs", "views", "bell", "themes", "github", "webhooks", "custom_pages", "agentic"}

// the features that have workspace API routes of their own, by the route's first segment
var segments = map[string]string{"chat": "chat", "mail": "mail", "views": "views", "github": "github", "webhooks": "webhooks", "custom-pages": "custom_pages"}

var (
	workspacePath = regexp.MustCompile(`^/api/(?:public/)?v1/workspaces/([^/]+)/([^/]+)(?:/([^/]+))?(?:/([^/]+))?`)
)

// Parse reads the stored JSON array; a bad value turns nothing off.
func Parse(stored string) []string {
	var disabled []string
	if json.Unmarshal([]byte(stored), &disabled) != nil {
		return nil
	}
	return disabled
}

// Guard answers 403 for the routes of a feature that the workspace has turned off.
func Guard(database *db.Database) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
			match := workspacePath.FindStringSubmatch(req.URL.Path)
			if match == nil || segments[match[2]] == "" {
				next.ServeHTTP(w, req)
				return
			}
			var stored string
			if err := database.Pool().QueryRowContext(req.Context(), "SELECT disabled_features FROM workspaces WHERE id = $1", match[1]).Scan(&stored); err != nil {
				next.ServeHTTP(w, req) // the route answers for a missing workspace
				return
			}
			disabled := Parse(stored)
			off := slices.Contains(disabled, segments[match[2]]) ||
				match[2] == "chat" && slices.Contains(disabled, "dms") && isDM(req.Context(), database, match[3], match[4])
			if off {
				httpx.WriteProblem(w, httpx.NewProblem(http.StatusForbidden, "feature_off", "Turned off",
					"An admin of this workspace turned this feature off.", req.URL.Path, httpx.InfoOf(req).RequestID))
				return
			}
			next.ServeHTTP(w, req)
		})
	}
}

// isDM is true for the route that opens a direct message and for the routes of one.
func isDM(ctx context.Context, database *db.Database, part, id string) bool {
	if part == "dms" {
		return true
	}
	var kind string
	return part == "conversations" && id != "" &&
		database.Pool().QueryRowContext(ctx, "SELECT kind FROM chat_conversations WHERE id = $1", id).Scan(&kind) == nil && kind == "dm"
}
