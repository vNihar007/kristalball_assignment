import type { Request, Response, NextFunction } from 'express';
import * as svc from './service';
import { createPersonnelSchema, updatePersonnelSchema } from './schema';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createPersonnelSchema.parse(req.body);
    const [row] = await svc.create(body);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
};

export const getAll = async (_: Request, res: Response) => {
  const rows = await svc.list();
  res.json(rows);
};

export const putUpdate = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = updatePersonnelSchema.parse(req.body);
    // Remove undefined keys to satisfy Partial<...> without undefined types
    const data = Object.fromEntries(
      Object.entries(body).filter(([, v]) => v !== undefined)
    ) as Partial<typeof import('@/db/schema').personnel.$inferInsert>;
    const [row] = await svc.update(req.params.id, data);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (e) {
    next(e);
  }
};

export const delRemove = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    await svc.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};
