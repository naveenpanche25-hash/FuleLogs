

"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { generateCreditReportPdf, CreditReportData } from "@/lib/pdf-service";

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
        if(customerData.length > 0 && !selectedCustomer) {
            setSelectedCustomer(customerData[0].name);
        }
    }, [selectedCustomer]);

    const { transactions, totalBalance } = React.useMemo(() => {
        if (!selectedCustomer) return { transactions: [], totalBalance: 0 };
        
        const customerTransactions = creditData
            .filter(c => c.customer === selectedCustomer)
            .sort((a, b) => a.date.getTime() - b.date.getTime());

        let balance = 0;
        const transactionsWithBalance = customerTransactions.map(t => {
            const credit = t.type === 'Credit' ? t.amount : 0;
            const debit = t.type === 'Payment' ? t.amount : 0;
            balance += credit - debit;
            return {
                ...t,
                credit,
                debit,
                balance
            }
        })
        
        return { transactions: transactionsWithBalance.reverse(), totalBalance: balance };
    }, [creditData, selectedCustomer]);


    // Custom event listener for PDF generation
    React.useEffect(() => {
        const handleGeneratePdf = () => {
            if (transactions.length > 0 && selectedCustomer) {
                 const reportData: CreditReportData = {
                    pumpName: settings.pumpName,
                    reportDate: new Date(),
                    customerName: selectedCustomer,
                    totalPending: totalBalance,
                    transactions: transactions
                };
                generateCreditReportPdf(reportData);
            }
        };

        window.addEventListener('generate-credit-pdf', handleGeneratePdf);
        return () => {
            window.removeEventListener('generate-credit-pdf', handleGeneratePdf);
        };
    }, [selectedCustomer, transactions, totalBalance, settings]); 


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
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Particulars</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Credit (Dr)</TableHead>
              <TableHead className="text-right">Debit (Cr)</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="text-center h-24">
                        {selectedCustomer ? `No credit history found for ${selectedCustomer}.` : 'Please select a customer.'}
                    </TableCell>
                </TableRow>
            ) : (
                transactions.map((txn) => (
                    <TableRow key={txn.id}>
                        <TableCell>{format(txn.date, "dd/MM/yyyy")}</TableCell>
                        <TableCell>{txn.fuelType.replace(/^Bill #\w+ - /, '')}</TableCell>
                        <TableCell>
                            <Badge variant={txn.type === 'Credit' ? 'destructive' : 'secondary'}>
                                {txn.type}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">{txn.credit > 0 ? formatCurrency(txn.credit) : '-'}</TableCell>
                        <TableCell className="text-right font-medium text-green-600">{txn.debit > 0 ? formatCurrency(txn.debit) : '-'}</TableCell>
                        <TableCell className="text-right font-bold">{formatCurrency(txn.balance)}</TableCell>
                    </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </CardContent>
      {selectedCustomer && (
            <CardFooter className="justify-end bg-muted/50 p-4 font-bold">
                <div className="flex items-center gap-4">
                    <span>Total Pending Balance:</span>
                    <span className="text-lg text-destructive">{formatCurrency(totalBalance)}</span>
                </div>
            </CardFooter>
        )}
    </Card>
  )
}
