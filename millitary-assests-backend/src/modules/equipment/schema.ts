import { z } from 'zod';
export const equipmentCreateSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  equipmentType: z.string().min(2),
  isConsumable: z.boolean().default(false),
  serialTracked: z.boolean().default(false),
});
export const equipmentUpdateSchema = equipmentCreateSchema.partial();
