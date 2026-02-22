'use client';

import { useState } from 'react';

export default function OrdersPage() {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<any>(null);

  const lookup = async () => {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
    const res = await fetch(`${base}/public/orders/${code}`);
    const data = await res.json();
    setOrder(data);
  };

  return (
    <div className="card">
      <h1>Rastrear pedido</h1>
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código ex: ABC123" />
      <button className="btn" onClick={lookup}>Buscar</button>
      {order && <p>Status atual: {order.status}</p>}
    </div>
  );
}
