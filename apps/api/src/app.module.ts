import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { PublicController } from './public/public.controller';
import { PrismaService } from './common/prisma.service';
import { RestaurantsService } from './restaurants/restaurants.service';
import { OrdersService } from './orders/orders.service';
import { TenantResolver } from './tenants/tenant.resolver';
import { WebhooksController } from './webhooks/webhooks.controller';
import { WhatsAppService } from './whatsapp/whatsapp.service';
import { WhatsAppProcessor } from './queue/whatsapp.processor';
import { AdminController } from './admin/admin.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: {
        url: process.env.REDIS_URL
      }
    }),
    BullModule.registerQueue({ name: 'whatsapp' })
  ],
  controllers: [PublicController, WebhooksController, AdminController],
  providers: [PrismaService, RestaurantsService, OrdersService, TenantResolver, WhatsAppService, WhatsAppProcessor]
})
export class AppModule {}
