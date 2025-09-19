import type { Request, Response, NextFunction } from 'express';
import * as svc from './services';
import { assignSchema, returnSchema, expendSchema } from './schema';

export const postAssign = async (req: Request, res: Response, next: NextFunction) => {
  try { const body = assignSchema.parse(req.body);
        const result = await svc.assign(req.user!, body);
        res.status(201).json(result); } catch (e) { next(e); }
};

export const postReturn = async (req: Request, res: Response, next: NextFunction) => {
  try { const body = returnSchema.parse(req.body);
        const result = await svc.returnAssigned(req.user!, body);
        res.status(201).json(result); } catch (e) { next(e); }
};

export const postExpend = async (req: Request, res: Response, next: NextFunction) => {
  try { const body = expendSchema.parse(req.body);
        const tx = await svc.expend(req.user!, body);
        res.status(201).json(tx); } catch (e) { next(e); }
};
