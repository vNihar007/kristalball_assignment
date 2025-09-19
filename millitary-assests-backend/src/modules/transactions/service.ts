import { db } from '@/db/client';
import { transactions, purchases, transfers, txKind, txStatus } from '@/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { env } from '@/config/env';
import type { RoleCode } from '@/constants/roles';

function canBackdate(ts: Date, roles: RoleCode[]) {
  const diffDays = Math.floor((Date.now() - ts.getTime())/86400000);
  const window = roles.includes('BASE_COMMANDER' as RoleCode) || roles.includes('ADMIN' as RoleCode)
    ? env.BACKDATE_DAYS_CMD : env.BACKDATE_DAYS_LOG;
  if (diffDays > window) throw { status: 400, message: `Back-date exceeds ${window} days` };
}

export async function getStock(baseId: string, equipmentId: string) {
  // SUM with signs
  const rows = await db.execute(sql`
    SELECT COALESCE(SUM(
      CASE
        WHEN kind IN ('OPENING','PURCHASE','TRANSFER_IN','RETURN') THEN qty
        WHEN kind IN ('TRANSFER_OUT','ASSIGN','EXPEND') THEN -qty
        ELSE 0
      END
    ),0) AS stock
    FROM transactions
    WHERE base_id = ${baseId} AND equipment_id = ${equipmentId}
  `);
  return Number(rows.rows[0]?.stock ?? 0);
}

export async function purchase(actor: { id: string; roles: RoleCode[] }, body: {
  baseId: string; equipmentId: string; qty: number; ts: string; supplier?: string | undefined; documentNo?: string | undefined;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);

  const [tx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId: body.baseId, equipmentId: body.equipmentId,
    kind: 'PURCHASE', qty: body.qty, meta: null
  }).returning();
  if (!tx) throw { status: 500, message: 'Failed to create purchase transaction' };
  await db.insert(purchases).values({ txId: tx.id, supplier: body.supplier ?? null, documentNo: body.documentNo ?? null });
  return tx;
}

export async function transferOut(actor: { id: string; roles: RoleCode[] }, body: {
  fromBaseId: string; toBaseId: string; equipmentId: string; qty: number; ts: string;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);
  const stock = await getStock(body.fromBaseId, body.equipmentId);
  if (stock < body.qty) throw { status: 400, message: `Insufficient stock: have ${stock}` };

  const [tx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId: body.fromBaseId, equipmentId: body.equipmentId,
    kind: 'TRANSFER_OUT', qty: body.qty, status: 'IN_TRANSIT', meta: { to_base_id: body.toBaseId }
  }).returning();
  if (!tx) throw { status: 500, message: 'Failed to create transfer out transaction' };
  await db.insert(transfers).values({ txId: tx.id, fromBaseId: body.fromBaseId, toBaseId: body.toBaseId });
  return tx;
}

export async function transferIn(actor: { id: string; roles: RoleCode[] }, body: {
  outTxId: string; toBaseId: string; ts: string;
}) {
  const ts = new Date(body.ts);
  canBackdate(ts, actor.roles);

  const out = await db.select().from(transactions).where(and(
    eq(transactions.id, body.outTxId), eq(transactions.kind, 'TRANSFER_OUT')
  ));
  const o = out[0];
  if (!o) throw { status: 404, message: 'OUT transfer not found' };

  // Create IN at destination; link relatedTxId
  const [inTx] = await db.insert(transactions).values({
    ts, actorUserId: actor.id, baseId: body.toBaseId,
    equipmentId: o.equipmentId, kind: 'TRANSFER_IN', qty: o.qty, relatedTxId: o.id, status: 'DELIVERED',
    meta: { from_base_id: o.baseId }
  }).returning();
  if (!inTx) throw { status: 500, message: 'Failed to create transfer in transaction' };

  // Mark OUT as delivered as well
  await db.update(transactions).set({ status: 'DELIVERED' }).where(eq(transactions.id, o.id));
  await db.insert(transfers).values({ txId: inTx.id, fromBaseId: o.baseId, toBaseId: body.toBaseId });
  return inTx;
}

