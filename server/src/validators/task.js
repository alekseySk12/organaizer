const { z } = require('zod');

const STATUSES = ['todo', 'in_progress', 'done'];

const taskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).nullable().optional(),
  status: z.enum(STATUSES).default('todo'),
  priority: z.number().int().min(1).max(3).default(2),
  dueDate: z.coerce.date().nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([])
});

const statusSchema = z.object({ status: z.enum(STATUSES) });

const taskListQuery = z
  .object({
    search: z.string().trim().max(100).optional(),
    status: z.enum(STATUSES).optional(),
    priority: z.coerce.number().int().min(1).max(3).optional(),
    category_id: z.coerce.number().int().positive().optional(),
    tag: z.string().trim().max(30).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    sort: z.enum(['due', 'priority', 'created']).optional(),
    page: z.coerce.number().int().min(1).max(100000).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional()
  })
  .transform((q) => ({ ...q, categoryId: q.category_id }));

module.exports = { taskSchema, statusSchema, taskListQuery, STATUSES };
