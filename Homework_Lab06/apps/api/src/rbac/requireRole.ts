import type { RequestHandler } from 'express';
import { requireUser } from '../middleware/verifyFirebaseToken.js';
import type { RbacStore } from './store.js';

// Dùng sau verifyFirebaseToken: 401 do middleware trước lo, ở đây chỉ còn 403 khi thiếu role.
// Role tra theo Firebase uid trong PostgreSQL mỗi request (không tin role do client gửi lên).
export function requireRole(role: string, store: RbacStore): RequestHandler {
  return async (req, res, next) => {
    const roles = await store.rolesOf(requireUser(req).uid);
    if (roles.includes(role)) next();
    else res.status(403).json({ error: `Cần role ${role}` });
  };
}
