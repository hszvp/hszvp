'use client';

import { useState } from 'react';

export default function CheckoutPage() {
  const [code, setCode] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      restaurantId: form.get('restaurantId'),
      customerName: form.get('customerName'),
      customerPhone: form.get('customerPhone'),
      type: form.get('type'),
      items: [{ itemId: 'item_1', name: 'Item MVP', priceCents: 2500, quantity: 1, options: [] }]
    };

    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';
    const res = await fetch(`${base}/public/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    setCode(data.code);
  };

  return (
    <div className="card">
      <h1>Checkout</h1>
      <form onSubmit={submit}>
        <input name="restaurantId" placeholder="restaurantId" defaultValue="rest_1" />
        <input name="customerName" placeholder="Seu nome" />
        <input name="customerPhone" placeholder="Telefone" />
        <select name="type">
          <option value="PICKUP">Retirada</option>
          <option value="DELIVERY">Entrega</option>
        </select>
        <button className="btn" type="submit">Criar pedido</button>
      </form>
      {code && (
        <p>
          Pedido confirmado: <strong>{code}</strong> —
          <a href={`https://wa.me/5511999999999?text=Olá%2C%20pedido%20${code}`}> Falar no WhatsApp</a>
        </p>
      )}
    </div>
  );
}
