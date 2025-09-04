"use client";

import { usePathname } from "next/navigation";
import { Bell, PlusCircle } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NewEntryForm } from "./new-entry-form";

const pageTitles: { [key: string]: string } = {
  "/dashboard": "Dashboard",
  "/sales": "Daily Sales",
  "/stock": "Tank Stock",
  "/purchases": "Purchases",
  "/credit": "Credit Ledger",
  "/staff": "Staff Shifts",
  "/settings": "Settings",
};

export function AppHeader() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || "FuelLog";

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-lg lg:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" className="hidden sm:flex">
                <PlusCircle className="mr-2 size-4" />
                New Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>New Sales Entry</DialogTitle>
              <DialogDescription>
                Log a new fuel sale. Fill in the details below.
              </DialogDescription>
            </DialogHeader>
            <NewEntryForm />
          </DialogContent>
        </Dialog>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-accent" />
          <span className="sr-only">Notifications</span>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
