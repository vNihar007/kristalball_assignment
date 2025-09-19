import bcrypt from 'bcrypt';
import { db } from '@/db/client';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { signAccess, signRefresh } from '@/utils/jwt';
import type { RoleCode } from '@/constants/roles';

export async function signup(email: string, password: string, roles: RoleCode[], baseId?: string) {
  const hash = await bcrypt.hash(password, 10);
  const inserted = await db.insert(users).values({
    email, passwordHash: hash, baseId: baseId ?? null, rolesCsv: roles.join(','), isActive: 1
  }).returning();
  const [u] = inserted;
  if (!u) throw { status: 500, message: 'Failed to create user' };
  const payload = { id: u.id, roles, baseId: u.baseId ?? null };
  return { user: { id: u.id, email: u.email, roles, baseId: u.baseId ?? null },
           access_token: signAccess(payload), refresh_token: signRefresh(payload) };
}

export async function login(email: string, password: string) {
  const rows = await db.select().from(users).where(eq(users.email, email));
  const u = rows[0];
  if (!u || !u.isActive) throw { status: 401, message: 'Invalid credentials' };
  const ok = await bcrypt.compare(password, u.passwordHash);
  if (!ok) throw { status: 401, message: 'Invalid credentials' };
  const roles = (u.rolesCsv || '').split(',').filter(Boolean) as RoleCode[];
  const payload = { id: u.id, roles, baseId: u.baseId ?? null };
  return { user: { id: u.id, email: u.email, roles, baseId: u.baseId ?? null },
           access_token: signAccess(payload), refresh_token: signRefresh(payload) };
}
