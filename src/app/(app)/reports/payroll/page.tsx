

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
import {
  staffData,
  payrollData as allTransactions,
  loadAttendance,
  AttendanceRecord,
  PayrollTransaction,
} from "@/lib/data";
import { format, differenceInMilliseconds } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/context/settings-context";
import { PayrollReportData, generatePayrollReportPdf } from "@/lib/pdf-service";

const formatCurrency = (value: number) => {
    return value.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
    });
};

type StaffSummary = {
  id: string;
  name: string;
  totalHours: number;
  earnedSalary: number;
  totalPayments: number;
  netBalance: number;
};

export default function PayrollReportPage() {
  const [summaries, setSummaries] = React.useState<StaffSummary[]>([]);
  const [selectedStaffId, setSelectedStaffId] = React.useState<string | null>(null);
  const { settings } = useSettings();

  React.useEffect(() => {
    const attendance = loadAttendance();
    const transactions = allTransactions;

    const staffSummaries = staffData.map((staff) => {
      // Calculate total hours worked
      const totalMilliseconds = attendance
        .filter((a) => a.staffId === staff.id && a.clockOut)
        .reduce(
          (acc, a) => acc + differenceInMilliseconds(a.clockOut!, a.clockIn),
          0
        );
      const totalHours = totalMilliseconds / (1000 * 60 * 60);
      const earnedSalary = totalHours * staff.hourlyRate;

      // Calculate total payments (debits from company PoV)
      const totalPayments = transactions
        .filter(
          (t) =>
            t.staffId === staff.id &&
            ["Salary", "Payment", "Advance"].includes(t.type)
        )
        .reduce((sum, t) => sum + t.amount, 0);
        
      const totalCredits = transactions
        .filter((t) => t.staffId === staff.id && ["Overtime"].includes(t.type))
        .reduce((sum, t) => sum + t.amount, 0);

      const totalDeductions = transactions
        .filter((t) => t.staffId === staff.id && ["Deduction"].includes(t.type))
        .reduce((sum, t) => sum + t.amount, 0);

      const netBalance = earnedSalary + totalCredits - totalPayments - totalDeductions;

      return {
        id: staff.id,
        name: staff.name,
        totalHours,
        earnedSalary,
        totalPayments: totalPayments + totalDeductions,
        netBalance,
      };
    });
    setSummaries(staffSummaries);
  }, []);

  const filteredSummaries = selectedStaffId ? summaries.filter(s => s.id === selectedStaffId) : summaries;
  
  const grandTotal = React.useMemo(() => {
    return filteredSummaries.reduce((acc, summary) => {
        acc.earnedSalary += summary.earnedSalary;
        acc.totalPayments += summary.totalPayments;
        acc.netBalance += summary.netBalance;
        return acc;
    }, { earnedSalary: 0, totalPayments: 0, netBalance: 0})
  }, [filteredSummaries])

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: PayrollReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            summaries: filteredSummaries,
            grandTotal: grandTotal,
        };
        generatePayrollReportPdf(reportData);
    };

    window.addEventListener('generate-payroll-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-payroll-pdf', handleGeneratePdf);
    };
}, [filteredSummaries, grandTotal, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Payroll Summary Report</CardTitle>
            <CardDescription>
              A summary of salary, payments, and balances for all staff.
            </CardDescription>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center gap-4">
            <Label htmlFor="staffFilter" className="shrink-0">
              Filter by Staff
            </Label>
            <Select
              value={selectedStaffId || "all"}
              onValueChange={(val) =>
                setSelectedStaffId(val === "all" ? null : val)
              }
            >
              <SelectTrigger id="staffFilter" className="w-[200px]">
                <SelectValue placeholder="All Staff" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Staff</SelectItem>
                {staffData.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    {staff.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
         <Card className="mt-4 bg-muted/50">
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                 <div>
                    <p className="text-sm text-muted-foreground">Total Earned Salary</p>
                    <p className="text-xl font-bold">{formatCurrency(grandTotal.earnedSalary)}</p>
                </div>
                 <div>
                    <p className="text-sm text-muted-foreground">Total Paid</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(grandTotal.totalPayments)}</p>
                </div>
                 <div>
                    <p className="text-sm text-muted-foreground">Total Pending Balance</p>
                    <p className="text-xl font-bold text-destructive">{formatCurrency(grandTotal.netBalance)}</p>
                </div>
            </CardContent>
        </Card>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Staff Name</TableHead>
              <TableHead className="text-right">Total Hours</TableHead>
              <TableHead className="text-right">Earned Salary</TableHead>
              <TableHead className="text-right">Total Paid</TableHead>
              <TableHead className="text-right">Pending Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSummaries.map((summary) => (
              <TableRow key={summary.id}>
                <TableCell className="font-medium">{summary.name}</TableCell>
                <TableCell className="text-right">
                  {summary.totalHours.toFixed(2)}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(summary.earnedSalary)}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  {formatCurrency(summary.totalPayments)}
                </TableCell>
                <TableCell className={`text-right font-bold ${summary.netBalance >= 0 ? 'text-destructive' : 'text-green-600'}`}>
                  {formatCurrency(summary.netBalance)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
