-- Default status "In Progress" becomes "In progress" (sentence case); a project that already has that name keeps its row.
UPDATE task_statuses SET name = 'In progress'
WHERE name = 'In Progress'
  AND NOT EXISTS (SELECT 1 FROM task_statuses o WHERE o.project_id = task_statuses.project_id AND o.name = 'In progress');
