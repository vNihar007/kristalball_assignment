import { Router } from 'express';
import { requireAuth, logOrAbove } from '@/middleware/auth';
import { create, getAll, putUpdate, delRemove } from './controller';

const r = Router();
r.use(requireAuth);
r.get('/', getAll);
r.post('/', logOrAbove, create);
r.put('/:id', logOrAbove, putUpdate);
r.delete('/:id', logOrAbove, delRemove);
export default r;
