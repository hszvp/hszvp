import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  it('creates order totals and emits outbox via queue', async () => {
    const prisma: any = {
      restaurant: { findUnique: jest.fn().mockResolvedValue({ id: 'r1', deliveryFee: 500 }) },
      order: { create: jest.fn().mockResolvedValue({ restaurantId: 'r1', code: 'ABC123', customerPhone: '55' }) },
      outboxEvent: { upsert: jest.fn().mockResolvedValue({ id: 'o1' }) }
    };
    const queue: any = { add: jest.fn() };
    const svc = new OrdersService(prisma, queue);

    const result = await svc.createOrder({
      restaurantId: 'r1',
      customerName: 'Fulano',
      customerPhone: '55',
      type: 'DELIVERY',
      items: [{ itemId: 'i1', name: 'X', priceCents: 1000, quantity: 2, options: [] }]
    } as any);

    expect(result.code).toBe('ABC123');
    expect(prisma.order.create).toHaveBeenCalled();
    expect(queue.add).toHaveBeenCalled();
  });
});
