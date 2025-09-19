import { Router } from 'express';
import { requireAuth } from '@/middleware/auth';
import { ledgerQuerySchema } from './schema';
import { fetchLedger } from './service';
import { Parser as Json2Csv } from 'json2csv';

const r = Router();
r.use(requireAuth);

r.get('/export', async (req, res, next) => {
  try {
    const q = ledgerQuerySchema.parse(req.query);
    const rows = await fetchLedger(q);
    if (q.format === 'csv') {
      const parser = new Json2Csv({
        fields: [
          'id','ts','kind','qty','status','relatedTxId',
          'baseId','baseName','equipmentId','equipmentCode','equipmentName',
          'actorUserId','actorEmail','meta'
        ]
      });
      const csv = parser.parse(rows.map(r => ({ ...r, meta: JSON.stringify(r.meta ?? {}) })));
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="ledger.csv"');
      res.send(csv);
    } else {
      res.json({ data: rows });
    }
  } catch (e) { next(e); }
});

export default r;
