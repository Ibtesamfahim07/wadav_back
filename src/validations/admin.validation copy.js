// src/validations/admin.validation.js
import { z } from 'zod';

export const adminLoginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(3),
});