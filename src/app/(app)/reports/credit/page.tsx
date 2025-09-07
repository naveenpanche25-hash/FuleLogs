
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
import { Badge } from "@/components/ui/badge";
import { Credit, creditData as initialCreditData, customerData } from "@/lib/data";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/context/settings-context";
import { generateCreditReportPdf } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

export default function CreditReportPage() {
    const [creditData, setCreditData] = React.useState<Credit[]>([]);
    const [selectedCustomer, setSelectedCustomer] = React.useState<string | null>(null);
    const { settings } = useSettings();

    React.useEffect(() => {
        const savedData = localStorage.getItem("fuellog_credits");
        if (savedData) {
            const parsed = JSON.parse(savedData).map((c: any) => ({
                ...c,
                date: new Date(c.date),
            }));
            setCreditData(parsed);
        } else {
            setCreditData(initialCreditData);
        }
    }, []);

    React.useEffect(() => {
        if(customerData.length > 0) {
            setSelectedCustomer(customerData[0].name);
        }
    }, []);

    // Custom event listener for PDF generation
    React.useEffect(() => {
        const handleGeneratePdf = () => {
            if (filteredCreditData.length > 0 && selectedCustomer) {
                generateCreditReportPdf({
                    pumpName: settings.pumpName,
                    reportDate: new Date(),
                    customerName: selectedCustomer,
                    totalPending: totalUnpaid,
                    transactions: filteredCreditData
                });
            }
        };

        window.addEventListener('generate-credit-report-pdf', handleGeneratePdf);
        return () => {
            window.removeEventListener('generate-credit-report-pdf', handleGeneratePdf);
        };
    }, [selectedCustomer, creditData, settings]); // Re-attach listener if data changes

    const filteredCreditData = React.useMemo(() => {
        if (!selectedCustomer) return [];
        return creditData.filter(c => c.customer === selectedCustomer)
            .sort((a, b) => b.date.getTime() - a.date.getTime());
    }, [creditData, selectedCustomer]);

    const totalUnpaid = React.useMemo(() => {
        return filteredCreditData
            .filter(c => c.status === 'Unpaid')
            .reduce((acc, c) => acc + c.amount, 0);
    }, [filteredCreditData]);

  return (
    <Card id="report-content">
      <CardHeader className="report-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
                <CardTitle>Customer Credit Report</CardTitle>
                <CardDescription>
                Credit history and current balance for a selected customer.
                </CardDescription>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center gap-4">
                <Label htmlFor="customerFilter" className="shrink-0">Select Customer</Label>
                    <Select value={selectedCustomer || ''} onValueChange={(val) => setSelectedCustomer(val)}>
                    <SelectTrigger id="customerFilter" className="w-[200px]"><SelectValue placeholder="Select Customer" /></SelectTrigger>
                    <SelectContent>
                        {customerData.map(customer => (
                            <SelectItem key={customer.id} value={customer.name}>{customer.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
        {selectedCustomer && (
            <div className="pt-4">
                <p className="text-sm text-muted-foreground">Total Pending Balance for {selectedCustomer}</p>
                <p className="text-2xl font-bold text-destructive">{formatCurrency(totalUnpaid)}</p>
            </div>
        )}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCreditData.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                        {selectedCustomer ? `No credit history found for ${selectedCustomer}.` : 'Please select a customer.'}
                    </TableCell>
                </TableRow>
            ) : (
                filteredCreditData.map((credit) => (
                    <TableRow key={credit.id}>
                    <TableCell>{format(credit.date, "dd/MM/yyyy")}</TableCell>
                    <TableCell>{credit.fuelType}</TableCell>
                    <TableCell className="text-right font-medium">₹{credit.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-center">
                        <Badge variant={credit.status === 'Paid' ? 'secondary' : 'destructive'}>
                        {credit.status}
                        </Badge>
                    </TableCell>
                    </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
