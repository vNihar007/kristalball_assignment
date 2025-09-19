import { z } from 'zod';
export const purchaseSchema = z.object({
  baseId: z.string().uuid(),
  equipmentId: z.string().uuid(),
  qty: z.number().int().positive(),
  ts: z.string().datetime(),
  supplier: z.string().optional(),
  documentNo: z.string().optional()
});

export const transferOutSchema = z.object({
  fromBaseId: z.string().uuid(),
  toBaseId: z.string().uuid(),
  equipmentId: z.string().uuid(),
  qty: z.number().int().positive(),
  ts: z.string().datetime()
});

export const transferInSchema = z.object({
  outTxId: z.string().uuid(),      // related OUT
  toBaseId: z.string().uuid(),
  ts: z.string().datetime()
});
