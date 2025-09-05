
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
import { Progress } from "@/components/ui/progress"
import { ShiftReport, Purchase, DailyStock, addDailyStock, calculateVolumeFromDip } from "@/lib/data"
import { DipChart } from "@/components/dip-chart"
import { format } from "date-fns";
import { useTanks } from "@/context/tanks-context";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StockData = {
    fuelType: 'Petrol' | 'Diesel';
    opening: number;
    sold: number;
    purchased: number;
    closing: number;
};

export default function StockPage() {
    const { tanks, loading } = useTanks();
    const [stockData, setStockData] = React.useState<StockData[]>([]);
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

    const calculateAllTimeStock = React.useCallback(() => {
        if (loading) return;

        const shiftReports: ShiftReport[] = JSON.parse(localStorage.getItem("fuellog_shiftReports") || "[]").map((r: any) => ({ ...r, date: new Date(r.date) }));
        const purchases: Purchase[] = JSON.parse(localStorage.getItem("fuellog_purchases") || "[]").map((p: any) => ({...p, loadingDate: new Date(p.loadingDate), unloadingDate: new Date(p.unloadingDate)}));
        const dailyStocks: DailyStock[] = JSON.parse(localStorage.getItem("fuellog_dailyStocks") || "[]").map((d: any) => ({ ...d, date: new Date(d.date)}));

        const processStock = (fuelType: 'Petrol' | 'Diesel'): StockData => {
            const tankList = tanks[fuelType.toLowerCase() as 'petrol' | 'diesel'];
            if (!tankList || tankList.length === 0) {
                 return { fuelType, opening: 0, sold: 0, purchased: 0, closing: 0 };
            }
            const initialStock = tankList.reduce((acc, tank) => acc + tank.initialStock, 0);

            const totalSold = shiftReports.reduce((acc, report) => {
                 const salesInShift = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((sum, nr) => sum + (nr.closingReading - nr.openingReading), 0);
                const testingInShift = report.testing?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                return acc + salesInShift + testingInShift;
            }, 0);

            const totalPurchased = purchases.reduce((acc, purchase) => {
                if (purchase.fuelType === fuelType) {
                    return acc + purchase.quantity;
                }
                return acc;
            }, 0);
            
            const closingStock = initialStock + totalPurchased - totalSold;
            
            const todayStr = format(new Date(), 'yyyy-MM-dd');
            const todayDailyStock = dailyStocks.find(ds => format(ds.date, 'yyyy-MM-dd') === todayStr);

            const openingStockToday = todayDailyStock?.[fuelType.toLowerCase() as 'petrol' | 'diesel'].stock || (closingStock - totalPurchased + totalSold);


            return {
                fuelType,
                opening: openingStockToday,
                sold: totalSold,
                purchased: totalPurchased,
                closing: closingStock,
            };
        };

        setStockData([processStock('Petrol'), processStock('Diesel')]);
    }, [tanks, loading]);

    React.useEffect(() => {
        calculateAllTimeStock();
    }, [calculateAllTimeStock]);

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
        calculateAllTimeStock(); // Recalculate stock to reflect the new entry
    }

    const petrolStock = stockData.find(s => s.fuelType === 'Petrol');
    const dieselStock = stockData.find(s => s.fuelType === 'Diesel');

    if (loading || !petrolStock || !dieselStock) {
      return <div>Loading stock data...</div>
    }

  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle>Update Daily Opening Stock</CardTitle>
          <CardDescription>
            Enter the opening dip readings for the selected date to calculate and save the opening stock.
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
                        <p className="text-sm text-muted-foreground">Opening Stock: {petrolOpeningStock.toFixed(2)} L</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="diesel-dip">Diesel Dip (mm)</Label>
                        <Input id="diesel-dip" type="number" placeholder="e.g., 1800" value={dieselDip} onChange={(e) => setDieselDip(e.target.value)} />
                         <p className="text-sm text-muted-foreground">Opening Stock: {dieselOpeningStock.toFixed(2)} L</p>
                    </div>
                </div>
                <Button type="submit">Update Opening Stock</Button>
            </form>
        </CardContent>
       </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tank Stock Levels</CardTitle>
          <CardDescription>
            An overview of your current fuel inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Fuel Type</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead className="text-right">Today's Opening</TableHead>
                <TableHead className="text-right">Total Sold (All Time)</TableHead>
                <TableHead className="text-right">Total Purchased (All Time)</TableHead>
                <TableHead className="text-right">Closing Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockData.map((stock) => {
                  const tankList = tanks[stock.fuelType.toLowerCase() as 'petrol' | 'diesel'];
                  const capacity = tankList.reduce((acc, tank) => acc + tank.capacity, 0);
                  if (capacity === 0) return null;
                  const percentage = (stock.closing / capacity) * 100;
                  return (
                      <TableRow key={stock.fuelType}>
                          <TableCell className="font-medium">{stock.fuelType}</TableCell>
                          <TableCell>
                              <div className="flex items-center gap-4">
                                  <Progress value={percentage} className="w-[60%]" />
                                  <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
                              </div>
                          </TableCell>
                          <TableCell className="text-right">{stock.opening.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right text-red-500">-{stock.sold.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right text-green-500">+{stock.purchased.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right font-bold">{stock.closing.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                      </TableRow>
                  )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {petrolTank && (
            <Card>
                <CardHeader>
                    <CardTitle>{petrolTank.name}</CardTitle>
                    <CardDescription>
                        Diameter: {petrolTank.diameter}mm, Length: {petrolTank.length}mm
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <DipChart
                        tank={petrolTank}
                        currentLitres={petrolStock.closing}
                        fuelColor="hsl(var(--chart-1))"
                    />
                </CardContent>
            </Card>
        )}
         {dieselTank && (
             <Card>
                <CardHeader>
                    <CardTitle>{dieselTank.name}</CardTitle>
                    <CardDescription>
                        Diameter: {dieselTank.diameter}mm, Length: {dieselTank.length}mm
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <DipChart
                        tank={dieselTank}
                        currentLitres={dieselStock.closing}
                        fuelColor="hsl(var(--chart-2))"
                    />
                </CardContent>
            </Card>
         )}
      </div>
    </div>
  )
}

    