'use client';

import { AppProvider } from '@/context/AppContext';
import { SiteHeader } from '@/components/site-header';
import ProductPreview from '@/components/product-preview';
import { Toaster } from '@/components/ui/toaster';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { useEffect, useState } from 'react';

export default function LayoutClient({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <AppProvider>
      {isClient && <SiteHeader />}
      {children}
      <ProductPreview />
      <Toaster />
      <MobileBottomNav />
    </AppProvider>
  );
}
