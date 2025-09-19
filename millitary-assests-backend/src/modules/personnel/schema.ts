import { z } from 'zod';

export const createPersonnelSchema = z.object({
  serviceNo: z.string().min(2),
  name: z.string().min(2),
  rank: z.string().optional(),
  baseId: z.string().uuid(),
});

export const updatePersonnelSchema = createPersonnelSchema.partial();
