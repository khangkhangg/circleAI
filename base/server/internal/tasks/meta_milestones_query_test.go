package tasks

// Owner: META. The milestones query of many projects.

import (
	"fmt"
	"testing"

	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/testdb"
)

// One call answers for many projects with the same visibility as the single-project list: a private project the member
// is not on, a project in the trash and a project that does not exist add nothing.
func TestMilestonesQueryManyProjects(t *testing.T) {
	testdb.EachBackend(t, func(t *testing.T, database *db.Database) {
		f := metaSetup(t, database)
		create := func(name, key string, private bool) string {
			project := f.owner.must(201, "POST", f.base+"/projects",
				map[string]any{"name": name, "key": key, "color": "#000000", "private": private})["id"].(string)
			for _, milestone := range []string{"Alpha", "Beta"} {
				f.owner.must(201, "POST", f.base+"/projects/"+project+"/milestones", map[string]any{"name": milestone})
			}
			return project
		}
		open, other, secret, gone := create("Open", "OPN", false), create("Other", "OTH", false), create("Secret", "SEC", true),
			create("Gone", "GON", false)
		f.owner.must(204, "DELETE", f.base+"/projects/"+gone+"?expected_version=0", nil)
		unknown := "01900000-0000-7000-8000-000000000000"
		path := f.base + "/milestones/query"
		perProject := func(items []map[string]any) string {
			counts := map[string]int{}
			for _, project := range metaField[string](t, items, "project_id") {
				counts[project]++
			}
			return fmt.Sprint(counts)
		}
		for _, c := range []struct {
			name   string
			client metaClient
			ids    []string
			want   map[string]int
		}{
			{"owner sees every live project", f.owner, []string{open, other, secret, gone, unknown},
				map[string]int{open: 2, other: 2, secret: 2}},
			{"member misses the private project", f.member, []string{open, secret, unknown}, map[string]int{open: 2}},
			{"only the projects asked for", f.member, []string{other}, map[string]int{other: 2}},
		} {
			got := metaItems(t, c.client.must(200, "POST", path, map[string]any{"project_ids": c.ids}))
			if perProject(got) != fmt.Sprint(c.want) {
				t.Fatalf("%s: %v want %v", c.name, perProject(got), c.want)
			}
		}
		// The same rows as the single-project list, with their progress columns.
		single := metaItems(t, f.member.must(200, "GET", f.base+"/projects/"+open+"/milestones", nil))
		many := metaItems(t, f.member.must(200, "POST", path, map[string]any{"project_ids": []string{open}}))
		if fmt.Sprint(single) != fmt.Sprint(many) {
			t.Fatalf("single %v many %v", single, many)
		}
		f.outsider.problem(404, "task_resource_not_found", "POST", path, map[string]any{"project_ids": []string{open}})
		f.owner.problem(422, "validation_failed", "POST", path, map[string]any{"project_ids": []string{}})
		f.owner.problem(404, "task_resource_not_found", "POST", path, map[string]any{"project_ids": []string{"nope"}})
	})
}
