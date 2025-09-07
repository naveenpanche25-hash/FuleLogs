
"use client";

import type { Metadata } from 'next';
import { SidebarProvider, Sidebar, SidebarInset, SidebarRail } from '@/components/ui/sidebar';
import { AppNav } from '@/components/nav';
import { AppHeader } from '@/components/app-header';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Assistant } from '@/components/assistant';

// export const metadata: Metadata = {
//   title: 'FuelLog Dashboard',
//   description: 'Manage your petrol pump efficiently.',
// };

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    // You can replace this with a proper loading spinner component
    return (
        <div className="flex h-screen items-center justify-center">
            <p>Loading...</p>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-r border-sidebar-border no-print">
        <AppNav />
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <main className="min-h-[calc(100vh-4rem)] p-4 lg:p-6">{children}</main>
        <Assistant />
      </SidebarInset>
    </SidebarProvider>
  );
}
