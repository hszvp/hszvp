import Link from 'next/link';

async function getRestaurants() {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
  const res = await fetch(`${base}/public/restaurants`, { cache: 'no-store' });
  return res.json();
}

export default async function Home() {
  const restaurants = await getRestaurants();
  return (
    <div>
      <h1>Infoluck Hub</h1>
      {restaurants.map((r: any) => (
        <div key={r.id} className="card">
          <h3>{r.name}</h3>
          <p>{r.address}</p>
          <Link href={`/r/${r.slug}`}>Ver cardápio</Link>
        </div>
      ))}
    </div>
  );
}
