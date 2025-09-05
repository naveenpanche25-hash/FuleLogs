
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { initialPurchaseData, Purchase, addPurchase } from "@/lib/data"
import { format } from "date-fns"
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

const initialNewPurchaseState = {
    invoice: "",
    tankerNumber: "",
    transporter: "",
    supplier: "",
    fuelType: "Diesel" as 'Petrol' | 'Diesel',
    loadingDate: new Date(),
    unloadingDate: new Date(),
    quantity: 0,
    amount: 0,
};

export default function PurchasesPage() {
  const { toast } = useToast();
  const [purchases, setPurchases] = React.useState<Purchase[]>([]);
  const [newPurchase, setNewPurchase] = React.useState(initialNewPurchaseState);

  React.useEffect(() => {
    // In a real app, this would be an API call.
    // For now, we use localStorage as a mock database.
    const savedData = localStorage.getItem("fuellog_purchases");
    if (savedData) {
        // Need to parse dates correctly
        const parsed = JSON.parse(savedData).map((p: any) => ({
            ...p,
            loadingDate: new Date(p.loadingDate),
            unloadingDate: new Date(p.unloadingDate)
        }));
        setPurchases(parsed);
    } else {
        setPurchases(initialPurchaseData);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const isNumber = ['quantity', 'amount'].includes(id);
    setNewPurchase(prev => ({ ...prev, [id]: isNumber ? parseFloat(value) || 0 : value }));
  }

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if(newPurchase.invoice && newPurchase.quantity > 0 && newPurchase.amount > 0) {
        const newEntry: Purchase = {
            id: `p${purchases.length + 1}`,
            ...newPurchase
        };
        addPurchase(newEntry); // Save to our mock DB
        setPurchases(prev => [newEntry, ...prev]);
        setNewPurchase(initialNewPurchaseState);
        toast({
            title: "Purchase Added",
            description: `Invoice ${newPurchase.invoice} has been added to the purchase log.`
        });
    } else {
        toast({
            title: "Missing Information",
            description: "Please fill out all required fields.",
            variant: "destructive",
        })
    }
  }


  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>Add New Fuel Purchase</CardTitle>
                <CardDescription>Enter the details for a new fuel delivery.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleAddPurchase} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="invoice">Invoice #</Label>
                        <Input id="invoice" value={newPurchase.invoice} onChange={handleInputChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="tankerNumber">Tanker #</Label>
                        <Input id="tankerNumber" value={newPurchase.tankerNumber} onChange={handleInputChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="transporter">Transporter</Label>
                        <Input id="transporter" value={newPurchase.transporter} onChange={handleInputChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="supplier">Supplier</Label>
                        <Input id="supplier" value={newPurchase.supplier} onChange={handleInputChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="fuelType">Fuel Type</Label>
                        <Select value={newPurchase.fuelType} onValueChange={(val: 'Petrol' | 'Diesel') => setNewPurchase(p => ({...p, fuelType: val}))}>
                            <SelectTrigger id="fuelType"><SelectValue placeholder="Select fuel" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Petrol">Petrol</SelectItem>
                                <SelectItem value="Diesel">Diesel</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label>Loading Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal", !newPurchase.loadingDate && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {newPurchase.loadingDate ? format(newPurchase.loadingDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={newPurchase.loadingDate} onSelect={(d) => setNewPurchase(p => ({...p, loadingDate: d!}))} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                     <div className="space-y-2">
                        <Label>Unloading Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal", !newPurchase.unloadingDate && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {newPurchase.unloadingDate ? format(newPurchase.unloadingDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={newPurchase.unloadingDate} onSelect={(d) => setNewPurchase(p => ({...p, unloadingDate: d!}))} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity (L)</Label>
                        <Input id="quantity" type="number" value={newPurchase.quantity || ''} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" type="number" value={newPurchase.amount || ''} onChange={handleInputChange} />
                    </div>
                     <div className="lg:col-span-4 flex justify-end">
                        <Button type="submit">Add Purchase</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Fuel Purchase Log</CardTitle>
                <CardDescription>Log of all fuel deliveries received.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Tanker #</TableHead>
                    <TableHead>Transporter</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Fuel Type</TableHead>
                    <TableHead>Loading Date</TableHead>
                    <TableHead>Unloading Date</TableHead>
                    <TableHead className="text-right">Quantity (L)</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {purchases.map((purchase) => (
                    <TableRow key={purchase.id}>
                        <TableCell className="font-medium">{purchase.invoice}</TableCell>
                        <TableCell>{purchase.tankerNumber}</TableCell>
                        <TableCell>{purchase.transporter}</TableCell>
                        <TableCell>{purchase.supplier}</TableCell>
                        <TableCell>{purchase.fuelType}</TableCell>
                        <TableCell>{format(purchase.loadingDate, "dd/MM/yyyy")}</TableCell>
                        <TableCell>{format(purchase.unloadingDate, "dd/MM/yyyy")}</TableCell>
                        <TableCell className="text-right">{purchase.quantity.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right font-medium">₹{purchase.amount.toLocaleString('en-IN')}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  )
}
