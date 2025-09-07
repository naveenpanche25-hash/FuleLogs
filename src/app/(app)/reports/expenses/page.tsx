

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
import { ShiftReport } from "@/lib/data";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/context/settings-context";
import { ExpenseReportData, generateExpenseReportPdf } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

type FlattenedExpense = {
    date: Date;
    shift: string;
    staffName: string;
    description: string;
    amount: number;
}

export default function ExpenseReportPage() {
  const [expenses, setExpenses] = React.useState<FlattenedExpense[]>([]);
  const [totalExpenses, setTotalExpenses] = React.useState(0);
  const { settings } = useSettings();

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_shiftReports");
    if (savedData) {
        const parsed: ShiftReport[] = JSON.parse(savedData).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));
        
        const allExpenses: FlattenedExpense[] = parsed.flatMap(report => 
            report.expenses?.map(expense => ({
                date: report.date,
                shift: report.shift,
                staffName: report.staffName,
                description: expense.description,
                amount: expense.amount,
            })) || []
        );

        setExpenses(allExpenses.sort((a, b) => b.date.getTime() - a.date.getTime()));
        setTotalExpenses(allExpenses.reduce((acc, exp) => acc + exp.amount, 0));
    }
  }, []);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: ExpenseReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            expenses: expenses,
            totalExpenses: totalExpenses,
        };
        generateExpenseReportPdf(reportData);
    };

    window.addEventListener('generate-expenses-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-expenses-pdf', handleGeneratePdf);
    };
}, [expenses, totalExpenses, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <CardTitle>Expense Report</CardTitle>
        <CardDescription>
          A detailed log of all expenses recorded during shifts.
        </CardDescription>
        <div className="pt-4">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {expenses.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center">No expenses recorded.</TableCell>
                    </TableRow>
                )}
                {expenses.map((expense, index) => (
                    <TableRow key={index}>
                        <TableCell>{format(expense.date, "dd/MM/yyyy")}</TableCell>
                        <TableCell>
                            <Badge variant={
                                expense.shift === 'Morning' ? 'default'
                                : expense.shift === 'Evening' ? 'secondary'
                                : 'outline'
                            }>{expense.shift}</Badge>
                        </TableCell>
                        <TableCell>{expense.staffName}</TableCell>
                        <TableCell className="font-medium">{expense.description}</TableCell>
                        <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
