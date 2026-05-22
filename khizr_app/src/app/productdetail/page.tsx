'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProductDetailPage() {
  const router = useRouter();

  useEffect(() => {
    // If someone navigates directly to /productdetail without a product selected,
    // redirect to home so they don't see a broken empty page
    router.replace('/home');
  }, [router]);

  return null;
}