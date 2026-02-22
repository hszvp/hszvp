import './globals.css';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <main>
          <nav style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <Link href="/">Restaurantes</Link>
            <Link href="/cart">Carrinho</Link>
            <Link href="/orders">Pedidos</Link>
            <Link href="/admin/login">Admin</Link>
          </nav>
          {children}
        </main>
      </body>
    </html>
  );
}
