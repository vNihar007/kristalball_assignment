import type { Request, Response, NextFunction } from "express";
import { createBaseSchema, updateBaseSchema, listBasesQuerySchema } from "./schema";
import * as svc from "./service";
import { baseIdParamSchema } from "./schema";



export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const body = createBaseSchema.parse(req.body);
    const base = await svc.createBase(body);
    res.status(201).json(base);
  } catch (e) { next(e); }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listBasesQuerySchema.parse(req.query);
    const result = await svc.listBases(query);
    res.json(result);
  } catch (e) { next(e); }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const {id} = baseIdParamSchema.parse(req.params);
    const base = await svc.getBaseById(id);
    if (!base) return res.status(404).json({ error: "Base not found" });
    res.json(base);
  } catch (e) { next(e); }
}

// update: validate :id and body
export async function update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = baseIdParamSchema.parse(req.params);
      const body = updateBaseSchema.parse(req.body);
      const base = await svc.updateBase(id, body);
      if (!base) return res.status(404).json({ error: "Base not found" });
      res.json(base);
    } catch (e) { next(e); }
  }
  
  // remove: validate :id
  export async function remove(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = baseIdParamSchema.parse(req.params);
      const base = await svc.deleteBase(id);
      if (!base) return res.status(404).json({ error: "Base not found" });
      res.status(204).send();
    } catch (e) { next(e); }
  }