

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
import { Purchase, addPurchase } from "@/lib/data";
import { format } from "date-fns";
import { useSettings } from "@/context/settings-context";
import { generatePurchaseReportPdf, PurchaseReportData } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

export default function PurchasesReportPage() {
  const [purchases, setPurchases] = React.useState<Purchase[]>([]);
  const [totalAmount, setTotalAmount] = React.useState(0);
  const { settings } = useSettings();

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_purchases");
    if (savedData) {
        const parsed = JSON.parse(savedData).map((p: any) => ({
            ...p,
            loadingDate: new Date(p.loadingDate),
            unloadingDate: new Date(p.unloadingDate)
        }));
        setPurchases(parsed);
        setTotalAmount(parsed.reduce((acc: number, p: Purchase) => acc + p.amount, 0));
    }
  }, []);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: PurchaseReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            purchases: purchases,
            totalAmount: totalAmount,
        };
        generatePurchaseReportPdf(reportData);
    };

    window.addEventListener('generate-purchases-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-purchases-pdf', handleGeneratePdf);
    };
  }, [purchases, totalAmount, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <CardTitle>Fuel Purchase Report</CardTitle>
        <CardDescription>
          A detailed log of all fuel purchase deliveries.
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
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Unloading Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Fuel Type</TableHead>
                    <TableHead className="text-right">Quantity (L)</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {purchases.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center">No purchases recorded.</TableCell>
                    </TableRow>
                )}
                {purchases.map((purchase) => (
                    <TableRow key={purchase.id}>
                        <TableCell className="font-medium">{purchase.invoice}</TableCell>
                        <TableCell>{format(purchase.unloadingDate, "dd/MM/yyyy")}</TableCell>
                        <TableCell>{purchase.supplier}</TableCell>
                        <TableCell>{purchase.fuelType}</TableCell>
                        <TableCell className="text-right">{purchase.quantity.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(purchase.amount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

