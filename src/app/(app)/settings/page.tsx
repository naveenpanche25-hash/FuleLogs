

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
import { staffData, Staff, nozzleData as initialNozzleData, Tank } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Pencil, Trash2, Upload } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/settings-context";
import { useTanks } from "@/context/tanks-context";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


type Machine = { id: string; name: string };
type Nozzle = { id: string; machineId: string; fuelType: 'Petrol' | 'Diesel' };


export default function SettingsPage() {
    const { toast } = useToast();
    const { settings, setSettings } = useSettings();
    const { tanks, setTanks } = useTanks();

    // General Settings State
    const [pumpName, setPumpName] = React.useState(settings.pumpName);
    const [company, setCompany] = React.useState(settings.company);
    const [logo, setLogo] = React.useState(settings.logo);
    
    // Staff State
    const [staffList, setStaffList] = React.useState<Staff[]>(staffData);
    const [newStaff, setNewStaff] = React.useState({
        name: "",
        email: "",
        phone: "",
        role: "Staff" as "Admin" | "Staff",
    });

    // Machine State
    const [machines, setMachines] = React.useState<Machine[]>(() => [
        { id: 'M1', name: 'Machine 1 (Front)'},
        { id: 'M2', name: 'Machine 2 (Back)'},
    ]);
    const [newMachineName, setNewMachineName] = React.useState('');

    // Nozzle State
    const [nozzles, setNozzles] = React.useState<Nozzle[]>(initialNozzleData.map(n => ({ ...n, machine: n.machine })));
    const [newNozzle, setNewNozzle] = React.useState({id: '', machineId: '', fuelType: 'Petrol' as 'Petrol' | 'Diesel'});

    // Tank State
    const [newTank, setNewTank] = React.useState<Omit<Tank, 'id' | 'fuelType'>>({name: '', capacity: 0, diameter: 0, length: 0, initialStock: 0});
    const [editingTank, setEditingTank] = React.useState<Tank | null>(null);
    const [isTankDialogOpen, setIsTankDialogOpen] = React.useState(false);

    const handleGeneralSettingsSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSettings({ pumpName, company, logo });
        toast({
            title: "Settings Saved",
            description: "Your general settings have been updated.",
        });
    };

    const handleStaffInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

    const handleAddMachine = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMachineName) {
            const newEntry: Machine = {
                id: `M${machines.length + 1}`,
                name: newMachineName
            };
            setMachines(prev => [...prev, newEntry]);
            setNewMachineName('');
            toast({ title: "Machine Added", description: `${newMachineName} has been added.` });
        }
    }

    const handleAddNozzle = (e: React.FormEvent) => {
        e.preventDefault();
        if(newNozzle.id && newNozzle.machineId) {
            setNozzles(prev => [...prev, newNozzle]);
            setNewNozzle({id: '', machineId: '', fuelType: 'Petrol'});
            toast({ title: "Nozzle Added", description: `Nozzle ${newNozzle.id} has been added.` });
        }
    }
    
    const openEditTankDialog = (tank: Tank) => {
        setEditingTank(tank);
        setIsTankDialogOpen(true);
    }
    
    const handleTankFormSubmit = () => {
        if (!editingTank) return;
        if(editingTank.name && editingTank.capacity > 0 && editingTank.diameter > 0 && editingTank.length > 0) {
            const newTanks = { ...tanks };
            const fuelTypeKey = editingTank.fuelType.toLowerCase() as 'petrol' | 'diesel';

            const tankIndex = newTanks[fuelTypeKey].findIndex(t => t.id === editingTank.id);

            if (tankIndex !== -1) {
                newTanks[fuelTypeKey][tankIndex] = editingTank;
                setTanks(newTanks);
                toast({ title: "Tank Updated", description: `Tank ${editingTank.name} has been updated.` });
            }
            setIsTankDialogOpen(false);
            setEditingTank(null);
        } else {
             toast({
                title: "Missing Information",
                description: "Please fill out all tank details.",
                variant: "destructive",
            });
        }
    }

    const handleAddTank = (e: React.FormEvent) => {
        e.preventDefault();
        if(newTank.name && newTank.capacity > 0 && newTank.diameter > 0 && newTank.length > 0) {
            const newEntry: Tank = {
                id: `T${tanks.petrol.length + tanks.diesel.length + 1}`,
                fuelType: newTank.name.toLowerCase().includes('petrol') ? 'Petrol' : 'Diesel',
                ...newTank
            };
            
            const newTanks = { ...tanks };
            if (newEntry.fuelType === 'Petrol') {
                newTanks.petrol.push(newEntry);
            } else {
                newTanks.diesel.push(newEntry);
            }
            
            setTanks(newTanks);
            setNewTank({name: '', capacity: 0, diameter: 0, length: 0, initialStock: 0});
            toast({ title: "Tank Added", description: `Tank ${newTank.name} has been added.` });
        } else {
            toast({
                title: "Missing Information",
                description: "Please fill out all tank details.",
                variant: "destructive",
            });
        }
    }

    const handleDeleteTank = (tankToDelete: Tank) => {
        const newTanks = { ...tanks };
        const fuelTypeKey = tankToDelete.fuelType.toLowerCase() as 'petrol' | 'diesel';
        newTanks[fuelTypeKey] = newTanks[fuelTypeKey].filter(t => t.id !== tankToDelete.id);
        setTanks(newTanks);
        toast({
            title: "Tank Deleted",
            description: `Tank ${tankToDelete.name} has been deleted.`,
        });
    };


  return (
    <Tabs defaultValue="general">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="machines">Machines</TabsTrigger>
        <TabsTrigger value="nozzles">Nozzles</TabsTrigger>
        <TabsTrigger value="tanks">Fuel Tanks</TabsTrigger>
        <TabsTrigger value="staff">Staff</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
          <Card>
            <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>
                Customize the name, logo, and company for your petrol pump.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleGeneralSettingsSave} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="pump-name">Petrol Pump Name</Label>
                        <Input id="pump-name" value={pumpName} onChange={(e) => setPumpName(e.target.value)} placeholder="e.g., Acme Fuel Services" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g., Indian Oil" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="logo-upload">Logo</Label>
                         <div className="flex items-center gap-6">
                            <Avatar className="h-20 w-20 rounded-lg">
                                <AvatarImage src={logo} />
                                <AvatarFallback className="rounded-lg">
                                    <Upload />
                                </AvatarFallback>
                            </Avatar>
                            <Button type="button" variant="outline" onClick={() => toast({title: "Feature not available", description: "Logo upload is not available in this prototype."})}>
                                <Upload className="mr-2 h-4 w-4" />
                                Upload Logo
                            </Button>
                         </div>
                    </div>
                    <Button type="submit">Save Changes</Button>
                </form>
            </CardContent>
          </Card>
      </TabsContent>
      <TabsContent value="machines">
        <Card>
          <CardHeader>
            <CardTitle>Machines</CardTitle>
            <CardDescription>
              Manage the fuel dispensing machines at your station.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAddMachine} className="flex items-end gap-4 rounded-lg border p-4">
                <div className="flex-1 space-y-2">
                <Label htmlFor="machine-name">Machine Name</Label>
                <Input
                    id="machine-name"
                    placeholder="e.g., Machine 1 (Front)"
                    value={newMachineName}
                    onChange={(e) => setNewMachineName(e.target.value)}
                />
                </div>
                <Button type="submit">Add Machine</Button>
            </form>
            <div>
                 <h3 className="font-semibold mb-4 mt-6">Current Machines</h3>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Machine ID</TableHead>
                            <TableHead>Machine Name</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {machines.map((machine) => (
                           <TableRow key={machine.id}>
                               <TableCell className="font-mono">{machine.id}</TableCell>
                               <TableCell className="font-medium">{machine.name}</TableCell>
                           </TableRow>
                        ))}
                    </TableBody>
                 </Table>
            </div>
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
          <CardContent className="space-y-6">
             <form onSubmit={handleAddNozzle} className="flex flex-col gap-4 rounded-lg border p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="nozzle-id">Nozzle ID</Label>
                        <Input id="nozzle-id" placeholder="e.g., N5" value={newNozzle.id} onChange={(e) => setNewNozzle(p => ({...p, id: e.target.value}))}/>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="machine-id">Machine</Label>
                        <select id="machine-id" value={newNozzle.machineId} onChange={(e) => setNewNozzle(p => ({...p, machineId: e.target.value}))} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="" disabled>Select Machine</option>
                            {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="nozzle-fuel">Fuel Type</Label>
                        <select id="nozzle-fuel" value={newNozzle.fuelType} onChange={(e) => setNewNozzle(p => ({...p, fuelType: e.target.value as 'Petrol' | 'Diesel'}))} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="Petrol">Petrol</option>
                            <option value="Diesel">Diesel</option>
                        </select>
                    </div>
                </div>
                <Button type="submit" className="self-start">Add Nozzle</Button>
            </form>
             <div>
                 <h3 className="font-semibold mb-4 mt-6">Current Nozzles</h3>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nozzle ID</TableHead>
                            <TableHead>Machine</TableHead>
                            <TableHead>Fuel Type</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {nozzles.map((nozzle) => (
                           <TableRow key={nozzle.id}>
                               <TableCell className="font-mono">{nozzle.id}</TableCell>
                               <TableCell>{machines.find(m => m.id === nozzle.machineId)?.name}</TableCell>
                               <TableCell>
                                    <Badge variant={nozzle.fuelType === 'Petrol' ? 'default' : 'secondary'}>{nozzle.fuelType}</Badge>
                                </TableCell>
                           </TableRow>
                        ))}
                    </TableBody>
                 </Table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="tanks">
        <Card>
          <CardHeader>
            <CardTitle>Fuel Tanks</CardTitle>
            <CardDescription>
              Manage your underground fuel storage tanks. Specify dimensions in millimeters (mm) and capacities in Litres (L).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAddTank} className="flex flex-col gap-4 rounded-lg border p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="lg:col-span-2 space-y-2">
                        <Label htmlFor="tank-name">Tank Name / ID</Label>
                        <Input id="tank-name" placeholder="e.g., Petrol Tank 1" value={newTank.name} onChange={e => setNewTank(p => ({...p, name: e.target.value}))}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tank-diameter">Diameter (mm)</Label>
                        <Input id="tank-diameter" type="number" placeholder="e.g., 2000" value={newTank.diameter || ''} onChange={e => setNewTank(p => ({...p, diameter: e.target.value === '' ? 0 : parseInt(e.target.value, 10)}))} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tank-length">Length (mm)</Label>
                        <Input id="tank-length" type="number" placeholder="e.g., 5409" value={newTank.length || ''} onChange={e => setNewTank(p => ({...p, length: e.target.value === '' ? 0 : parseInt(e.target.value, 10)}))} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="tank-capacity">Capacity (L)</Label>
                        <Input id="tank-capacity" type="number" placeholder="e.g., 20000" value={newTank.capacity || ''} onChange={e => setNewTank(p => ({...p, capacity: e.target.value === '' ? 0 : parseInt(e.target.value, 10)}))} />
                    </div>
                </div>
                <Button type="submit" className="self-start">Add Tank</Button>
            </form>
             <div>
                 <h3 className="font-semibold mb-4 mt-6">Current Tanks</h3>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tank ID</TableHead>
                            <TableHead>Fuel Type</TableHead>
                            <TableHead>Tank Name</TableHead>
                            <TableHead className="text-right">Diameter (mm)</TableHead>
                            <TableHead className="text-right">Length (mm)</TableHead>
                            <TableHead className="text-right">Capacity (L)</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...tanks.petrol, ...tanks.diesel].sort((a,b) => a.id.localeCompare(b.id)).map((tank) => (
                           <TableRow key={tank.id}>
                               <TableCell className="font-mono">{tank.id}</TableCell>
                               <TableCell>
                                    <Badge variant={tank.fuelType === 'Petrol' ? 'default' : 'secondary'}>{tank.fuelType}</Badge>
                                </TableCell>
                               <TableCell className="font-medium">{tank.name}</TableCell>
                               <TableCell className="text-right">{tank.diameter.toLocaleString('en-IN')}</TableCell>
                               <TableCell className="text-right">{tank.length.toLocaleString('en-IN')}</TableCell>
                               <TableCell className="text-right font-semibold">{tank.capacity.toLocaleString('en-IN')}</TableCell>
                               <TableCell className="text-right">
                                   <DropdownMenu>
                                       <DropdownMenuTrigger asChild>
                                           <Button variant="ghost" size="icon">
                                               <MoreHorizontal className="h-4 w-4" />
                                               <span className="sr-only">Actions</span>
                                           </Button>
                                       </DropdownMenuTrigger>
                                       <DropdownMenuContent align="end">
                                           <DropdownMenuItem onClick={() => openEditTankDialog(tank)}>
                                               <Pencil className="mr-2 h-4 w-4" />
                                               Edit
                                           </DropdownMenuItem>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <div className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </div>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action cannot be undone. This will permanently delete the tank
                                                        and may affect historical stock calculations.
                                                    </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDeleteTank(tank)}>Continue</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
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
                            <Input id="name" placeholder="e.g., John Doe" value={newStaff.name} onChange={handleStaffInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="e.g., john.d@example.com" value={newStaff.email} onChange={handleStaffInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" placeholder="e.g., 919876543210" value={newStaff.phone} onChange={handleStaffInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <select id="role" value={newStaff.role} onChange={handleStaffInputChange} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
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
      {/* Tank Edit Dialog */}
      <Dialog open={isTankDialogOpen} onOpenChange={setIsTankDialogOpen}>
            <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Tank: {editingTank?.name}</DialogTitle>
                <DialogDescription>
                Update the details for this fuel tank.
                </DialogDescription>
            </DialogHeader>
            {editingTank && (
                 <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="edit-tank-name">Tank Name / ID</Label>
                        <Input id="edit-tank-name" value={editingTank.name} onChange={e => setEditingTank(p => p ? {...p, name: e.target.value} : null)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-tank-diameter">Diameter (mm)</Label>
                        <Input id="edit-tank-diameter" type="number" value={editingTank.diameter} onChange={e => setEditingTank(p => p ? {...p, diameter: parseInt(e.target.value, 10)} : null)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-tank-length">Length (mm)</Label>
                        <Input id="edit-tank-length" type="number" value={editingTank.length} onChange={e => setEditingTank(p => p ? {...p, length: parseInt(e.target.value, 10)} : null)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-tank-capacity">Capacity (L)</Label>
                        <Input id="edit-tank-capacity" type="number" value={editingTank.capacity} onChange={e => setEditingTank(p => p ? {...p, capacity: parseInt(e.target.value, 10)} : null)} />
                    </div>
                 </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsTankDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleTankFormSubmit}>Save Changes</Button>
            </DialogFooter>
            </DialogContent>
      </Dialog>
    </Tabs>
  );
}
