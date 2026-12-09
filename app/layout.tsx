import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import CartBadge from '@/components/CartBadge';

export const metadata: Metadata = {
  title: 'ليدي كوزماتيك | متجر مستحضرات التجميل',
  description: 'متجر إلكتروني لمستحضرات التجميل في سوريا: دفع عند الاستلام أو عبر شام كاش.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://beauty-store-r94p.onrender.com'),
  openGraph: {
    type: 'website',
    siteName: 'ليدي كوزماتيك',
    title: 'ليدي كوزماتيك | متجر مستحضرات التجميل',
    description: 'متجر إلكتروني لمستحضرات التجميل في سوريا: دفع عند الاستلام أو عبر شام كاش.',
    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://beauty-store-r94p.onrender.com/',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'واجهة متجر ليدي كوزماتيك' }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="border-b border-rose-100 bg-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-xl font-bold text-rose-600">ليدي كوزماتيك</Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/">المنتجات</Link>
              <Link href="/cart">السلة <CartBadge /></Link>
              <Link href="/admin" className="text-gray-500">الإدارة</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-8 text-center text-xs text-gray-500">
          الدفع عند الاستلام أو عبر شام كاش (تحويل يدوي مع رقم العملية، يؤكده فريق المتجر).
        </footer>
      </body>
    </html>
  );
}
