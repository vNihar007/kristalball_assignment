import { z } from 'zod';


export const userSchema = z.object({
name: z.string().min(2),
role: z.enum(['admin', 'soldier', 'operator']),
email: z.string().email(),
});


export type UserInput = z.infer<typeof userSchema>;
