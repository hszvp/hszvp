import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);
  private sentMap = new Map<string, number[]>();

  constructor(private readonly prisma: PrismaService) {}

  parseWebhook(payload: any) {
    const change = payload?.entry?.[0]?.changes?.[0]?.value;
    const msg = change?.messages?.[0];
    return {
      from: msg?.from,
      text: msg?.text?.body?.toLowerCase() ?? '',
      phoneNumberId: change?.metadata?.phone_number_id
    };
  }

  async sendTextMessage(restaurantId: string, to: string, text: string) {
    const now = Date.now();
    const windowMs = 60000;
    const maxMessages = 5;
    const key = `${restaurantId}:${to}`;
    const history = (this.sentMap.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxMessages) {
      this.logger.warn(`Cooldown exceeded ${key}`);
      return { throttled: true };
    }

    const config = await this.prisma.whatsAppConfig.findUnique({ where: { restaurantId } });
    const token = config?.accessToken ?? process.env.WHATSAPP_DEFAULT_ACCESS_TOKEN;
    const phoneNumberId = config?.phoneNumberId ?? 'TODO_PHONE_ID';
    const url = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;
    const response = await axios.post(
      url,
      { messaging_product: 'whatsapp', to, text: { body: text } },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    history.push(now);
    this.sentMap.set(key, history);
    return response.data;
  }

  async sendTemplateMessage(restaurantId: string, to: string, templateName: string, params: string[]) {
    // TODO: mapear templates reais aprovados no Meta Business.
    return this.sendTextMessage(restaurantId, to, `[template:${templateName}] ${params.join(' | ')}`);
  }
}
