'use client';

import { useEffect, useState } from 'react';

export default function AdminOrders({ params }: { params: { slug: string } }) {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const id = params.slug === 'sabor-da-vila' ? 'rest_1' : 'rest_2';
    const load = async () => {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
      const res = await fetch(`${base}/admin/${id}/orders`);
      const data = await res.json();
      setOrders(data);
    };
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [params.slug]);

  return (
    <div>
      <h1>Pedidos</h1>
      {orders.map((o) => <div key={o.id} className="card">{o.code} - {o.status}</div>)}
    </div>
  );
}
