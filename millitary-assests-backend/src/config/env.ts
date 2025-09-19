import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  PORT: z.coerce.number().default(4000),
  BACKDATE_DAYS_LOG: z.coerce.number().default(7),
  BACKDATE_DAYS_CMD: z.coerce.number().default(14),
});

export const env = EnvSchema.parse(process.env);
