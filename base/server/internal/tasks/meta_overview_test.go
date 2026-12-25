package tasks

import (
	"testing"

	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/testdb"
)

// The workspace statuses and task counts hold only the projects the caller can see.
func TestWorkspaceStatusesAndTaskCounts(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := metaSetup(t, database)
		visible := f.owner.must(201, "POST", f.base+"/projects", map[string]any{"name": "Open", "key": "OPN", "color": "#000000"})
		hidden := f.owner.must(201, "POST", f.base+"/projects", map[string]any{"name": "Hidden", "key": "HID", "color": "#000000",
			"private": true})
		statuses := func(project map[string]any) []map[string]any {
			return metaItems(t, f.owner.must(200, "GET", f.base+"/projects/"+project["id"].(string)+"/statuses", nil))
		}
		open := statuses(visible)
		f.insertTask(t, visible["id"].(string), statusByCategory(t, open, "started"), 1, "due_at = 1")
		f.insertTask(t, visible["id"].(string), statusByCategory(t, open, "completed"), 2, "")
		f.insertTask(t, visible["id"].(string), statusByCategory(t, open, "cancelled"), 3, "")
		f.insertTask(t, hidden["id"].(string), statusByCategory(t, statuses(hidden), "unstarted"), 1, "")

		tests := []struct {
			name     string
			client   metaClient
			projects int
			counts   map[string][3]float64
		}{
			{"member sees the open project", f.member, 1, map[string][3]float64{visible["id"].(string): {1, 1, 1}}},
			{"owner sees both", f.owner, 2, map[string][3]float64{visible["id"].(string): {1, 1, 1}, hidden["id"].(string): {1, 0, 0}}},
		}
		for _, tc := range tests {
			t.Run(tc.name, func(t *testing.T) {
				all := metaItems(t, tc.client.must(200, "GET", f.base+"/statuses", nil))
				if len(all) != 6*tc.projects {
					t.Fatalf("statuses: %d, want %d", len(all), 6*tc.projects)
				}
				for _, status := range all {
					if _, ok := tc.counts[status["project_id"].(string)]; !ok {
						t.Fatalf("status of a project the caller cannot see: %v", status)
					}
				}
				counts := metaItems(t, tc.client.must(200, "GET", f.base+"/tasks/counts", nil))
				if len(counts) != len(tc.counts) {
					t.Fatalf("counts: %v", counts)
				}
				for _, item := range counts {
					want, ok := tc.counts[item["project_id"].(string)]
					if !ok || item["open"] != want[0] || item["done"] != want[1] || item["overdue"] != want[2] {
						t.Fatalf("counts: %v, want %v", item, tc.counts)
					}
				}
			})
		}
		f.outsider.problem(404, "task_resource_not_found", "GET", f.base+"/statuses", nil)
		f.outsider.problem(404, "task_resource_not_found", "GET", f.base+"/tasks/counts", nil)
	})
}
