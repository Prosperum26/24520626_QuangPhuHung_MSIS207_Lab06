import type { Request, RequestHandler } from 'express';

export interface AuthUser {
  uid: string;
  name: string;
}

export type VerifyToken = (token: string) => Promise<AuthUser>;

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

export function verifyFirebaseToken(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (token) {
      try {
        req.user = await verify(token);
        next();
        return;
      } catch {
        // token sai hoặc hết hạn: rơi xuống 401
      }
    }
    res.status(401).json({ error: 'Unauthorized' });
  };
}

// Dùng sau middleware verifyFirebaseToken.
export function requireUser(req: Request): AuthUser {
  if (!req.user) throw new Error('Route thiếu verifyFirebaseToken');
  return req.user;
}
