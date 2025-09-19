import { Router } from 'express';
import { requireAuth, logOrAbove, cmdrOrAdmin } from '@/middleware/auth';
import { postAssign, postReturn, postExpend } from './controller';

const r = Router();
r.use(requireAuth);
r.post('/assign',  logOrAbove,  postAssign);
r.post('/return',  cmdrOrAdmin, postReturn);
r.post('/expend',  logOrAbove,  postExpend);
export default r;
