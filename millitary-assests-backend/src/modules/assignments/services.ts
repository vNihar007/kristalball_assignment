import { db } from '@/db/client';
import { assignments, equipment, transactions, expenditures } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { env } from '@/config/env';
import type { RoleCode } from '@/constants/roles';

function canBackdate(ts: Date, roles: RoleCode[]) {
  const diffDays = Math.floor((Date.now() - ts.getTime()) / 86400000);
  const limit = roles.includes('ADMIN' as RoleCode) || roles.includes('BASE_COMMANDER' as RoleCode)
    ? env.BACKDATE_DAYS_CMD : env.BACKDATE_DAYS_LOG;
  if (diffDays > limit) throw { status: 400, message: `Back-date exceeds ${limit} days` };
}

async function currentStock(baseId: string, equipmentId: string) {
  const r = await db.execute(sql`
    SELECT COALESCE(SUM(
      CASE
        WHEN kind IN ('OPENING','PURCHASE','TRANSFER_IN','RETURN') THEN qty
        WHEN kind IN ('TRANSFER_OUT','ASSIGN','EXPEND') THEN -qty
        ELSE 0 END
    ),0) AS stock
    FROM transactions
    WHERE base_id = ${baseId} AND equipment_id = ${equipmentId}
  `);
  return Number(r.rows?.[0]?.stock ?? 0);
}

export async function assign(actor: { id: string; roles: RoleCode[] }, body: {
  baseId: string; personnelId: string; equipmentId: string; qty: number; ts: string;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);

  const stock = await currentStock(body.baseId, body.equipmentId);
  if (stock < body.qty) throw { status: 400, message: `Insufficient stock: have ${stock}` };

  const [tx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId: body.baseId, equipmentId: body.equipmentId,
    kind: 'ASSIGN', qty: body.qty
  }).returning();

  if (!tx) throw { status: 500, message: 'Failed to create assignment transaction' };

  const [asmt] = await db.insert(assignments).values({
    personnelId: body.personnelId, equipmentId: body.equipmentId, qty: body.qty,
    assignedAt: ts, status: 'ASSIGNED', assignTxId: tx.id
  }).returning();

  return { tx, assignment: asmt };
}

export async function returnAssigned(actor: { id: string; roles: RoleCode[] }, body: {
  assignmentId: string; ts: string;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);

  const a = (await db.select().from(assignments).where(eq(assignments.id, body.assignmentId)))[0];
  if (!a) throw { status: 404, message: 'Assignment not found' };
  if (a.status !== 'ASSIGNED') throw { status: 400, message: `Already ${a.status}` };

  // derive baseId from original assign tx
  const baseIdRow = await db.execute(
    sql`SELECT base_id FROM transactions WHERE id = ${a.assignTxId}`
  );
  // @ts-expect-error drizzle execute typing
  const baseId = baseIdRow.rows[0].base_id as string;

  const [tx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId, equipmentId: a.equipmentId,
    kind: 'RETURN', qty: a.qty, relatedTxId: a.assignTxId
  }).returning();

  if (!tx) throw { status: 500, message: 'Failed to create return transaction' };

  const [updated] = await db.update(assignments).set({
    status: 'RETURNED', returnedAt: ts, returnTxId: tx.id
  }).where(eq(assignments.id, body.assignmentId)).returning();

  return { tx, assignment: updated };
}

export async function expend(actor: { id: string; roles: RoleCode[] }, body: {
  baseId: string; personnelId?: string | undefined; equipmentId: string; qty: number; ts: string; note?: string | undefined;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);

  const eqRow = (await db.select().from(equipment).where(eq(equipment.id, body.equipmentId)))[0];
  if (!eqRow) throw { status: 404, message: 'Equipment not found' };
  if (!eqRow.isConsumable) throw { status: 400, message: 'Only consumables can be expended' };

  const stock = await currentStock(body.baseId, body.equipmentId);
  if (stock < body.qty) throw { status: 400, message: `Insufficient stock: have ${stock}` };

  const [tx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId: body.baseId, equipmentId: body.equipmentId,
    kind: 'EXPEND', qty: body.qty, meta: { personnelId: body.personnelId ?? null, note: body.note ?? null }
  }).returning();

  if (!tx) throw { status: 500, message: 'Failed to create expenditure transaction' };

  await db.insert(expenditures).values({ txId: tx.id, personnelId: body.personnelId ?? null, note: body.note ?? null });
  return tx;
}
