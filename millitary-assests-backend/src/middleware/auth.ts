import type { Request, Response, NextFunction } from 'express';
import { verifyAny } from '@/utils/jwt';
import { ROLES } from '@/constants/roles';
import type { RoleCode } from '@/constants/roles';

declare global {
  namespace Express {
    interface Request { user?: { id: string; roles: RoleCode[]; baseId?: string | null }; }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try { req.user = verifyAny(token); next(); }
  catch { return res.status(401).json({ error: 'Invalid token' }); }
}

export function requireRoles(...roles: RoleCode[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!req.user.roles.some(r => roles.includes(r))) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

export const onlyAdmin     = requireRoles(ROLES.ADMIN);
export const cmdrOrAdmin   = requireRoles(ROLES.ADMIN, ROLES.BASE_COMMANDER);
export const logOrAbove    = requireRoles(ROLES.ADMIN, ROLES.BASE_COMMANDER, ROLES.LOG_OFFICER);
