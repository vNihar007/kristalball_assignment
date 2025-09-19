import type { Request, Response, NextFunction } from 'express';
import * as svc from './service';
import { purchaseSchema, transferOutSchema, transferInSchema } from './schema';

export async function postPurchase(req: Request, res: Response, next: NextFunction) {
  try {
    const body = purchaseSchema.parse(req.body);
    const actor = req.user!;
    const tx = await svc.purchase(actor, body);
    res.status(201).json(tx);
  } catch (e) { next(e); }
}

export async function postTransferOut(req: Request, res: Response, next: NextFunction) {
  try {
    const body = transferOutSchema.parse(req.body);
    const actor = req.user!;
    const tx = await svc.transferOut(actor, body);
    res.status(201).json(tx);
  } catch (e) { next(e); }
}

export async function postTransferIn(req: Request, res: Response, next: NextFunction) {
  try {
    const body = transferInSchema.parse(req.body);
    const actor = req.user!;
    const tx = await svc.transferIn(actor, body);
    res.status(201).json(tx);
  } catch (e) { next(e); }
}
