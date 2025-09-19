import type { Request, Response, NextFunction } from 'express';
import * as svc from './service';
import { equipmentCreateSchema, equipmentUpdateSchema } from './schema';

export async function getAll(_req: Request, res: Response) {
  const data = await svc.list(); res.json({ data });
}
export async function postCreate(req: Request, res: Response, next: NextFunction) {
  try { const body = equipmentCreateSchema.parse(req.body);
        // Map booleans to integers as per DB schema
        const dbData = {
          code: body.code,
          name: body.name,
          equipmentType: body.equipmentType,
          isConsumable: body.isConsumable ? 1 : 0,
          serialTracked: body.serialTracked ? 1 : 0,
        };
        const [row] = await svc.create(dbData); res.status(201).json(row); }
  catch (e) { next(e); }
}
export async function putUpdate(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try { const body = equipmentUpdateSchema.parse(req.body);
        // Build a patch object without undefineds and convert booleans to integers
        const patch: Record<string, unknown> = {};
        if (body.code !== undefined) patch.code = body.code;
        if (body.name !== undefined) patch.name = body.name;
        if (body.equipmentType !== undefined) patch.equipmentType = body.equipmentType;
        if (body.isConsumable !== undefined) patch.isConsumable = body.isConsumable ? 1 : 0;
        if (body.serialTracked !== undefined) patch.serialTracked = body.serialTracked ? 1 : 0;
        const [row] = await svc.update(req.params.id, patch); res.json(row); }
  catch (e) { next(e); }
}
export async function delRemove(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try { await svc.remove(req.params.id); res.status(204).send(); }
  catch (e) { next(e); }
}
