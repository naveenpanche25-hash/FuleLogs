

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
import { ShiftReport, purchaseData as allPurchases, DailyStock } from "@/lib/data"
import { format } from "date-fns"
import { useTanks } from "@/context/tanks-context";
import { DailySalesReportData, generateDailySalesReportPdf } from "@/lib/pdf-service";
import { useSettings } from "@/context/settings-context";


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
        <div className="printable-section">
          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <Table className="report-table">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Date</TableHead>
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
        </div>
    )
}


export default function DailySalesPage() {
  const { tanks, loading } = useTanks();
  const { settings } = useSettings();
  const [petrolData, setPetrolData] = React.useState<DailySalesRow[]>([]);
  const [dieselData, setDieselData] = React.useState<DailySalesRow[]>([]);

  React.useEffect(() => {
    if(loading) return;

    const savedReports: ShiftReport[] = JSON.parse(localStorage.getItem("fuellog_shiftReports") || "[]").map((r: any) => ({
        ...r,
        date: new Date(r.date)
    }));
    const savedDailyStocks: DailyStock[] = JSON.parse(localStorage.getItem("fuellog_dailyStocks") || "[]").map((d: any) => ({
        ...d,
        date: new Date(d.date)
    }));

    if (savedReports) {
        const processData = (fuelType: 'Petrol' | 'Diesel'): DailySalesRow[] => {
            const fuelTypeKey = fuelType.toLowerCase() as 'petrol' | 'diesel';
            const tankDetailsList = tanks[fuelTypeKey];
            if (!tankDetailsList || tankDetailsList.length === 0) return [];
            
            const tankDetails = tankDetailsList[0]; 

            const dailyDataMap: Map<string, Partial<DailySalesRow>> = new Map();
            const sortedReports = savedReports.sort((a,b) => a.date.getTime() - b.date.getTime());

            // First pass: aggregate meter sales and testing
            for (const report of sortedReports) {
                const dateStr = format(report.date, 'yyyy-MM-dd');
                
                if (!dailyDataMap.has(dateStr)) {
                    dailyDataMap.set(dateStr, { 
                        date: new Date(report.date.setHours(0,0,0,0)),
                        meterSales: 0,
                        testing: 0,
                        openingDip: 0,
                        openingStock: 0,
                    });
                }
                const dayData = dailyDataMap.get(dateStr)!;

                // Aggregate sales and testing
                const meterSales = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((acc, nr) => acc + (nr.closingReading - nr.openingReading), 0);
                dayData.meterSales! += meterSales;
                dayData.testing! += report.testing?.[fuelTypeKey] || 0;
            }

            const sortedDates = Array.from(dailyDataMap.keys()).sort();
            const finalDailyData: DailySalesRow[] = [];
            let previousDayClosingStock = tankDetails.initialStock;

            for (const dateStr of sortedDates) {
                const dayData = dailyDataMap.get(dateStr)!;
                
                const dailyStockEntry = savedDailyStocks.find(ds => format(ds.date, 'yyyy-MM-dd') === dateStr);

                const openingDip = dailyStockEntry?.[fuelTypeKey]?.dip || 0;
                const openingStock = dailyStockEntry?.[fuelTypeKey]?.stock || previousDayClosingStock;
                
                // Get receipts for the day
                const purchasesOnDate = allPurchases.filter(p => format(p.unloadingDate, 'yyyy-MM-dd') === dateStr && p.fuelType === fuelType);
                const receipt = purchasesOnDate.reduce((acc, p) => acc + p.quantity, 0);

                const totalStock = openingStock + receipt;
                const netSaleByMeter = dayData.meterSales! - dayData.testing!;
                
                const closingStock = totalStock - netSaleByMeter;
                
                const salesByDip = openingStock + receipt - closingStock;

                const finalRow: DailySalesRow = {
                    date: dayData.date!,
                    openingDip: openingDip,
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

    // Custom event listener for PDF generation
    React.useEffect(() => {
        const handleGeneratePdf = () => {
            const reportData: DailySalesReportData = {
                pumpName: settings.pumpName,
                reportDate: new Date(),
                petrolData: petrolData,
                dieselData: dieselData,
            };
            generateDailySalesReportPdf(reportData);
        };

        window.addEventListener('generate-daily-sales-pdf', handleGeneratePdf);
        return () => {
            window.removeEventListener('generate-daily-sales-pdf', handleGeneratePdf);
        };
    }, [petrolData, dieselData, settings]); 


  if (loading) {
      return <div>Loading tank configurations...</div>
  }

  return (
    <Card id="report-content">
        <CardHeader className="report-header">
            <CardTitle>Daily Sales Record</CardTitle>
            <CardDescription>
            A detailed summary of daily sales, stock, and variations, separated by fuel type. Data is automatically compiled from submitted shift reports.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <SalesTable title="Petrol Sales" data={petrolData} fuelType="Petrol" />
            <SalesTable title="Diesel Sales" data={dieselData} fuelType="Diesel" />
        </CardContent>
    </Card>
  )
}
