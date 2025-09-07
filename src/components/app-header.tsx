
"use client";

import { usePathname } from "next/navigation";
import { Bell, PlusCircle, FileDown } from "lucide-react";
import Link from "next/link";
import { generateCreditReportPdf } from "@/lib/pdf-service";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";

const pageTitles: { [key: string]: string } = {
  "/dashboard": "Dashboard",
  "/shifts": "Shift Entry",
  "/attendance": "Attendance",
  "/stock-update": "Stock Update",
  "/purchases": "Purchases",
  "/credit": "Credit Ledger",
  "/staff": "Staff Shifts",
  "/payroll": "Payroll",
  "/customers": "Customers",
  "/settings": "Settings",
  "/rates": "Rates",
  "/oils": "Oils & Lubricants",
  "/reports/daily-sales": "Daily Sales Record",
  "/reports/shift-summary": "Shift Summary Report",
  "/reports/oil-sales": "Oil Sales Report",
  "/reports/expenses": "Expense Report",
  "/reports/attendance": "Attendance Report",
  "/reports/payroll": "Payroll Report",
  "/reports/credit": "Credit Report",
};

export function AppHeader() {
  const pathname = usePathname();
  const { toast } = useToast();
  const { settings } = useSettings();
  const title = pageTitles[pathname] || "FuelLog";

  const handleSavePdf = () => {
    toast({ title: "Generating PDF...", description: "Please wait a moment." });

    if (pathname === '/reports/credit') {
        const event = new CustomEvent('generate-credit-report-pdf');
        window.dispatchEvent(event);
    } else {
        toast({ title: "Feature not available", description: "PDF export for this report is not yet implemented.", variant: "destructive" });
    }
  };

  const isReportPage = pathname.startsWith('/reports/');

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-lg lg:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {isReportPage && (
            <Button size="sm" variant="outline" onClick={handleSavePdf}>
                <FileDown className="mr-2 size-4" />
                Save as PDF
            </Button>
        )}
        <Button size="sm" className="hidden sm:flex" asChild>
            <Link href="/shifts">
                <PlusCircle className="mr-2 size-4" />
                New Entry
            </Link>
        </Button>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-accent" />
                    <span className="sr-only">Notifications</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <div className="flex flex-col">
                        <p className="font-medium">New Sale: ₹5,125</p>
                        <p className="text-xs text-muted-foreground">John Doe - Petrol - 50L</p>
                    </div>
                </DropdownMenuItem>
                 <DropdownMenuItem>
                    <div className="flex flex-col">
                        <p className="font-medium">Stock Alert: Diesel Low</p>
                        <p className="text-xs text-muted-foreground">Diesel tank at 15% capacity.</p>
                    </div>
                </DropdownMenuItem>
                 <DropdownMenuItem>
                    <div className="flex flex-col">
                        <p className="font-medium">Credit Payment Received</p>
                        <p className="text-xs text-muted-foreground">₹3,000 from City Cabs.</p>
                    </div>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        <ThemeToggle />
      </div>
    </header>
  );
}
