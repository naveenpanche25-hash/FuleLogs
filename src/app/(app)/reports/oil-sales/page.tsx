

"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShiftReport, oilData, OilStock } from "@/lib/data";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/context/settings-context";
import { OilSalesReportData, generateOilSalesReportPdf } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

type FlattenedOilSale = {
    date: Date;
    shift: string;
    staffName: string;
    productName: string;
    quantity: number;
    amount: number;
    paymentMode: 'Cash' | 'Credit';
}

const oilProductMap = new Map<string, OilStock>(oilData.map(p => [p.id, p]));

export default function OilSalesReportPage() {
  const [sales, setSales] = React.useState<FlattenedOilSale[]>([]);
  const [totalAmount, setTotalAmount] = React.useState(0);
  const { settings } = useSettings();

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_shiftReports");
    if (savedData) {
        const parsed: ShiftReport[] = JSON.parse(savedData).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));
        
        const allSales: FlattenedOilSale[] = parsed.flatMap(report => 
            report.oilSales?.map(sale => {
                const product = oilProductMap.get(sale.productId);
                return {
                    date: report.date,
                    shift: report.shift,
                    staffName: report.staffName,
                    productName: product ? `${product.brand} ${product.name}` : 'Unknown Product',
                    quantity: sale.quantity,
                    amount: sale.amount,
                    paymentMode: sale.paymentMode,
                }
            }) || []
        );

        setSales(allSales.sort((a, b) => b.date.getTime() - a.date.getTime()));
        setTotalAmount(allSales.reduce((acc, sale) => acc + sale.amount, 0));
    }
  }, []);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: OilSalesReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            sales: sales,
            totalAmount: totalAmount,
        };
        generateOilSalesReportPdf(reportData);
    };

    window.addEventListener('generate-oil-sales-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-oil-sales-pdf', handleGeneratePdf);
    };
}, [sales, totalAmount, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <CardTitle>Oil & Lubricant Sales Report</CardTitle>
        <CardDescription>
          A detailed log of all oil products sold during shifts.
        </CardDescription>
        <div className="pt-4">
            <p className="text-sm text-muted-foreground">Total Sales Amount</p>
            <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-center">Quantity</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sales.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center">No oil sales recorded.</TableCell>
                    </TableRow>
                )}
                {sales.map((sale, index) => (
                    <TableRow key={index}>
                        <TableCell>{format(sale.date, "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                            <Badge variant={
                                sale.shift === 'Morning' ? 'default'
                                : sale.shift === 'Evening' ? 'secondary'
                                : 'outline'
                            }>{sale.shift}</Badge>
                        </TableCell>
                        <TableCell>{sale.staffName}</TableCell>
                        <TableCell className="font-medium">{sale.productName}</TableCell>
                        <TableCell className="text-center">{sale.quantity}</TableCell>
                         <TableCell>
                            <Badge variant="outline">{sale.paymentMode}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(sale.amount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
