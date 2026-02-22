import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { OrdersService } from '../orders/orders.service';
import { CreateOrderDto } from '../orders/dto';

@Controller('public')
export class PublicController {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    private readonly ordersService: OrdersService
  ) {}

  @Get('restaurants')
  list(@Query('city') city?: string) {
    return this.restaurantsService.list({ city });
  }

  @Get('restaurants/:slug')
  detail(@Param('slug') slug: string) {
    return this.restaurantsService.detailBySlug(slug);
  }

  @Post('orders')
  create(@Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(dto);
  }

  @Get('orders/:code')
  status(@Param('code') code: string) {
    return this.ordersService.findByCode(code);
  }
}
