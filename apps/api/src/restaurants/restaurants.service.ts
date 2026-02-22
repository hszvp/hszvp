import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  list(query?: { category?: string; city?: string; openNow?: boolean }) {
    return this.prisma.restaurant.findMany({
      where: {
        isActive: true,
        ...(query?.city ? { address: { contains: query.city, mode: 'insensitive' } } : {})
      },
      orderBy: { name: 'asc' }
    });
  }

  detailBySlug(slug: string) {
    return this.prisma.restaurant.findUnique({
      where: { slug },
      include: {
        openingHours: true,
        categories: { include: { items: { where: { isActive: true } } } }
      }
    });
  }
}
