import { z } from 'zod';
import { ROLES } from '@/constants/roles';

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  baseId: z.string().uuid().optional(),
  roles: z.array(z.enum([ROLES.ADMIN, ROLES.BASE_COMMANDER, ROLES.LOG_OFFICER])).min(1),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
