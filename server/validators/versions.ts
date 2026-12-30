import { z } from 'zod';

export const createVersionSchema = z
  .object({
    label: z.string().trim().min(1, 'Version label is required.').max(180),
  })
  .strict();
