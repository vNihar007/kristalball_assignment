import type { Request, Response, NextFunction } from 'express';
import { signupSchema, loginSchema } from './schema';
import * as svc from './service';

export async function postSignup(req: Request, res: Response, next: NextFunction) {
  try {
    const body = signupSchema.parse(req.body);
    const result = await svc.signup(body.email, body.password, body.roles, body.baseId);
    res.status(201).json(result);
  } catch (e) { next(e); }
}

export async function postLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const result = await svc.login(body.email, body.password);
    res.json(result);
  } catch (e) { next(e); }
}
