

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
import { payrollData, addPayrollTransaction, PayrollTransaction, staffData } from "@/lib/data"
import { format } from "date-fns"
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
import { CalendarIcon } from "lucide-react";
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
        setTransactions(prev => [newEntry, ...prev]);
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

  const calculateBalance = (staffId: string): number => {
    return transactions
        .filter(t => t.staffId === staffId)
        .reduce((balance, t) => {
            if (t.type === 'Salary' || t.type === 'Overtime' || t.type === 'Payment') {
                return balance + t.amount;
            } else { // Advance or Deduction
                return balance - t.amount;
            }
        }, 0);
  }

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
                            <SelectTrigger id="staffFilter" className="w-[200px]"><SelectValue /></SelectTrigger>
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
                    <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredTransactions.sort((a, b) => b.date.getTime() - a.date.getTime()).map((txn) => {
                       const isDebit = txn.type === 'Advance' || txn.type === 'Deduction';
                       const balance = calculateBalance(txn.staffId);
                       return (
                            <TableRow key={txn.id}>
                                <TableCell>{format(txn.date, "dd/MM/yyyy")}</TableCell>
                                <TableCell className="font-medium">{txn.staffName}</TableCell>
                                <TableCell>
                                    <Badge variant={isDebit ? 'destructive' : 'secondary'}>{txn.type}</Badge>
                                </TableCell>
                                <TableCell>{txn.description}</TableCell>
                                <TableCell className={`text-right font-medium ${isDebit ? 'text-red-500' : 'text-green-500'}`}>
                                    {isDebit ? '-' : '+'}₹{txn.amount.toLocaleString('en-IN')}
                                </TableCell>
                                <TableCell className={`text-right font-bold ${balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    ₹{Math.abs(balance).toLocaleString('en-IN')} {balance < 0 ? 'Due' : 'Paid'}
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
