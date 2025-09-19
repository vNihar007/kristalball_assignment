import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import type { RoleCode } from '@/constants/roles';

export type JwtPayload = { id: string; roles: RoleCode[]; baseId?: string | null };

export const signAccess = (payload: JwtPayload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: '30m' });

export const signRefresh = (payload: JwtPayload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });

export const verifyAny = (token: string) => jwt.verify(token, env.JWT_SECRET) as JwtPayload;
