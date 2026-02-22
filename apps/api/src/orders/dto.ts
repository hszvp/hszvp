import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export enum OrderTypeDto {
  PICKUP = 'PICKUP',
  DELIVERY = 'DELIVERY'
}

export class CreateOrderItemOptionDto {
  @IsString()
  name!: string;

  @Min(0)
  priceCents!: number;
}

export class CreateOrderItemDto {
  @IsString()
  itemId!: string;

  @IsString()
  name!: string;

  @Min(0)
  priceCents!: number;

  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemOptionDto)
  options!: CreateOrderItemOptionDto[];
}

export class CreateOrderDto {
  @IsString()
  restaurantId!: string;

  @IsString()
  customerName!: string;

  @IsString()
  customerPhone!: string;

  @IsEnum(OrderTypeDto)
  type!: OrderTypeDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
