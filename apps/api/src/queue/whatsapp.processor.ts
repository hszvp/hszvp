import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../common/prisma.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';

@Processor('whatsapp')
export class WhatsAppProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsapp: WhatsAppService
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    if (job.name === 'send-outbox-message') {
      const outbox = await this.prisma.outboxEvent.findUnique({ where: { id: job.data.outboxId } });
      if (!outbox || outbox.status === 'SENT') return;
      const payload: any = outbox.payloadJson;
      const text = outbox.type === 'ORDER_CREATED'
        ? `Recebemos seu pedido ${payload.orderCode}.`
        : `Seu pedido ${payload.orderCode} agora está: ${payload.status}`;
      await this.whatsapp.sendTextMessage(outbox.restaurantId, payload.customerPhone, text);
      await this.prisma.outboxEvent.update({ where: { id: outbox.id }, data: { status: 'SENT', sentAt: new Date() } });
    }

    if (job.name === 'order-delay-check') {
      const order = await this.prisma.order.findUnique({ where: { id: job.data.orderId } });
      if (order && order.status === job.data.status && !['ENTREGUE', 'CANCELADO'].includes(order.status)) {
        await this.whatsapp.sendTextMessage(order.restaurantId, order.customerPhone, `Seu pedido ${order.code} está em andamento, tivemos um atraso.`);
      }
    }
  }
}
