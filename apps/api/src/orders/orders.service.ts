import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, OutboxStatus } from '@prisma/client';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { PrismaService } from '../common/prisma.service';
import { CreateOrderDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue
  ) {}

  private makeCode() {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  async createOrder(payload: CreateOrderDto) {
    const subtotal = payload.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    const restaurant = await this.prisma.restaurant.findUnique({ where: { id: payload.restaurantId } });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    const code = this.makeCode();

    const order = await this.prisma.order.create({
      data: {
        restaurantId: payload.restaurantId,
        code,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        type: payload.type,
        status: 'RECEBIDO',
        subtotalCents: subtotal,
        deliveryFeeCents: payload.type === 'DELIVERY' ? restaurant.deliveryFee : 0,
        totalCents: subtotal + (payload.type === 'DELIVERY' ? restaurant.deliveryFee : 0),
        items: {
          create: payload.items.map((item) => ({
            itemId: item.itemId,
            nameSnapshot: item.name,
            priceCentsSnapshot: item.priceCents,
            quantity: item.quantity,
            notes: item.notes,
            options: { create: item.options.map((o) => ({ nameSnapshot: o.name, priceCentsSnapshot: o.priceCents })) }
          }))
        }
      }
    });

    await this.enqueueOutboxEvent(order.restaurantId, 'ORDER_CREATED', {
      orderCode: order.code,
      customerPhone: order.customerPhone
    });

    return order;
  }

  findByCode(code: string) {
    return this.prisma.order.findUnique({ where: { code }, include: { items: true, address: true } });
  }

  async updateStatus(restaurantId: string, code: string, status: OrderStatus) {
    const order = await this.prisma.order.findFirst({ where: { restaurantId, code } });
    if (!order) throw new NotFoundException('Order not found for tenant');

    const updated = await this.prisma.order.update({ where: { id: order.id }, data: { status } });
    await this.enqueueOutboxEvent(restaurantId, 'ORDER_STATUS_CHANGED', {
      orderCode: updated.code,
      status: updated.status,
      customerPhone: updated.customerPhone
    });
    await this.whatsappQueue.add(
      'order-delay-check',
      { restaurantId, orderId: updated.id, status: updated.status },
      { delay: 30 * 60 * 1000 }
    );
    return updated;
  }

  private async enqueueOutboxEvent(restaurantId: string, type: string, payload: unknown) {
    const dedupeKey = `${type}:${JSON.stringify(payload)}`;
    const outbox = await this.prisma.outboxEvent.upsert({
      where: { dedupeKey },
      update: {},
      create: {
        restaurantId,
        type,
        payloadJson: payload as object,
        dedupeKey,
        status: OutboxStatus.PENDING
      }
    });

    await this.whatsappQueue.add('send-outbox-message', { outboxId: outbox.id }, {
      attempts: 5,
      backoff: { type: 'exponential', delay: 2000 }
    });
  }
}
