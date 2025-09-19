import { Router } from 'express';
import { getAll, postCreate, putUpdate, delRemove } from './controller';
import { requireAuth, logOrAbove } from '@/middleware/auth';

const r = Router();
r.use(requireAuth);
r.get('/', getAll);
r.post('/', logOrAbove, postCreate);
r.put('/:id', logOrAbove, putUpdate);
r.delete('/:id', logOrAbove, delRemove);
export default r;
