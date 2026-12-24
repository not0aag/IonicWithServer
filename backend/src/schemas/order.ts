import { z } from 'zod';

export const orderCreateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
      }),
    )
    .min(1, 'Order must include at least one item'),
});

export const orderIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type OrderCreateInput = z.infer<typeof orderCreateSchema>;
