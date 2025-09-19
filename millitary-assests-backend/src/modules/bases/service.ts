import { db } from "@/db/client";
import { bases } from "@/db/schema";
import { asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { CreateBaseInput, UpdateBaseInput, ListBasesQuery } from "./schema";


export async function createBase(data: CreateBaseInput) {
  try {
    const [row] = await db.insert(bases).values(data).returning();
    return row;
  } catch (err: any) {
    // unique violation
    if (err?.code === "23505") {
      throw { status: 409, message: `Base with name "${data.name}" already exists` };
    }
    throw err;
  }
}


export async function getBaseById(id: string) {
  const rows = await db.select().from(bases).where(eq(bases.id, id));
  return rows[0] || null;
}



export async function listBases(query: ListBasesQuery) {
  const { q, limit, offset, orderBy, orderDir } = query;
  const orderCol =
    orderBy === "location" ? bases.location :
    orderBy === "createdAt" ? bases.createdAt : bases.name;

  const where = q
    ? or(ilike(bases.name, `%${q}%`), ilike(bases.location, `%${q}%`))
    : undefined;

  const orderExpr = orderDir === "asc" ? asc(orderCol) : desc(orderCol);

  const data = await db
    .select()
    .from(bases)
    .where(where)
    .orderBy(orderExpr)
    .limit(limit)
    .offset(offset);

  // total count for pagination
  const countRes = q
    ? await db.execute(sql`
        SELECT COUNT(*)::int AS count
        FROM bases
        WHERE name ILIKE ${`%${q}%`} OR location ILIKE ${`%${q}%`}
      `)
    : await db.execute(sql`
        SELECT COUNT(*)::int AS count
        FROM bases
      `);

  const total = Number((countRes as any).rows?.[0]?.count ?? 0);
  return { data, total, limit, offset };
}


export async function updateBase(id: string, data: UpdateBaseInput) {
  try {
    const [row] = await db.update(bases).set(data).where(eq(bases.id, id)).returning();
    return row || null;
  } catch (err: any) {
    if (err?.code === "23505" && data.name) {
      throw { status: 409, message: `Base with name "${data.name}" already exists` };
    }
    throw err;
  }
}


export async function deleteBase(id: string) {
  const [row] = await db.delete(bases).where(eq(bases.id, id)).returning();
  return row || null;
}
