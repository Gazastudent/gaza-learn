'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getProfile } from '../lib/offline';

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    router.replace(getProfile() ? '/home' : '/login');
  }, [router]);
  return (
    <div className="container">
      <div className="app-header">
        <h1>غزة تتعلم 🎓</h1>
        <p>جاري التحميل...</p>
      </div>
    </div>
  );
}
