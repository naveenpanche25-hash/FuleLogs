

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
import { ShiftReport, purchaseData as allPurchases, calculateVolumeFromDip } from "@/lib/data"
import { format } from "date-fns"
import { useTanks } from "@/context/tanks-context";

type DailySalesRow = {
    date: Date;
    openingDip: number; // The actual dip reading in mm
    openingStock: number;
    receipt: number;
    meterSales: number;
    testing: number;
    closingStock: number;
    salesByDip: number; 
    cumulativeVariation: number;
}

function SalesTable({ title, data, fuelType }: { title: string, data: DailySalesRow[], fuelType: 'Petrol' | 'Diesel' }) {
    let cumulativeSales = 0;
    let cumulativeVariation = 0;

    return (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Date</TableHead>
                  <TableHead className="text-right">Opening Dip (mm)</TableHead>
                  <TableHead className="text-right">Opening Stock</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                  <TableHead className="text-right">Total Stock</TableHead>
                  <TableHead className="text-right">Closing Stock</TableHead>
                  <TableHead className="text-right">Sale by Dip</TableHead>
                  <TableHead className="text-right">Sale by Meter</TableHead>
                  <TableHead className="text-right">Testing</TableHead>
                  <TableHead className="text-right">Net Sale (Meter)</TableHead>
                  <TableHead className="text-right">Cum. Sales</TableHead>
                  <TableHead className="text-right">Variation</TableHead>
                  <TableHead className="text-right">Cum. Variation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((record, index) => {
                  const totalStock = record.openingStock + record.receipt;
                  const netSaleByMeter = record.meterSales - record.testing;
                  cumulativeSales += netSaleByMeter;
                  const variation = record.salesByDip - netSaleByMeter;
                  cumulativeVariation += variation;

                  return (
                    <TableRow key={index}>
                      <TableCell>{format(record.date, "dd/MM/yy")}</TableCell>
                      <TableCell className="text-right font-medium">{record.openingDip.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.openingStock.toFixed(2)}</TableCell>
                      <TableCell className="text-right text-green-500">+{record.receipt.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right font-medium">{totalStock.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-bold">{record.closingStock.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-semibold">{record.salesByDip.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{record.meterSales.toFixed(2)}</TableCell>
                      <TableCell className="text-right text-red-500">-{record.testing.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium">{netSaleByMeter.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{cumulativeSales.toFixed(2)}</TableCell>
                      <TableCell className={`text-right font-medium ${variation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {variation.toFixed(2)}
                      </TableCell>
                       <TableCell className={`text-right font-bold ${cumulativeVariation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {cumulativeVariation.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
    )
}


export default function DailySalesPage() {
  const { tanks, loading } = useTanks();
  const [petrolData, setPetrolData] = React.useState<DailySalesRow[]>([]);
  const [dieselData, setDieselData] = React.useState<DailySalesRow[]>([]);

  React.useEffect(() => {
    if(loading) return;

    const savedData = localStorage.getItem("fuellog_shiftReports");
    if (savedData) {
        const parsed: ShiftReport[] = JSON.parse(savedData).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));

        const processData = (fuelType: 'Petrol' | 'Diesel'): DailySalesRow[] => {
            const tankDetailsList = tanks[fuelType.toLowerCase() as 'petrol' | 'diesel'];
            if (!tankDetailsList || tankDetailsList.length === 0) return [];
            
            // For simplicity, we'll use the first tank of a given fuel type.
            // A more complex setup might involve multiple tanks.
            const tankDetails = tankDetailsList[0]; 

            const dailyDataMap: Map<string, Partial<DailySalesRow>> = new Map();
            const sortedReports = parsed.sort((a,b) => a.date.getTime() - b.date.getTime());

            // First pass: aggregate meter sales, testing, and find opening dips
            for (const report of sortedReports) {
                const dateStr = format(report.date, 'yyyy-MM-dd');
                
                if (!dailyDataMap.has(dateStr)) {
                    dailyDataMap.set(dateStr, { 
                        date: new Date(dateStr),
                        meterSales: 0,
                        testing: 0,
                        openingDip: 0
                    });
                }
                const dayData = dailyDataMap.get(dateStr)!;

                // Aggregate sales and testing
                const meterSales = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((acc, nr) => acc + (nr.closingReading - nr.openingReading), 0);
                dayData.meterSales! += meterSales;
                dayData.testing! += report.testing?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                
                // Find the morning shift report for the opening dip
                if (report.shift === "Morning") {
                    dayData.openingDip = report.openingDip?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                }
            }

            const sortedDates = Array.from(dailyDataMap.keys()).sort();
            const finalDailyData: DailySalesRow[] = [];
            let previousDayClosingStock = tankDetails.initialStock; // Starting seed

            for (const dateStr of sortedDates) {
                const dayData = dailyDataMap.get(dateStr)!;
                
                // Get receipts for the day
                const purchasesOnDate = allPurchases.filter(p => format(p.unloadingDate, 'yyyy-MM-dd') === dateStr && p.fuelType === fuelType);
                const receipt = purchasesOnDate.reduce((acc, p) => acc + p.quantity, 0);

                // Calculate opening stock from dip or carry over from previous day
                const openingStock = dayData.openingDip! > 0 
                    ? calculateVolumeFromDip(dayData.openingDip!, tankDetails)
                    : previousDayClosingStock;

                const totalStock = openingStock + receipt;
                const netSaleByMeter = dayData.meterSales! - dayData.testing!;
                
                // This is a simplification. A real dip reading at closing would be needed for perfect accuracy.
                // Here, we assume closing stock is what's left after meter sales.
                const closingStock = totalStock - netSaleByMeter;
                
                // Sale by dip is the difference between opening and closing stock (accounting for receipts)
                const salesByDip = openingStock + receipt - closingStock;

                const finalRow: DailySalesRow = {
                    date: dayData.date!,
                    openingDip: dayData.openingDip!,
                    openingStock: openingStock,
                    receipt: receipt,
                    meterSales: dayData.meterSales!,
                    testing: dayData.testing!,
                    closingStock: closingStock,
                    salesByDip: salesByDip,
                    cumulativeVariation: 0, // This will be calculated in the display component
                };

                finalDailyData.push(finalRow);
                previousDayClosingStock = closingStock;
            }

            return finalDailyData;
        }

        setPetrolData(processData('Petrol'));
        setDieselData(processData('Diesel'));
    }
  }, [tanks, loading]);

  if (loading) {
      return <div>Loading tank configurations...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Daily Sales Record</CardTitle>
          <CardDescription>
            A detailed summary of daily sales, stock, and variations, separated by fuel type. Data is automatically compiled from submitted shift reports.
          </CardDescription>
        </CardHeader>
      </Card>
      <SalesTable title="Petrol Sales" data={petrolData} fuelType="Petrol" />
      <SalesTable title="Diesel Sales" data={dieselData} fuelType="Diesel" />
    </div>
  )
}
