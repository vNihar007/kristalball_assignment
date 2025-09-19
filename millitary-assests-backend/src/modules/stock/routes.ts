import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { db } from '@/db/client';
import { sql } from 'drizzle-orm';

const r = Router();
r.use(requireAuth);

r.get('/', async (req, res) => {
    const { baseId, equipmentId } = req.query as any;
  
    // Validate and coerce
    const baseIdNum = Number(baseId);
    const equipmentIdNum = Number(equipmentId);
    if (!Number.isFinite(baseIdNum) || !Number.isFinite(equipmentIdNum)) {
      return res.status(400).json({ message: 'Invalid baseId or equipmentId' });
    }
  
    const rows = await db.execute(sql`
      SELECT COALESCE(SUM(
        CASE WHEN kind IN ('OPENING','PURCHASE','TRANSFER_IN','RETURN') THEN qty
             WHEN kind IN ('TRANSFER_OUT','ASSIGN','EXPEND') THEN -qty
             ELSE 0 END
      ),0) AS stock
      FROM transactions
      WHERE base_id = ${baseIdNum} AND equipment_id = ${equipmentIdNum}
    `);
  
    const stock = Number(rows.rows?.[0]?.stock ?? 0);
    res.json({ stock });
  });

export default r;
