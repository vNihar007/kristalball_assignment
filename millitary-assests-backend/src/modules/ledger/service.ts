import { db } from '@/db/client';
import { transactions, equipment, bases, users } from '@/db/schema';
import { and, eq, gte, lte } from 'drizzle-orm';
import type { LedgerQuery } from './schema';

export async function fetchLedger(q: LedgerQuery) {
  const where = and(
    q.baseId ? eq(transactions.baseId, q.baseId) : undefined,
    q.equipmentId ? eq(transactions.equipmentId, q.equipmentId) : undefined,
    q.kind ? eq(transactions.kind, q.kind) : undefined,
    q.from ? gte(transactions.ts, new Date(q.from)) : undefined,
    q.to ? lte(transactions.ts, new Date(q.to)) : undefined
  );

  // Join some context for nicer exports
  const rows = await db.select({
    id: transactions.id,
    ts: transactions.ts,
    kind: transactions.kind,
    qty: transactions.qty,
    baseId: transactions.baseId,
    baseName: bases.name,
    equipmentId: transactions.equipmentId,
    equipmentCode: equipment.code,
    equipmentName: equipment.name,
    actorUserId: transactions.actorUserId,
    actorEmail: users.email,
    status: transactions.status,
    relatedTxId: transactions.relatedTxId,
    meta: transactions.meta,
  })
  .from(transactions)
  .leftJoin(bases, eq(bases.id, transactions.baseId))
  .leftJoin(equipment, eq(equipment.id, transactions.equipmentId))
  .leftJoin(users, eq(users.id, transactions.actorUserId))
  .where(where as any)
  .orderBy(transactions.ts);

  return rows;
}
