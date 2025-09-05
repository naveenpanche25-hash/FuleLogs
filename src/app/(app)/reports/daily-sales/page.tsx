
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
import { ShiftReport, Purchase, purchaseData as allPurchases } from "@/lib/data"
import { format } from "date-fns"

type DailySalesRow = {
    date: Date;
    openingDip: number; // The actual dip reading in mm
    openingDipStock: number; // Placeholder
    receipt: number;
    meterSales: number;
    testing: number;
    salesByDip: number; // Placeholder
    cumulativeVariation: number; // Placeholder
}

function SalesTable({ title, data }: { title: string, data: DailySalesRow[] }) {
    let cumulativeSales = 0;
    let cumulativeVariation = 0; // Will be static until dip logic is complete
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
                  <TableHead className="text-right">Sale by Meter</TableHead>
                  <TableHead className="text-right">Testing</TableHead>
                  <TableHead className="text-right">Net Sale (Meter)</TableHead>
                  <TableHead className="text-right">Cum. Sales</TableHead>
                  <TableHead className="text-right">Sale by Dip</TableHead>
                  <TableHead className="text-right">Variation</TableHead>
                  <TableHead className="text-right">Cum. Variation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((record, index) => {
                  const totalStock = record.openingDipStock + record.receipt;
                  const netSaleByMeter = record.meterSales - record.testing;
                  cumulativeSales += netSaleByMeter;
                  const variation = netSaleByMeter - record.salesByDip;
                  cumulativeVariation += variation; // Placeholder logic
                  return (
                    <TableRow key={index}>
                      <TableCell>{format(record.date, "dd/MM/yy")}</TableCell>
                      <TableCell className="text-right font-medium">{record.openingDip.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.openingDipStock.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right text-green-500">+{record.receipt.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right font-medium">{totalStock.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.meterSales.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right text-red-500">-{record.testing.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right font-medium">{netSaleByMeter.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{cumulativeSales.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.salesByDip.toLocaleString('en-IN')}</TableCell>
                      <TableCell className={`text-right font-medium ${variation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {variation.toLocaleString('en-IN', { signDisplay: 'always' })}
                      </TableCell>
                       <TableCell className={`text-right font-bold ${cumulativeVariation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {cumulativeVariation.toLocaleString('en-IN', { signDisplay: 'always' })}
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
  const [petrolData, setPetrolData] = React.useState<DailySalesRow[]>([]);
  const [dieselData, setDieselData] = React.useState<DailySalesRow[]>([]);

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_shiftReports");
    if (savedData) {
        const parsed: ShiftReport[] = JSON.parse(savedData).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));

        const processData = (fuelType: 'Petrol' | 'Diesel'): DailySalesRow[] => {
            const dailyData: { [date: string]: DailySalesRow } = {};
            const sortedReports = parsed.sort((a,b) => a.date.getTime() - b.date.getTime());

            for (const report of sortedReports) {
                const dateStr = format(report.date, 'yyyy-MM-dd');

                if (!dailyData[dateStr]) {
                     const purchasesOnDate = allPurchases.filter(p => format(p.unloadingDate, 'yyyy-MM-dd') === dateStr && p.fuelType === fuelType);
                     const totalPurchased = purchasesOnDate.reduce((acc, p) => acc + p.quantity, 0);

                     // Find the morning shift report for this day to get the opening dip
                     const morningReport = sortedReports.find(r => format(r.date, 'yyyy-MM-dd') === dateStr && r.shift === 'Morning');
                     const openingDipReading = morningReport?.openingDip?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                     
                     // Placeholder logic for converting dip to stock. In a real scenario, this would use a dip chart/formula.
                     const openingStock = openingDipReading * 10; // e.g. 1mm = 10L

                    dailyData[dateStr] = {
                        date: new Date(dateStr),
                        openingDip: openingDipReading,
                        openingDipStock: openingStock, // Use calculated stock
                        receipt: totalPurchased,
                        meterSales: 0,
                        testing: 0,
                        salesByDip: 0, // Placeholder
                        cumulativeVariation: 0, // Placeholder
                    };
                }

                const meterSales = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((acc, nr) => acc + (nr.closingReading - nr.openingReading), 0);
                
                dailyData[dateStr].meterSales += meterSales;
                dailyData[dateStr].testing += report.testing?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
            }
            
            // Placeholder values for dip-related fields
            Object.values(dailyData).forEach(d => {
                d.salesByDip = d.meterSales - d.testing - (Math.random() * 10 - 5); // Random variation
            })

            return Object.values(dailyData);
        }

        setPetrolData(processData('Petrol'));
        setDieselData(processData('Diesel'));
    }
  }, []);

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
      <SalesTable title="Petrol Sales" data={petrolData} />
      <SalesTable title="Diesel Sales" data={dieselData} />
    </div>
  )
}
