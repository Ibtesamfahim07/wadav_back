// src/services/admin.service.js
import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { signToken } from '../utils/jwt.js';

export const adminLogin = async ({ username, password }) => {
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new Error('Invalid credentials');
  }

  const token = signToken({ id: admin.id, role: 'admin' });
  await prisma.token.create({
    data: { token, type: 'access', adminId: admin.id, expiresAt: new Date(Date.now() + 15 * 60 * 1000) },
  });

  return { token };
};

export const createUser = async ({ name, password, storeId }) => {
  const hashed = await bcrypt.hash(password, 10);
  return await prisma.user.create({
    data: { name, password: hashed, storeId },
    select: { id: true, name: true },
  });
};