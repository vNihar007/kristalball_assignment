import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { db } from '@/db/client';
import { sql } from 'drizzle-orm';
import { z } from 'zod';

const r = Router();
r.use(requireAuth);

const qSchema = z.object({
  baseId: z.string().uuid().optional(),
  equipmentType: z.string().optional(), // weapon|vehicle|ammo (your values)
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

// Helper to build WHERE parts safely
function buildWhereParts(q: z.infer<typeof qSchema>) {
  const parts: any[] = [];
  if (q.baseId) parts.push(sql`base_id = ${q.baseId}`);
  if (q.equipmentType) parts.push(sql`equipment_id IN (SELECT id FROM equipment WHERE equipment_type = ${q.equipmentType})`);
  if (q.from) parts.push(sql`ts >= ${new Date(q.from)}`);
  if (q.to) parts.push(sql`ts <= ${new Date(q.to)}`);
  return parts;
}

function whereSql(parts: any[]) {
  return parts.length === 0 ? sql`` : sql`WHERE ${sql.join(parts, sql` AND `)}`;
}

// GET /api/v1/dashboard - KPIs with optional filters
r.get('/', async (req, res, next) => {
  try {
    const q = qSchema.parse(req.query);
    const WHERE = whereSql(buildWhereParts(q));

    const [opening, closing, net, assigned, expended] = await Promise.all([
      db.execute(sql`SELECT COALESCE(SUM(CASE WHEN kind='OPENING' THEN qty ELSE 0 END),0) AS v FROM transactions ${WHERE}`),
      db.execute(sql`
        SELECT COALESCE(SUM(
          CASE WHEN kind IN ('OPENING','PURCHASE','TRANSFER_IN','RETURN') THEN qty
               WHEN kind IN ('TRANSFER_OUT','ASSIGN','EXPEND') THEN -qty
               ELSE 0 END
        ),0) AS v FROM transactions ${WHERE}`),
      db.execute(sql`
        SELECT COALESCE(SUM(
          CASE WHEN kind IN ('PURCHASE','TRANSFER_IN') THEN qty
               WHEN kind IN ('TRANSFER_OUT') THEN -qty
               ELSE 0 END
        ),0) AS v FROM transactions ${WHERE}`),
      db.execute(sql`SELECT COALESCE(SUM(CASE WHEN kind='ASSIGN' THEN qty ELSE 0 END),0) AS v FROM transactions ${WHERE}`),
      db.execute(sql`SELECT COALESCE(SUM(CASE WHEN kind='EXPEND' THEN qty ELSE 0 END),0) AS v FROM transactions ${WHERE}`),
    ]);

    res.json({
      openingBalance: Number(opening.rows[0]?.v ?? 0),
      closingBalance: Number(closing.rows[0]?.v ?? 0),
      netMovement: Number(net.rows[0]?.v ?? 0),
      assigned: Number(assigned.rows[0]?.v ?? 0),
      expended: Number(expended.rows[0]?.v ?? 0),
      filters: q,
    });
  } catch (e) { next(e); }
});

/**
 * GET /api/v1/dashboard/net-movement
 * For the popup: returns breakdown buckets.
 * ?baseId=&equipmentType=&from=&to=
 */
r.get('/net-movement', async (req, res, next) => {
  try {
    const q = qSchema.parse(req.query);
    const baseParts = buildWhereParts(q);
    const WHERE_PURCHASE = whereSql([...baseParts, sql`kind='PURCHASE'`]);
    const WHERE_TIN = whereSql([...baseParts, sql`kind='TRANSFER_IN'`]);
    const WHERE_TOUT = whereSql([...baseParts, sql`kind='TRANSFER_OUT'`]);

    const [purchases, tin, tout] = await Promise.all([
      db.execute(sql`SELECT COALESCE(SUM(qty),0) AS v FROM transactions ${WHERE_PURCHASE}`),
      db.execute(sql`SELECT COALESCE(SUM(qty),0) AS v FROM transactions ${WHERE_TIN}`),
      db.execute(sql`SELECT COALESCE(SUM(qty),0) AS v FROM transactions ${WHERE_TOUT}`),
    ]);

    res.json({
      purchases: Number(purchases.rows[0]?.v ?? 0),
      transferIn: Number(tin.rows[0]?.v ?? 0),
      transferOut: Number(tout.rows[0]?.v ?? 0),
      net: Number(purchases.rows[0]?.v ?? 0) + Number(tin.rows[0]?.v ?? 0) - Number(tout.rows[0]?.v ?? 0),
      filters: q,
    });
  } catch (e) { next(e); }
});

export default r;
