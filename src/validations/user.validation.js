// src/validations/user.validation.js
import { z } from 'zod';

export const userLoginSchema = z.object({
  name: z.string().min(1),
  password: z.string().min(3),
});

export const createUserSchema = z.object({
  name: z.string().min(1),
  password: z.string().min(3),
  storeId: z.string().optional(),
});