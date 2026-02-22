import { Body, Controller, Get, HttpCode, Logger, Post, Query } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { OrdersService } from '../orders/orders.service';

@Controller('webhooks/whatsapp')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsapp: WhatsAppService,
    private readonly orders: OrdersService
  ) {}

  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') verifyToken: string,
    @Query('hub.challenge') challenge: string
  ) {
    const expected = process.env.WHATSAPP_DEFAULT_VERIFY_TOKEN;
    if (mode === 'subscribe' && verifyToken === expected) return challenge;
    return 'invalid_token';
  }

  @Post()
  @HttpCode(200)
  async incoming(@Body() payload: any) {
    const parsed = this.whatsapp.parseWebhook(payload);
    if (!parsed.from || !parsed.text) return { ok: true };

    const config = await this.prisma.whatsAppConfig.findFirst({ where: { phoneNumberId: parsed.phoneNumberId } });
    if (!config) return { ok: true };

    if (parsed.text.includes('cardapio') || parsed.text.includes('menu')) {
      const restaurant = await this.prisma.restaurant.findUnique({ where: { id: config.restaurantId } });
      if (restaurant) {
        await this.whatsapp.sendTextMessage(config.restaurantId, parsed.from, `Confira: ${process.env.APP_BASE_URL}/r/${restaurant.slug}`);
      }
    } else if (parsed.text.startsWith('status ')) {
      const code = parsed.text.replace('status ', '').trim().toUpperCase();
      const order = await this.prisma.order.findFirst({ where: { restaurantId: config.restaurantId, code } });
      await this.whatsapp.sendTextMessage(config.restaurantId, parsed.from, order ? `Pedido ${code}: ${order.status}` : `Pedido ${code} não encontrado.`);
    } else if (parsed.text.includes('ajuda')) {
      await this.whatsapp.sendTextMessage(config.restaurantId, parsed.from, 'Comandos: cardapio | status ABC123 | ajuda');
    }

    this.logger.log(`Webhook processed for ${parsed.from}`);
    return { ok: true };
  }
}
