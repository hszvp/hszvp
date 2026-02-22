import Link from 'next/link';

async function getRestaurant(slug: string) {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
  const res = await fetch(`${base}/public/restaurants/${slug}`, { cache: 'no-store' });
  return res.json();
}

export default async function RestaurantPage({ params }: { params: { slug: string } }) {
  const restaurant = await getRestaurant(params.slug);
  if (!restaurant) return <p>Restaurante não encontrado.</p>;
  return (
    <div>
      <h1>{restaurant.name}</h1>
      {restaurant.categories?.map((cat: any) => (
        <div key={cat.id} className="card">
          <h3>{cat.name}</h3>
          {cat.items?.map((item: any) => (
            <div key={item.id} style={{ marginBottom: 8 }}>
              {item.name} - R$ {(item.priceCents / 100).toFixed(2)}
            </div>
          ))}
        </div>
      ))}
      <Link href="/checkout">Ir para checkout</Link>
    </div>
  );
}
