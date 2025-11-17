// src/middleware/auth.middleware.js
import { verifyToken } from '../utils/jwt.js';
import prisma from '../config/database.js';
import { error } from '../utils/response.js';

export const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  console.log('[Auth] Header:', auth); // ← DEBUG

  if (!auth?.startsWith('Bearer ')) {
    console.log('[Auth] No Bearer token');
    return error(res, 'No token', 401);
  }

  const token = auth.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    console.log('[Auth] Decoded:', decoded); // ← DEBUG

    const dbToken = await prisma.token.findUnique({ where: { token } });
    if (!dbToken || dbToken.expiresAt < new Date()) {
      console.log('[Auth] Token invalid or expired');
      return error(res, 'Invalid or expired token', 401);
    }

    req.user = decoded;
    next();
  } catch (err) {
    console.log('[Auth] JWT verify failed:', err.message);
    error(res, 'Invalid token', 401);
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return error(res, 'Admin access required', 403);
  next();
};