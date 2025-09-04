
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { staffData, Staff } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import React from "react";
import { useToast } from "@/hooks/use-toast";


export default function SettingsPage() {
    const { toast } = useToast();
    const [staffList, setStaffList] = React.useState<Staff[]>(staffData);
    const [newStaff, setNewStaff] = React.useState({
        name: "",
        email: "",
        phone: "",
        role: "Staff" as "Admin" | "Staff",
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setNewStaff(prev => ({ ...prev, [id]: value }));
    }

    const handleInviteStaff = (e: React.FormEvent) => {
        e.preventDefault();
        if (newStaff.name && newStaff.email) {
            const newEntry: Staff = {
                id: `s${staffList.length + 1}`,
                ...newStaff,
                shifts: { Mon: 'Off', Tue: 'Off', Wed: 'Off', Thu: 'Off', Fri: 'Off', Sat: 'Off', Sun: 'Off' }
            };
            setStaffList(prev => [...prev, newEntry]);
            setNewStaff({ name: "", email: "", phone: "", role: "Staff" }); // Reset form
            toast({
                title: "Invitation Sent",
                description: `An invitation has been sent to ${newStaff.name}.`,
            });
        } else {
             toast({
                title: "Missing Information",
                description: "Please provide at least a name and email.",
                variant: "destructive",
            });
        }
    }


  return (
    <Tabs defaultValue="staff">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="machines">Machines</TabsTrigger>
        <TabsTrigger value="nozzles">Nozzles</TabsTrigger>
        <TabsTrigger value="tanks">Fuel Tanks</TabsTrigger>
        <TabsTrigger value="staff">Staff</TabsTrigger>
      </TabsList>
      <TabsContent value="machines">
        <Card>
          <CardHeader>
            <CardTitle>Machines</CardTitle>
            <CardDescription>
              Manage the fuel dispensing machines at your station.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="machine-name">Machine Name</Label>
              <Input
                id="machine-name"
                placeholder="e.g., Machine 1 (Front)"
              />
            </div>
            <Button>Add Machine</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="nozzles">
        <Card>
          <CardHeader>
            <CardTitle>Nozzles</CardTitle>
            <CardDescription>
              Manage the individual nozzles on your machines.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="nozzle-id">Nozzle ID</Label>
              <Input
                id="nozzle-id"
                placeholder="e.g., N1"
              />
            </div>
            <Button>Add Nozzle</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="tanks">
        <Card>
          <CardHeader>
            <CardTitle>Fuel Tanks</CardTitle>
            <CardDescription>
              Manage your underground fuel storage tanks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="tank-name">Tank Name / ID</Label>
              <Input
                id="tank-name"
                placeholder="e.g., Petrol Tank 1"
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="tank-capacity">Capacity (Litres)</Label>
              <Input
                id="tank-capacity"
                type="number"
                placeholder="e.g., 20000"
              />
            </div>
            <Button>Add Tank</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="staff">
        <Card>
          <CardHeader>
            <CardTitle>Staff Management</CardTitle>
            <CardDescription>
              Invite and manage staff members and their roles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleInviteStaff}>
                <div className="space-y-4 rounded-lg border p-4">
                    <h3 className="font-semibold">Invite New Staff</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Staff Name</Label>
                            <Input id="name" placeholder="e.g., John Doe" value={newStaff.name} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="e.g., john.d@example.com" value={newStaff.email} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" placeholder="e.g., 919876543210" value={newStaff.phone} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <select id="role" value={newStaff.role} onChange={handleInputChange} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                                <option value="Staff">Staff</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                    </div>
                    <Button type="submit">Send Invitation</Button>
                </div>
            </form>
            <div>
                 <h3 className="font-semibold mb-4 mt-6">Current Staff</h3>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {staffList.map((staff) => (
                            <TableRow key={staff.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={`https://picsum.photos/seed/${staff.id}/40`} data-ai-hint="person avatar" />
                                            <AvatarFallback>{staff.name.substring(0,2)}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{staff.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-muted-foreground">{staff.email}</TableCell>
                                <TableCell className="text-muted-foreground">{staff.phone}</TableCell>
                                <TableCell>
                                    <Badge variant={staff.role === 'Admin' ? 'destructive' : 'secondary'}>{staff.role}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Actions</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem>
                                                <Pencil className="mr-2 h-4 w-4" />
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive">
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                 </Table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
