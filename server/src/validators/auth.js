const { z } = require('zod');

const email = z.string().trim().toLowerCase().email().max(255);
// bcrypt учитывает только первые 72 байта пароля
const password = z.string().min(8).max(72);

const registerSchema = z.object({
  email,
  name: z.string().trim().min(1).max(100),
  password
});

const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72)
});

const profileSchema = z.object({ name: z.string().trim().min(1).max(100) });

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: password
});

module.exports = { registerSchema, loginSchema, profileSchema, passwordChangeSchema };
