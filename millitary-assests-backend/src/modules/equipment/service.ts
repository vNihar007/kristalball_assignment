import { db } from '@/db/client';
import { equipment } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const list = () => db.select().from(equipment);
export const create = (data: typeof equipment.$inferInsert) =>
  db.insert(equipment).values(data).returning();
export const update = (id: string, data: Partial<typeof equipment.$inferInsert>) =>
  db.update(equipment).set(data).where(eq(equipment.id, id)).returning();
export const remove = (id: string) =>
  db.delete(equipment).where(eq(equipment.id, id)).returning();
