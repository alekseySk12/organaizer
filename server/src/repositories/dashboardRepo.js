const db = require('../config/db');

const TASK_COLS = `t.id, t.title, t.status, t.priority, t.due_date,
                   c.name AS category_name, c.color AS category_color`;

async function get(userId) {
  const today = await db.query(
    `SELECT ${TASK_COLS} FROM tasks t LEFT JOIN categories c ON c.id = t.category_id
      WHERE t.user_id = $1 AND t.status <> 'done'
        AND t.due_date >= date_trunc('day', now())
        AND t.due_date <  date_trunc('day', now()) + interval '1 day'
      ORDER BY t.priority DESC, t.due_date`, [userId]);
  const overdue = await db.query(
    `SELECT ${TASK_COLS} FROM tasks t LEFT JOIN categories c ON c.id = t.category_id
      WHERE t.user_id = $1 AND t.status <> 'done' AND t.due_date < date_trunc('day', now())
      ORDER BY t.due_date LIMIT 20`, [userId]);
  const events = await db.query(
    `SELECT id, title, location, starts_at, ends_at FROM events
      WHERE user_id = $1 AND ends_at >= now() AND starts_at < now() + interval '7 days'
      ORDER BY starts_at LIMIT 10`, [userId]);
  return { today: today.rows, overdue: overdue.rows, upcomingEvents: events.rows };
}

module.exports = { get };
