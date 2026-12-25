package tasks

// Owner: META. Workspace-wide reads that save the web one call per project: all statuses and task counts.

import (
	"context"

	"github.com/coollabsio/orbit/server/internal/access"
	"github.com/coollabsio/orbit/server/internal/platform/db"
	"github.com/coollabsio/orbit/server/internal/platform/id"
	"github.com/coollabsio/orbit/server/internal/platform/timestamp"
)

// maxOverviewRows bounds the unpaged overview reads. shortcut: no cursor, raise or page it past 5000 statuses.
const maxOverviewRows = 5000

// ProjectTaskCounts is one project's task counts: open (not started to completed), done (completed) and
// overdue (open with a due date in the past). Cancelled and duplicate tasks count in none.
type ProjectTaskCounts struct {
	ProjectID id.ID `json:"project_id"`
	Open      int64 `json:"open"`
	Done      int64 `json:"done"`
	Overdue   int64 `json:"overdue"`
}

// WorkspaceStatuses is the statuses of every live project the actor can see, by project then position.
func (s *Store) WorkspaceStatuses(ctx context.Context, workspaceID, actorID id.ID) ([]StatusRecord, error) {
	actor, err := access.Require(ctx, s.db.Pool(), workspaceID, actorID)
	if err != nil {
		return nil, err
	}
	query := db.NewSqlBuilder("SELECT " + statusColumns + " FROM task_statuses WHERE workspace_id = ")
	query.PushBind(workspaceID).Push(" AND project_id IN (SELECT id FROM projects WHERE workspace_id = ").
		PushBind(workspaceID).Push(" AND deleted_at IS NULL AND ").
		Push(access.ScopeOf(actor).Project("task_statuses.project_id")).Push(")")
	query.Push(" ORDER BY project_id, position, id LIMIT ").PushBind(int64(maxOverviewRows))
	return scanStatuses(ctx, s.db.Pool(), query.SQL(), query.Args()...)
}

// TaskCounts is the task counts of every live project the actor can see, by project id.
func (s *Store) TaskCounts(ctx context.Context, workspaceID, actorID id.ID) ([]ProjectTaskCounts, error) {
	actor, err := access.Require(ctx, s.db.Pool(), workspaceID, actorID)
	if err != nil {
		return nil, err
	}
	open := "task_statuses.category IN ('backlog', 'unstarted', 'started')"
	query := db.NewSqlBuilder("SELECT projects.id, COUNT(CASE WHEN " + open + " THEN 1 END), " +
		"COUNT(CASE WHEN task_statuses.category = 'completed' THEN 1 END), " +
		"COUNT(CASE WHEN " + open + " AND tasks.due_at IS NOT NULL AND tasks.due_at < ")
	query.PushBind(int64(timestamp.Now())).Push(" THEN 1 END) FROM projects " +
		"LEFT JOIN tasks ON tasks.project_id = projects.id AND tasks.deleted_at IS NULL " +
		"LEFT JOIN task_statuses ON task_statuses.id = tasks.status_id WHERE projects.workspace_id = ").
		PushBind(workspaceID).Push(" AND projects.deleted_at IS NULL AND ").
		Push(access.ScopeOf(actor).Project("projects.id")).Push(" GROUP BY projects.id ORDER BY projects.id")
	rows, err := s.db.Pool().QueryContext(ctx, query.SQL(), query.Args()...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	counts := []ProjectTaskCounts{}
	for rows.Next() {
		var c ProjectTaskCounts
		if err := rows.Scan(&c.ProjectID, &c.Open, &c.Done, &c.Overdue); err != nil {
			return nil, err
		}
		counts = append(counts, c)
	}
	return counts, rows.Err()
}
