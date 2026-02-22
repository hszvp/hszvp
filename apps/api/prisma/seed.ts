import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.restaurant.createMany({
    data: [
      {
        id: 'rest_1',
        name: 'Sabor da Vila',
        slug: 'sabor-da-vila',
        phone: '11999999999',
        whatsappNumber: '5511999999999',
        address: 'Rua A, 100 - Centro',
        deliveryFee: 800,
        avgPrepMinutes: 35,
        isActive: true
      },
      {
        id: 'rest_2',
        name: 'Pizza Prime',
        slug: 'pizza-prime',
        phone: '11888888888',
        whatsappNumber: '5511888888888',
        address: 'Av B, 500 - Jardins',
        deliveryFee: 1200,
        avgPrepMinutes: 45,
        isActive: true
      }
    ],
    skipDuplicates: true
  });

  await prisma.menuCategory.createMany({
    data: [
      { id: 'cat_1', restaurantId: 'rest_1', name: 'Pratos', sortOrder: 1, isActive: true },
      { id: 'cat_2', restaurantId: 'rest_2', name: 'Pizzas', sortOrder: 1, isActive: true }
    ],
    skipDuplicates: true
  });

  await prisma.menuItem.createMany({
    data: [
      {
        id: 'item_1',
        restaurantId: 'rest_1',
        categoryId: 'cat_1',
        name: 'Parmegiana',
        description: 'Filé com queijo e molho',
        priceCents: 3990,
        isActive: true
      },
      {
        id: 'item_2',
        restaurantId: 'rest_2',
        categoryId: 'cat_2',
        name: 'Margherita',
        description: 'Molho, mussarela e manjericão',
        priceCents: 4990,
        isActive: true
      }
    ],
    skipDuplicates: true
  });
}

main().finally(() => prisma.$disconnect());
