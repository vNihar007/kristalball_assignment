import type { Request, Response, NextFunction } from 'express';
let hits = 0;
export function simpleRateLimiter(_req: Request, res: Response, next: NextFunction) {
  hits++; if (hits > 2000) return res.status(429).json({ error: 'Too many requests' });
  next();
}
