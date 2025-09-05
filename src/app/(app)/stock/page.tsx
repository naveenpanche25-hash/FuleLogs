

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
import { TANK_DETAILS, ShiftReport, Purchase } from "@/lib/data"
import { DipChart } from "@/components/dip-chart"
import { format } from "date-fns";

type StockData = {
    fuelType: 'Petrol' | 'Diesel';
    opening: number;
    sold: number;
    purchased: number;
    closing: number;
};

export default function StockPage() {
    const [stockData, setStockData] = React.useState<StockData[]>([]);

    React.useEffect(() => {
        const shiftReports: ShiftReport[] = JSON.parse(localStorage.getItem("fuellog_shiftReports") || "[]").map((r: any) => ({ ...r, date: new Date(r.date) }));
        const purchases: Purchase[] = JSON.parse(localStorage.getItem("fuellog_purchases") || "[]").map((p: any) => ({...p, loadingDate: new Date(p.loadingDate), unloadingDate: new Date(p.unloadingDate)}));

        const processStock = (fuelType: 'Petrol' | 'Diesel'): StockData => {
            const tank = TANK_DETAILS[fuelType.toLowerCase() as 'petrol' | 'diesel'];
            let currentStock = tank.initialStock;

            const todayStr = format(new Date(), 'yyyy-MM-dd');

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
            
            const closingStock = tank.initialStock + totalPurchased - totalSold;

            // For opening stock, we consider today's sales and purchases
             const todayPurchased = purchases.filter(p => format(p.unloadingDate, 'yyyy-MM-dd') === todayStr && p.fuelType === fuelType).reduce((sum, p) => sum + p.quantity, 0);
             const todaySold = shiftReports.filter(r => format(r.date, 'yyyy-MM-dd') === todayStr).reduce((acc, report) => {
                 const salesInShift = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((sum, nr) => sum + (nr.closingReading - nr.openingReading), 0);
                const testingInShift = report.testing?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                return acc + salesInShift + testingInShift;
            }, 0);


            const openingStockToday = closingStock - todayPurchased + todaySold;

            return {
                fuelType,
                opening: openingStockToday,
                sold: totalSold,
                purchased: totalPurchased,
                closing: closingStock,
            };
        };

        setStockData([processStock('Petrol'), processStock('Diesel')]);
    }, []);

  const petrolStock = stockData.find(s => s.fuelType === 'Petrol');
  const dieselStock = stockData.find(s => s.fuelType === 'Diesel');

  const petrolTank = TANK_DETAILS.petrol;
  const dieselTank = TANK_DETAILS.diesel;

  if (!petrolStock || !dieselStock) {
      return <div>Loading stock data...</div>
  }

  return (
    <div className="space-y-6">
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
                  const capacity = stock.fuelType === 'Petrol' ? petrolTank.capacity : dieselTank.capacity;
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
        <Card>
            <CardHeader>
                <CardTitle>Petrol Tank</CardTitle>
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
         <Card>
            <CardHeader>
                <CardTitle>Diesel Tank</CardTitle>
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
      </div>
    </div>
  )
}

    