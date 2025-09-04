import type { Metadata } from 'next';
import { SidebarProvider, Sidebar, SidebarInset, SidebarRail } from '@/components/ui/sidebar';
import { AppNav } from '@/components/nav';
import { AppHeader } from '@/components/app-header';

export const metadata: Metadata = {
  title: 'FuelLog Dashboard',
  description: 'Manage your petrol pump efficiently.',
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-r border-sidebar-border">
        <AppNav />
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <main className="min-h-[calc(100vh-4rem)] p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
