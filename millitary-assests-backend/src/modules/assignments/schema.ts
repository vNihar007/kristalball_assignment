import { z } from 'zod';

export const assignSchema = z.object({
  baseId: z.string().uuid(),
  personnelId: z.string().uuid(),
  equipmentId: z.string().uuid(),
  qty: z.number().int().positive(),
  ts: z.string().datetime(),
});

export const returnSchema = z.object({
  assignmentId: z.string().uuid(),
  ts: z.string().datetime(),
});

export const expendSchema = z.object({
  baseId: z.string().uuid(),
  personnelId: z.string().uuid().optional(),
  equipmentId: z.string().uuid(),
  qty: z.number().int().positive(),
  ts: z.string().datetime(),
  note: z.string().optional(),
});
