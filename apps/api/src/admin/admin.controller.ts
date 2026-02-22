import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { OrdersService } from '../orders/orders.service';

@Controller('admin/:restaurantId')
export class AdminController {
  constructor(private readonly prisma: PrismaService, private readonly orders: OrdersService) {}

  @Get('orders')
  listOrders(@Param('restaurantId') restaurantId: string) {
    return this.prisma.order.findMany({ where: { restaurantId }, orderBy: { createdAt: 'desc' } });
  }

  @Patch('orders/:code/status')
  updateStatus(@Param('restaurantId') restaurantId: string, @Param('code') code: string, @Body('status') status: any) {
    return this.orders.updateStatus(restaurantId, code, status);
  }

  @Get('menu')
  menu(@Param('restaurantId') restaurantId: string) {
    return this.prisma.menuCategory.findMany({ where: { restaurantId }, include: { items: true } });
  }

  @Post('menu/categories')
  createCategory(@Param('restaurantId') restaurantId: string, @Body() body: { name: string; sortOrder: number }) {
    return this.prisma.menuCategory.create({ data: { restaurantId, name: body.name, sortOrder: body.sortOrder, isActive: true } });
  }

  @Post('settings/whatsapp')
  upsertWhatsApp(
    @Param('restaurantId') restaurantId: string,
    @Body() body: { phoneNumberId: string; accessToken: string; verifyToken: string; isEnabled: boolean }
  ) {
    return this.prisma.whatsAppConfig.upsert({
      where: { restaurantId },
      update: body,
      create: { restaurantId, ...body }
    });
  }
}
