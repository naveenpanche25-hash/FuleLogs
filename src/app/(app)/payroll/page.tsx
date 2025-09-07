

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
import { payrollData, addPayrollTransaction, PayrollTransaction, staffData, AttendanceRecord, loadAttendance } from "@/lib/data"
import { format, differenceInMilliseconds } from "date-fns"
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

const initialNewTransactionState = {
    staffId: "",
    date: new Date(),
    type: "Payment" as PayrollTransaction['type'],
    amount: 0,
    description: "",
};

export default function PayrollPage() {
  const { toast } = useToast();
  const [transactions, setTransactions] = React.useState<PayrollTransaction[]>([]);
  const [newTransaction, setNewTransaction] = React.useState(initialNewTransactionState);
  const [selectedStaffId, setSelectedStaffId] = React.useState<string | null>(null);

  // State for calculated salary summary
  const [salarySummary, setSalarySummary] = React.useState({
      totalHours: 0,
      earnedSalary: 0,
      totalPayments: 0,
      pendingBalance: 0
  });

  React.useEffect(() => {
    const savedData = localStorage.getItem("fuellog_payroll");
    if (savedData) {
        const parsed = JSON.parse(savedData).map((t: any) => ({
            ...t,
            date: new Date(t.date),
        }));
        setTransactions(parsed);
    } else {
        setTransactions(payrollData);
    }
  }, []);

  const calculateBalance = (staffId: string, allTransactions: PayrollTransaction[], allAttendance: AttendanceRecord[]): number => {
    const staffMember = staffData.find(s => s.id === staffId);
    if (!staffMember) return 0;
    
    // Calculate total hours worked
    const totalMilliseconds = allAttendance
        .filter(a => a.staffId === staffId && a.clockOut)
        .reduce((acc, a) => acc + differenceInMilliseconds(a.clockOut!, a.clockIn), 0);
    const totalHours = totalMilliseconds / (1000 * 60 * 60);

    const earnedSalary = totalHours * staffMember.hourlyRate;
    
    // Calculate total credits and debits from payroll transactions
    const netTransactions = allTransactions
        .filter(t => t.staffId === staffId)
        .reduce((balance, t) => {
            if (t.type === 'Overtime') {
                return balance + t.amount;
            } else if (t.type === 'Advance' || t.type === 'Deduction' || t.type === 'Payment' || t.type === 'Salary') {
                return balance - t.amount;
            }
            return balance;
        }, 0);

    const finalBalance = earnedSalary + netTransactions;

     // Update summary state if this is the selected staff
    if (staffId === selectedStaffId) {
        const totalPayments = allTransactions
            .filter(t => t.staffId === staffId && (t.type === 'Payment' || t.type === 'Salary' || t.type === 'Advance'))
            .reduce((sum, t) => sum + t.amount, 0);

        setSalarySummary({
            totalHours,
            earnedSalary,
            totalPayments,
            pendingBalance: finalBalance
        });
    }
    
    return finalBalance;
  }

  React.useEffect(() => {
      if (selectedStaffId) {
          const attendanceRecords = loadAttendance();
          calculateBalance(selectedStaffId, transactions, attendanceRecords);
      }
  }, [selectedStaffId, transactions]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setNewTransaction(prev => ({ ...prev, [id]: value }));
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setNewTransaction(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }));
  }

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if(newTransaction.staffId && newTransaction.amount > 0) {
        const staffMember = staffData.find(s => s.id === newTransaction.staffId);
        if (!staffMember) return;

        const newEntry: PayrollTransaction = {
            id: `txn_${Date.now()}`,
            staffName: staffMember.name,
            ...newTransaction,
        };
        addPayrollTransaction(newEntry);
        setTransactions(prev => [newEntry, ...prev].sort((a,b) => b.date.getTime() - a.date.getTime()));
        setNewTransaction(initialNewTransactionState); // Reset form
        toast({
            title: "Transaction Added",
            description: `A new ${newTransaction.type} transaction has been recorded for ${staffMember.name}.`
        });
    } else {
        toast({
            title: "Missing Information",
            description: "Please select a staff member and enter an amount.",
            variant: "destructive",
        })
    }
  }

  const runningBalances = React.useMemo(() => {
    const balances = new Map<string, number>();
    const allAttendance = loadAttendance();
    const sortedTransactions = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());

    staffData.forEach(staff => {
        // Start with total earned salary
        const totalMilliseconds = allAttendance
            .filter(a => a.staffId === staff.id && a.clockOut)
            .reduce((acc, a) => acc + differenceInMilliseconds(a.clockOut!, a.clockIn), 0);
        const totalHours = totalMilliseconds / (1000 * 60 * 60);
        let balance = totalHours * staff.hourlyRate;
        
        // Adjust for payroll transactions
        sortedTransactions.forEach(txn => {
            if (txn.staffId === staff.id) {
                 if (txn.type === 'Overtime') {
                    balance += txn.amount;
                } else if (['Salary', 'Payment', 'Advance', 'Deduction'].includes(txn.type)) {
                    balance -= txn.amount;
                }
            }
        });
        balances.set(staff.id, balance);
    });

    return balances;
  }, [transactions]);
  

  const filteredTransactions = selectedStaffId ? transactions.filter(t => t.staffId === selectedStaffId) : transactions;

  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>New Staff Transaction</CardTitle>
                <CardDescription>Record a salary payment, advance, or other transaction for a staff member.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="staffId">Staff Member</Label>
                        <Select value={newTransaction.staffId} onValueChange={(val: string) => setNewTransaction(p => ({...p, staffId: val}))}>
                            <SelectTrigger id="staffId"><SelectValue placeholder="Select Staff" /></SelectTrigger>
                            <SelectContent>
                                {staffData.map(staff => (
                                    <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label>Transaction Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal", !newTransaction.date && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {newTransaction.date ? format(newTransaction.date, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={newTransaction.date} onSelect={(d) => setNewTransaction(p => ({...p, date: d!}))} initialFocus />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="type">Transaction Type</Label>
                        <Select value={newTransaction.type} onValueChange={(val: PayrollTransaction['type']) => setNewTransaction(p => ({...p, type: val}))}>
                            <SelectTrigger id="type"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Salary">Salary</SelectItem>
                                <SelectItem value="Advance">Advance</SelectItem>
                                <SelectItem value="Payment">Payment (to Staff)</SelectItem>
                                <SelectItem value="Overtime">Overtime</SelectItem>
                                <SelectItem value="Deduction">Deduction</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" type="number" value={newTransaction.amount || ''} onChange={handleAmountChange} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="description">Description / Notes</Label>
                        <Textarea id="description" placeholder="e.g., Salary for May, Advance for personal reasons" value={newTransaction.description} onChange={handleInputChange} />
                    </div>
                     <div className="lg:col-span-3 flex justify-end">
                        <Button type="submit">Add Transaction</Button>
                    </div>
                </form>
            </CardContent>
        </Card>

        {selectedStaffId && (
            <Card>
                <CardHeader>
                    <CardTitle>Salary Summary: {staffData.find(s=> s.id === selectedStaffId)?.name}</CardTitle>
                    <CardDescription>Based on attendance records and payroll transactions.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Earned Salary</p>
                        <p className="text-2xl font-bold">₹{salarySummary.earnedSalary.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                        <p className="text-xs text-muted-foreground">({salarySummary.totalHours.toFixed(2)} hours)</p>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Paid</p>
                        <p className="text-2xl font-bold text-green-600">₹{salarySummary.totalPayments.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                        <p className="text-xs text-muted-foreground">(Advances, Salary, Payments)</p>
                    </div>
                    <div className="p-4 bg-primary/10 rounded-lg">
                        <p className="text-sm text-primary">Pending Balance</p>
                        <p className="text-2xl font-bold text-primary">₹{salarySummary.pendingBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                        <p className="text-xs text-muted-foreground">Amount to be paid</p>
                    </div>
                </CardContent>
            </Card>
        )}

        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Staff Payroll Ledger</CardTitle>
                        <CardDescription>Log of all financial transactions with staff.</CardDescription>
                    </div>
                    <div className="mt-4 sm:mt-0 flex items-center gap-4">
                        <Label htmlFor="staffFilter" className="shrink-0">Filter by Staff</Label>
                         <Select value={selectedStaffId || 'all'} onValueChange={(val) => setSelectedStaffId(val === 'all' ? null : val)}>
                            <SelectTrigger id="staffFilter" className="w-[200px]"><SelectValue placeholder="All Staff" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Staff</SelectItem>
                                {staffData.map(staff => (
                                    <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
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
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Net Balance</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredTransactions.sort((a, b) => b.date.getTime() - a.date.getTime()).map((txn) => {
                       const isDebit = txn.type === 'Advance' || txn.type === 'Deduction' || txn.type === 'Payment' || txn.type === 'Salary';
                       const balance = runningBalances.get(txn.staffId) ?? 0;
                       return (
                            <TableRow key={txn.id}>
                                <TableCell>{format(txn.date, "dd/MM/yyyy")}</TableCell>
                                <TableCell className="font-medium">{txn.staffName}</TableCell>
                                <TableCell>
                                    <Badge variant={isDebit ? 'destructive' : 'secondary'}>{txn.type}</Badge>
                                </TableCell>
                                <TableCell>{txn.description}</TableCell>
                                <TableCell className={`text-right font-medium flex items-center justify-end gap-1 ${isDebit ? 'text-red-500' : 'text-green-500'}`}>
                                    {isDebit ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                                    ₹{txn.amount.toLocaleString('en-IN')}
                                </TableCell>
                                <TableCell className={`text-right font-bold ${balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    ₹{Math.abs(balance).toLocaleString('en-IN', { maximumFractionDigits: 2 })} {balance < 0 ? 'Payable' : 'Due'}
                                </TableCell>
                            </TableRow>
                       )
                    })}
                </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  )
}
