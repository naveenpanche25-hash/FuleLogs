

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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { shiftReportData, ShiftReport } from "@/lib/data";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/context/settings-context";
import { generateShiftSummaryReportPdf, ShiftSummaryReportData } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

function ShiftDetailsTable({ report }: { report: ShiftReport }) {

    const { petrolAmount, dieselAmount, petrolLitres, dieselLitres } = report.nozzleReadings.reduce((acc, reading) => {
        const sold = (reading.closingReading || 0) - (reading.openingReading || 0);
        if (sold > 0) {
            const amount = sold * (reading.rate || 0);
            if (reading.fuelType === 'Petrol') {
                acc.petrolAmount += amount;
                acc.petrolLitres += sold;
            } else if (reading.fuelType === 'Diesel') {
                acc.dieselAmount += amount;
                acc.dieselLitres += sold;
            }
        }
        return acc;
    }, { petrolAmount: 0, dieselAmount: 0, petrolLitres: 0, dieselLitres: 0 });

    const petrolTestingValue = (report.testing?.petrol || 0) * (report.rates.petrol);
    const dieselTestingValue = (report.testing?.diesel || 0) * (report.rates.diesel);
    const totalTestingValue = petrolTestingValue + dieselTestingValue;
    const oilCashSales = report.oilSales?.filter(s => s.paymentMode === 'Cash').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0;
    const oilCreditSales = report.oilSales?.filter(s => s.paymentMode === 'Credit').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0;
    const cashDeposit = report.deposits?.reduce((acc, deposit) => acc + (Number(deposit.amount) || 0), 0) || 0;
    const totalSales = petrolAmount + dieselAmount + oilCashSales - totalTestingValue;
    const grossReceivable = totalSales + cashDeposit;

    const cardAmount = report.card || 0;
    const upiAmount = report.upi || 0;
    const fuelCreditSales = report.creditSales?.reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0;
    const totalCredit = fuelCreditSales + oilCreditSales;
    const totalExpenses = report.expenses?.reduce((acc, expense) => acc + (expense.amount || 0), 0) || 0;
    const totalPayments = report.payments?.reduce((acc, payment) => acc + (payment.amount || 0), 0) || 0;

    const expectedCash = grossReceivable - cardAmount - upiAmount - totalCredit - totalExpenses - totalPayments;
    
    const notes = report.notes || {};
    const actualCash = (
        (notes.n2000 || 0) * 2000 +
        (notes.n500 || 0) * 500 +
        (notes.n200 || 0) * 200 +
        (notes.n100 || 0) * 100 +
        (notes.n50 || 0) * 50 +
        (notes.n20 || 0) * 20 +
        (notes.n10 || 0) * 10 +
        (Number(notes.coins) || 0)
    );

    const difference = actualCash - expectedCash;

    return (
        <div className="p-4 bg-muted/50 rounded-md">
            <h4 className="font-semibold mb-4 text-center">Shift Summary</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                <Card>
                    <CardHeader><CardTitle>Sales</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between"><span>Petrol:</span> <span>{formatCurrency(petrolAmount)} ({petrolLitres.toFixed(2)} L)</span></div>
                        <div className="flex justify-between"><span>Diesel:</span> <span>{formatCurrency(dieselAmount)} ({dieselLitres.toFixed(2)} L)</span></div>
                        <div className="flex justify-between"><span>Oil (Cash):</span> <span>{formatCurrency(oilCashSales)}</span></div>
                        <div className="flex justify-between"><span>Testing:</span> <span className="text-red-500">- {formatCurrency(totalTestingValue)}</span></div>
                        <div className="flex justify-between font-bold border-t pt-2"><span>Total Sales:</span> <span>{formatCurrency(totalSales)}</span></div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle>Receivables & Payments</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between"><span>Total Sales:</span> <span>{formatCurrency(totalSales)}</span></div>
                        <div className="flex justify-between"><span>Cash Deposit:</span> <span className="text-green-500">+ {formatCurrency(cashDeposit)}</span></div>
                        <div className="flex justify-between font-bold border-t pt-2"><span>Gross Receivable:</span> <span>{formatCurrency(grossReceivable)}</span></div>
                        <div className="flex justify-between mt-2"><span>Card / UPI:</span> <span className="text-red-500">- {formatCurrency(cardAmount + upiAmount)}</span></div>
                        <div className="flex justify-between"><span>Credit Sales:</span> <span className="text-red-500">- {formatCurrency(totalCredit)}</span></div>
                        <div className="flex justify-between"><span>Expenses / Payments:</span> <span className="text-red-500">- {formatCurrency(totalExpenses + totalPayments)}</span></div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle>Cash Reconciliation</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between"><span>Expected Cash:</span> <span>{formatCurrency(expectedCash)}</span></div>
                        <div className="flex justify-between"><span>Actual Cash:</span> <span>{formatCurrency(actualCash)}</span></div>
                         <div className={`flex justify-between font-bold border-t pt-2 ${difference < 0 ? 'text-red-500' : 'text-green-500'}`}>
                            <span>{difference < 0 ? 'Short:' : 'Excess:'}</span>
                            <span>{formatCurrency(Math.abs(difference))}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}


export default function ShiftSummaryReportPage() {
  const [reports, setReports] = React.useState<ShiftReport[]>([]);
  const { settings } = useSettings();

  React.useEffect(() => {
    // In a real app, this would be an API call.
    // For now, we use localStorage as a mock database.
    const savedData = localStorage.getItem("fuellog_shiftReports");
    if (savedData) {
        // Need to parse dates correctly
        const parsed = JSON.parse(savedData).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));
        setReports(parsed);
    } else {
        setReports(shiftReportData);
    }
  }, []);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: ShiftSummaryReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            reports: reports.sort((a, b) => b.date.getTime() - a.date.getTime()),
        };
        generateShiftSummaryReportPdf(reportData);
    };

    window.addEventListener('generate-shift-summary-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-shift-summary-pdf', handleGeneratePdf);
    };
}, [reports, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <CardTitle>Shift Summary Report</CardTitle>
        <CardDescription>
          A detailed report of all submitted shift entries.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
            {reports.sort((a, b) => b.date.getTime() - a.date.getTime()).map((report, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>
                        <div className="flex justify-between items-center w-full pr-4">
                            <div className="flex items-center gap-4">
                                <span className="font-mono text-sm text-muted-foreground">{format(report.date, "dd/MM/yyyy")}</span>
                                <Badge variant={
                                    report.shift === 'Morning' ? 'default'
                                    : report.shift === 'Evening' ? 'secondary'
                                    : 'outline'
                                }>{report.shift}</Badge>
                                <span>{report.staffName}</span>
                            </div>
                             <div className="text-right">
                                <p className="font-semibold">{formatCurrency(report.totalSales)}</p>
                                <p className="text-xs text-muted-foreground">Total Sales</p>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <ShiftDetailsTable report={report} />
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
