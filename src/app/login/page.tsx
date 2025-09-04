
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth-context";
import { Fuel } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = (role: 'Admin' | 'Staff') => {
    login({ name: role, role });
    router.push('/');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="absolute top-8 flex items-center gap-3">
             <div className="flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Fuel className="size-8" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">FuelLog</h1>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Select a role to enter the application.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            <Button className="w-full" onClick={() => handleLogin('Admin')}>Login as Admin</Button>
            <Button className="w-full" variant="secondary" onClick={() => handleLogin('Staff')}>Login as Staff</Button>
        </CardContent>
        <CardFooter>
            <p className="text-center text-xs text-muted-foreground w-full">
                This is a simulated login. No credentials required.
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
