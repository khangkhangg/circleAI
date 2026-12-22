-- Task relations also store 'tests' and 'causes'. The type CHECK was created inline, so Postgres named it
-- task_relations_type_check.
ALTER TABLE task_relations DROP CONSTRAINT IF EXISTS task_relations_type_check;
ALTER TABLE task_relations ADD CONSTRAINT task_relations_type_check
  CHECK (type IN ('blocks', 'related', 'duplicate', 'tests', 'causes'));
