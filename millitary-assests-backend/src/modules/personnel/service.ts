import { db } from '@/db/client';
import { personnel } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const create = (data: typeof personnel.$inferInsert) =>
  db.insert(personnel).values(data).returning();

export const list = () => db.select().from(personnel);

export const update = (id: string, data: Partial<typeof personnel.$inferInsert>) =>
  db.update(personnel).set(data).where(eq(personnel.id, id)).returning();

export const remove = (id: string) =>
  db.delete(personnel).where(eq(personnel.id, id)).returning();
