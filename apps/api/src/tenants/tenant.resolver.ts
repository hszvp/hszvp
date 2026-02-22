import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class TenantResolver {
  constructor(private readonly prisma: PrismaService) {}

  async bySlug(slug: string) {
    return this.prisma.restaurant.findUnique({ where: { slug } });
  }

  resolveFromHeaders(headers: Record<string, string | string[] | undefined>) {
    const explicit = headers['x-restaurant-id'];
    return typeof explicit === 'string' ? explicit : undefined;
  }
}
