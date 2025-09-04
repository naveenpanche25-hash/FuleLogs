
"use client";

import { useAuth } from '@/context/auth-context';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === 'Admin') {
        redirect('/dashboard');
      } else {
        redirect('/shifts');
      }
    }
  }, [user]);

  return null;
}
