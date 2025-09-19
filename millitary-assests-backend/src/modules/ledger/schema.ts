import { z } from 'zod';

export const ledgerQuerySchema = z.object({
  baseId: z.string().uuid().optional(),
  equipmentId: z.string().uuid().optional(),
  kind: z.enum(['OPENING','PURCHASE','TRANSFER_OUT','TRANSFER_IN','ASSIGN','RETURN','EXPEND','ADJUST']).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  format: z.enum(['json','csv']).default('json')
});
export type LedgerQuery = z.infer<typeof ledgerQuerySchema>;
