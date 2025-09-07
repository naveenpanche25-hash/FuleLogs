

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Droplets, Fuel, LayoutDashboard, Truck, Users, Settings, ClipboardList, FileText, LogOut, UserSquare, IndianRupee, Shell, Banknote, CheckSquare, MessageCircleQuestion } from "lucide-react";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import React from "react";
import { useAuth } from "@/context/auth-context";
import { useSettings } from "@/context/settings-context";


const navItems = {
  Admin: [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/shifts", icon: ClipboardList, label: "Shift Entry" },
    { href: "/attendance", icon: CheckSquare, label: "Attendance" },
    { href: "/stock-update", icon: Droplets, label: "Stock Update" },
    { href: "/oils", icon: Shell, label: "Oils & Lubricants" },
    { href: "/purchases", icon: Truck, label: "Fuel Purchases" },
    { href: "/credit", icon: CreditCard, label: "Credit Ledger" },
    { href: "/staff", icon: Users, label: "Staff Shifts" },
    { href: "/payroll", icon: Banknote, label: "Payroll" },
    { href: "/customers", icon: UserSquare, label: "Customers" },
    { href: "/rates", icon: IndianRupee, label: "Rates" },
  ],
  Staff: [
    { href: "/shifts", icon: ClipboardList, label: "Shift Entry" },
    { href: "/attendance", icon: CheckSquare, label: "Attendance" },
  ],
};

const reportItems = [
    { href: "/reports/daily-sales", label: "Daily Sales Record" },
    { href: "/reports/shift-summary", label: "Shift Summary" },
    { href: "/reports/attendance", label: "Attendance Report" },
    { href: "/reports/payroll", label: "Payroll Report" },
    { href: "/reports/credit", label: "Credit Report" },
    { href: "/reports/expenses", label: "Expense Report" },
    { href: "/reports/oil-sales", label: "Oil Sales" },
    { href: "/reports/purchases", label: "Fuel Purchases" },
    { href: "/reports/oil-purchases", label: "Oil Purchases" },
]

export function AppNav() {
  const pathname = usePathname();
  const [isReportsOpen, setIsReportsOpen] = React.useState(pathname.startsWith('/reports'));
  const { user, logout } = useAuth();
  const { settings } = useSettings();

  const userNavItems = user ? navItems[user.role] : [];

  if (!user) return null;

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
            <Avatar className="size-10 rounded-lg">
              <AvatarImage src={settings.logo} alt={settings.pumpName} />
              <AvatarFallback className="rounded-lg">
                <Fuel className="size-6" />
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
                <h2 className="text-lg font-semibold tracking-tight text-sidebar-foreground">{settings.pumpName}</h2>
                <p className="text-xs text-muted-foreground">{settings.company}</p>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {userNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, side: "right" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          {user.role === 'Admin' && (
            <Collapsible open={isReportsOpen} onOpenChange={setIsReportsOpen}>
              <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                      <SidebarMenuButton className="w-full" isActive={pathname.startsWith('/reports')}>
                          <FileText />
                          <span>Reports</span>
                      </SidebarMenuButton>
                  </CollapsibleTrigger>
              </SidebarMenuItem>
              <CollapsibleContent asChild>
                  <SidebarMenuSub>
                      {reportItems.map((item) => (
                          <SidebarMenuSubItem key={item.href}>
                              <SidebarMenuSubButton asChild isActive={pathname === item.href}>
                                  <Link href={item.href}>
                                      <span>{item.label}</span>
                                  </Link>
                              </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                      ))}
                  </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>
          )}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/feedback')}>
                    <Link href="/feedback">
                        <MessageCircleQuestion/>
                        <span>Feedback & Support</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        {user.role === 'Admin' && (
            <>
                <Separator className="my-2" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname.startsWith('/settings')}>
                            <Link href="/settings">
                                <Settings/>
                                <span>Settings</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </>
        )}
        <Separator className="my-2" />
        <div className="flex items-center gap-3 rounded-md p-2 hover:bg-sidebar-accent">
            <Avatar className="size-9">
                <AvatarImage src={`https://picsum.photos/seed/${user.name}/100`} alt={user.name} data-ai-hint="person avatar"/>
                <AvatarFallback>{user.name.substring(0,2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" className="text-sidebar-foreground/70 hover:text-sidebar-foreground" onClick={logout}>
                <LogOut className="size-4"/>
            </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
