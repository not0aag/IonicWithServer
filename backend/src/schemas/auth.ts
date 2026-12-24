import { z } from 'zod';

export const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be at most 32 characters')
    .regex(/^[A-Za-z0-9_]+$/, 'Username may contain letters, numbers, and underscores only'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password is too long'),
});

export type CredentialsInput = z.infer<typeof credentialsSchema>;
