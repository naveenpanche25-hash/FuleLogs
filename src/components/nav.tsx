
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Droplets, Fuel, LayoutDashboard, Truck, Users, Settings, ClipboardList, FileText } from "lucide-react";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { LogOut } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import React from "react";


const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/sales", icon: Fuel, label: "Daily Sales" },
  { href: "/shifts", icon: ClipboardList, label: "Shift Entry" },
  { href: "/stock", icon: Droplets, label: "Tank Stock" },
  { href: "/purchases", icon: Truck, label: "Purchases" },
  { href: "/credit", icon: CreditCard, label: "Credit Ledger" },
  { href: "/staff", icon: Users, label: "Staff Shifts" },
];

const reportItems = [
    { href: "/reports/daily-sales", label: "Daily Sales" },
]

export function AppNav() {
  const pathname = usePathname();
  const [isReportsOpen, setIsReportsOpen] = React.useState(pathname.startsWith('/reports'));

  return (
    <>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Fuel className="size-6" />
            </div>
            <div className="flex flex-col">
                <h2 className="text-lg font-semibold tracking-tight text-sidebar-foreground">FuelLog</h2>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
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
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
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
        <Separator className="my-2" />
        <div className="flex items-center gap-3 rounded-md p-2 hover:bg-sidebar-accent">
            <Avatar className="size-9">
                <AvatarImage src="https://picsum.photos/100/100" alt="Admin" data-ai-hint="person avatar"/>
                <AvatarFallback>AD</AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">Admin User</p>
                <p className="truncate text-xs text-muted-foreground">admin@fuellog.com</p>
            </div>
            <Button variant="ghost" size="icon" className="text-sidebar-foreground/70 hover:text-sidebar-foreground">
                <LogOut className="size-4"/>
            </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
