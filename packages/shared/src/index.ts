import { z } from 'zod';

export const orderStatusSchema = z.enum(['RECEBIDO', 'EM_PREPARO', 'SAIU', 'ENTREGUE', 'CANCELADO']);

export const createOrderSchema = z.object({
  restaurantId: z.string(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  type: z.enum(['PICKUP', 'DELIVERY']),
  items: z.array(
    z.object({
      itemId: z.string(),
      name: z.string(),
      priceCents: z.number().int().nonnegative(),
      quantity: z.number().int().positive(),
      notes: z.string().optional(),
      options: z.array(z.object({ name: z.string(), priceCents: z.number().int().nonnegative() }))
    })
  )
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
