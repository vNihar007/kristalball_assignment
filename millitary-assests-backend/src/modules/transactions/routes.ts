import { Router } from 'express';
import { requireAuth, logOrAbove, cmdrOrAdmin } from '@/middleware/auth';
import { postPurchase, postTransferIn, postTransferOut } from './controller';

const r = Router();
r.use(requireAuth);

r.post('/purchases', logOrAbove, postPurchase);
r.post('/transfers/out', logOrAbove, postTransferOut);
r.post('/transfers/in',  cmdrOrAdmin, postTransferIn);

export default r;
