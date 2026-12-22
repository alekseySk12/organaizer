const { z } = require('zod');

const categoryId = z.number().int().positive().nullable().optional();

const eventSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().max(5000).nullable().optional(),
    location: z.string().trim().max(255).nullable().optional(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    categoryId
  })
  .refine((e) => e.endsAt >= e.startsAt, {
    path: ['endsAt'],
    message: 'Окончание не может быть раньше начала'
  });

const noteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(20000),
  categoryId
});

const categorySchema = z.object({
  name: z.string().trim().min(1).max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#2563eb')
});

const tagSchema = z.object({ name: z.string().trim().min(1).max(30) });

const listQuery = z.object({
  search: z.string().trim().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).max(100000).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

const adminUsersQuery = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(100000).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

module.exports = { eventSchema, noteSchema, categorySchema, tagSchema, listQuery, adminUsersQuery };
