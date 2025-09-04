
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
import { useToast } from "@/hooks/use-toast";
import { staffData } from "@/lib/data";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const userToLogin = staffData.find(staff => staff.email === email);

    if (userToLogin) {
      login({ name: userToLogin.name, role: userToLogin.role, email: userToLogin.email, phone: userToLogin.phone });
      router.push('/');
    } else {
        toast({
            title: "Login Failed",
            description: "No user found with that email address.",
            variant: "destructive",
        })
    }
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
            Enter your email to sign in to your account.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
            <CardContent className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                        id="email" 
                        type="email" 
                        placeholder="admin@example.com" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <Button className="w-full" type="submit">Login</Button>
            </CardContent>
        </form>
        <CardFooter>
            <p className="text-center text-xs text-muted-foreground w-full">
                Use an email from the mock data (e.g., admin@example.com).
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
