
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DailyStock, addDailyStock, calculateVolumeFromDip } from "@/lib/data"
import { useTanks } from "@/context/tanks-context";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function StockUpdatePage() {
    const { tanks, loading } = useTanks();
    const { toast } = useToast();

    // State for the new daily stock update form
    const [dailyStockDate, setDailyStockDate] = React.useState<Date>(new Date());
    const [petrolDip, setPetrolDip] = React.useState<number | string>('');
    const [dieselDip, setDieselDip] = React.useState<number | string>('');

    const petrolTank = tanks.petrol[0]; // Assuming one tank for simplicity
    const dieselTank = tanks.diesel[0];

    const petrolDipNum = typeof petrolDip === 'string' ? parseFloat(petrolDip) : petrolDip;
    const dieselDipNum = typeof dieselDip === 'string' ? parseFloat(dieselDip) : dieselDip;

    const petrolOpeningStock = petrolDipNum && petrolTank ? calculateVolumeFromDip(petrolDipNum, petrolTank) : 0;
    const dieselOpeningStock = dieselDipNum && dieselTank ? calculateVolumeFromDip(dieselDipNum, dieselTank) : 0;

    
    const handleUpdateDailyStock = (e: React.FormEvent) => {
        e.preventDefault();
        if (!dailyStockDate || (petrolDip === '' && dieselDip === '')) {
            toast({
                title: "Missing Information",
                description: "Please provide a date and at least one dip reading.",
                variant: "destructive",
            });
            return;
        }

        const newDailyStock: DailyStock = {
            date: dailyStockDate,
            petrol: { dip: petrolDipNum || 0, stock: petrolOpeningStock },
            diesel: { dip: dieselDipNum || 0, stock: dieselOpeningStock },
        };
        addDailyStock(newDailyStock);
        toast({
            title: "Stock Updated",
            description: `Opening stock for ${format(dailyStockDate, 'PPP')} has been recorded.`,
        });
        // Reset form
        setPetrolDip('');
        setDieselDip('');
    }

    if (loading) {
      return <div>Loading tank configurations...</div>
    }

  return (
    <div className="space-y-6">
       <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Update Daily Opening Stock</CardTitle>
          <CardDescription>
            Enter the opening dip readings for the selected date to calculate and save the opening stock.
            This action will automatically update inventory levels across all relevant reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleUpdateDailyStock} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                         <Label>Date</Label>
                         <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal", !dailyStockDate && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dailyStockDate ? format(dailyStockDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={dailyStockDate} onSelect={(d) => setDailyStockDate(d!)} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="petrol-dip">Petrol Dip (mm)</Label>
                        <Input id="petrol-dip" type="number" placeholder="e.g., 1250" value={petrolDip} onChange={(e) => setPetrolDip(e.target.value)} />
                        <p className="text-sm text-muted-foreground">Calculated Stock: {petrolOpeningStock.toFixed(2)} L</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="diesel-dip">Diesel Dip (mm)</Label>
                        <Input id="diesel-dip" type="number" placeholder="e.g., 1800" value={dieselDip} onChange={(e) => setDieselDip(e.target.value)} />
                         <p className="text-sm text-muted-foreground">Calculated Stock: {dieselOpeningStock.toFixed(2)} L</p>
                    </div>
                </div>
                <Button type="submit">Update Opening Stock</Button>
            </form>
        </CardContent>
       </Card>
    </div>
  )
}
