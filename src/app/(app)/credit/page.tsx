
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Credit, creditData as initialCreditData, customerData } from "@/lib/data"
import { format } from "date-fns"
import { MessageCircle, MessageSquare } from "lucide-react"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}


export default function CreditPage() {
    const [creditData, setCreditData] = React.useState<Credit[]>([]);
    const [selectedCustomer, setSelectedCustomer] = React.useState<string | null>(null);

    React.useEffect(() => {
        // In a real app, this would be an API call.
        // For now, we use localStorage as a mock database.
        const savedData = localStorage.getItem("fuellog_credits");
        if (savedData) {
            // Need to parse dates correctly
            const parsed = JSON.parse(savedData).map((c: any) => ({
                ...c,
                date: new Date(c.date),
            }));
            setCreditData(parsed);
        } else {
            setCreditData(initialCreditData);
        }
    }, []);

    const filteredCreditData = React.useMemo(() => {
        if (!selectedCustomer) return creditData;
        return creditData.filter(c => c.customer === selectedCustomer);
    }, [creditData, selectedCustomer]);

    const totalCredit = React.useMemo(() => {
        return filteredCreditData
            .filter(c => c.status === 'Unpaid')
            .reduce((acc, c) => acc + c.amount, 0);
    }, [filteredCreditData]);

  return (
    <Card id="report-content">
      <CardHeader className="report-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
                <CardTitle>Credit Ledger</CardTitle>
                <CardDescription>
                Tracking of all credit sales and payment statuses.
                </CardDescription>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center gap-4">
                <Label htmlFor="customerFilter" className="shrink-0">Filter by Customer</Label>
                    <Select value={selectedCustomer || 'all'} onValueChange={(val) => setSelectedCustomer(val === 'all' ? null : val)}>
                    <SelectTrigger id="customerFilter" className="w-[200px]"><SelectValue placeholder="All Customers" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Customers</SelectItem>
                        {customerData.map(customer => (
                            <SelectItem key={customer.id} value={customer.name}>{customer.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
         <div className="pt-4">
            <p className="text-sm text-muted-foreground">Total Unpaid Credit</p>
            <p className="text-2xl font-bold">{formatCurrency(totalCredit)}</p>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCreditData.map((credit) => {
              const reminderMessage = `Dear ${credit.customer}, this is a friendly reminder that your payment of ₹${credit.amount.toLocaleString('en-IN')} is due. Thank you!`;
              const whatsappUrl = `https://wa.me/${credit.phone}?text=${encodeURIComponent(reminderMessage)}`;
              const smsUrl = `sms:${credit.phone}?body=${encodeURIComponent(reminderMessage)}`;

              return (
                <TableRow key={credit.id}>
                  <TableCell>{format(credit.date, "dd/MM/yyyy")}</TableCell>
                  <TableCell className="font-medium">{credit.customer}</TableCell>
                  <TableCell>{credit.fuelType}</TableCell>
                  <TableCell className="text-right font-medium">₹{credit.amount.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={credit.status === 'Paid' ? 'secondary' : 'destructive'}>
                      {credit.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center items-center gap-2">
                      {credit.status === 'Unpaid' && credit.phone && (
                        <>
                          <Button asChild variant="outline" size="sm">
                            <Link href={whatsappUrl} target="_blank">
                              <MessageCircle className="mr-2 h-4 w-4" />
                              WhatsApp
                            </Link>
                          </Button>
                           <Button asChild variant="outline" size="sm">
                            <Link href={smsUrl} target="_blank">
                              <MessageSquare className="mr-2 h-4 w-4" />
                              SMS
                            </Link>
                          </Button>
                        </>
                      )}
                    </div>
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
