CREATE INDEX idx_tasks_user_status ON tasks (user_id, status);
CREATE INDEX idx_tasks_user_due    ON tasks (user_id, due_date);
CREATE INDEX idx_events_user_start ON events (user_id, starts_at);
CREATE INDEX idx_notes_user_upd    ON notes (user_id, updated_at DESC);
CREATE INDEX idx_task_tags_tag     ON task_tags (tag_id);
