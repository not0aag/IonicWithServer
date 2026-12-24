import { z } from 'zod';

const money = z.coerce
  .number()
  .finite()
  .min(0, 'Price must be 0 or greater')
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8, {
    message: 'Price can have at most 2 decimal places',
  });

const quantity = z.coerce
  .number()
  .int('Quantity must be an integer')
  .min(0, 'Quantity must be 0 or greater');

export const productIdParamsSchema = z.object({
  id: z.coerce.number().int().positive('Product id must be a positive integer'),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be at most 100 characters'),
  price: money,
  description: z.string().trim().max(1000, 'Description must be at most 1000 characters').optional().default(''),
  quantity: quantity.optional().default(0),
  category: z.string().trim().min(1).max(40).optional().default('General'),
  imageUrl: z.string().trim().max(500).optional().default(''),
});

export const productUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    price: money.optional(),
    description: z.string().trim().max(1000).optional(),
    quantity: quantity.optional(),
    category: z.string().trim().min(1).max(40).optional(),
    imageUrl: z.string().trim().max(500).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

const optionalBoolean = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (typeof value === 'boolean') return value;
    return value === 'true' || value === '1';
  });

export const productListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(40).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: optionalBoolean,
  sort: z.enum(['price', '-price', 'name', 'createdAt']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductListQueryInput = z.infer<typeof productListQuerySchema>;
