import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CartProvider } from '../context/CartContext';
import { AuthProvider } from '../context/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: 'Khizr — Premium E-Commerce',
    template: '%s | Khizr',
  },
  description: 'Khizr Business Hub — Your premium one-stop e-commerce destination. Shop the latest fashion, electronics, footwear, and more.',
  keywords: ['ecommerce', 'shopping', 'fashion', 'electronics', 'khizr'],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/images/khizr.png',
  },
  openGraph: {
    title: 'Khizr — Premium E-Commerce',
    description: 'Your premium one-stop shopping destination.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
