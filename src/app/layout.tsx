import { Inter } from 'next/font/google';
import './globals.css';
import LayoutClient from './layout-client';
import type { Metadata, Viewport } from 'next';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Aliaxpress - Your Global Marketplace',
  description: 'Discover and shop for unique items from around the world. Aliaxpress is your one-stop shop for fashion, electronics, home goods, and more.',
  keywords: 'online shopping, e-commerce, marketplace, global marketplace, electronics, fashion, home goods',
  authors: [{ name: 'Aliaxpress Team' }],
  creator: 'Aliaxpress',
  publisher: 'Aliaxpress',
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      {
        rel: 'mask-icon',
        url: '/favicon.svg',
        color: '#FF6B35',
      },
    ],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Aliaxpress',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://aliaxpress.online',
    siteName: 'Aliaxpress',
    title: 'Aliaxpress - Your Global Marketplace',
    description: 'Discover and shop for unique items from around the world',
    images: [
      {
        url: '/images/carousel-1.jpg',
        width: 1200,
        height: 630,
        alt: 'Aliaxpress Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aliaxpress - Your Global Marketplace',
    description: 'Discover and shop for unique items from around the world',
    images: ['/images/carousel-1.jpg'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LayoutClient>{children}</LayoutClient>
      </body>
    </html>
  );
}
