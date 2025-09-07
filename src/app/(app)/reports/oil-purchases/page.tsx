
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
import { OilPurchase } from "@/lib/data";
import { format } from "date-fns";
import { useSettings } from "@/context/settings-context";
import { generateOilPurchaseReportPdf, OilPurchaseReportData } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

export default function OilPurchaseReportPage() {
  const [purchases, setPurchases] = React.useState<OilPurchase[]>([]);
  const [totalAmount, setTotalAmount] = React.useState(0);
  const { settings } = useSettings();

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_oil_purchases");
    if (savedData) {
        const parsed = JSON.parse(savedData).map((p: any) => ({
            ...p,
            date: new Date(p.date),
        }));
        setPurchases(parsed.sort((a: OilPurchase, b: OilPurchase) => b.date.getTime() - a.date.getTime()));
        setTotalAmount(parsed.reduce((acc: number, p: OilPurchase) => acc + p.amount, 0));
    }
  }, []);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: OilPurchaseReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            purchases: purchases,
            totalAmount: totalAmount,
        };
        generateOilPurchaseReportPdf(reportData);
    };

    window.addEventListener('generate-oil-purchases-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-oil-purchases-pdf', handleGeneratePdf);
    };
  }, [purchases, totalAmount, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <CardTitle>Oil & Lubricant Purchase Report</CardTitle>
        <CardDescription>
          A detailed log of all oil & lubricant purchase deliveries.
        </CardDescription>
         <div className="pt-4">
            <p className="text-sm text-muted-foreground">Total Purchase Amount</p>
            <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Product Name</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {purchases.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center">No oil purchases recorded.</TableCell>
                    </TableRow>
                )}
                {purchases.map((purchase) => (
                    <TableRow key={purchase.id}>
                        <TableCell>{format(purchase.date, "dd/MM/yyyy")}</TableCell>
                        <TableCell className="font-medium">{purchase.productName}</TableCell>
                        <TableCell className="text-right">{purchase.quantity.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right">{formatCurrency(purchase.rate)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(purchase.amount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
