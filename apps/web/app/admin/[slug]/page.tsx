import Link from 'next/link';

export default function AdminHome({ params }: { params: { slug: string } }) {
  return (
    <div className="card">
      <h1>Painel {params.slug}</h1>
      <ul>
        <li><Link href={`/admin/${params.slug}/orders`}>Pedidos</Link></li>
        <li><Link href={`/admin/${params.slug}/menu`}>Cardápio</Link></li>
        <li><Link href={`/admin/${params.slug}/settings/whatsapp`}>WhatsApp</Link></li>
      </ul>
    </div>
  );
}
