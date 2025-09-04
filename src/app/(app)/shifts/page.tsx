
"use client";

import React from "react";
import { useForm, useWatch, useFormContext, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, Fuel, IndianRupee, PlusCircle, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { staffData, nozzleData, customerData } from "@/lib/data";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/auth-context";
import { useRates } from "@/context/rates-context";

const nozzleReadingSchema = z.object({
    nozzleId: z.string().min(1, "Nozzle is required."),
    fuelType: z.enum(["Petrol", "Diesel"]),
    openingReading: z.coerce.number().min(0),
    closingReading: z.coerce.number().min(0),
    rate: z.coerce.number().min(0),
}).refine(data => data.closingReading >= data.openingReading, {
    message: "Closing must be >= opening.",
    path: ["closingReading"],
});

const creditSaleSchema = z.object({
    billNumber: z.string().min(1, "Bill No. is required."),
    customerName: z.string().min(1, "Customer is required."),
    vehicleNumber: z.string().optional(),
    quantity: z.coerce.number().optional(),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
});

const expenseSchema = z.object({
    description: z.string().min(1, "Description is required."),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
});

const paymentSchema = z.object({
    description: z.string().min(1, "Description is required."),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
});

const formSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  shift: z.enum(["Morning", "Evening", "Night"]),
  staffName: z.string().min(1, { message: "Staff name is required." }),
  nozzleReadings: z.array(nozzleReadingSchema).min(1, "At least one nozzle reading is required."),
  card: z.coerce.number().optional().default(0),
  upi: z.coerce.number().optional().default(0),
  creditSales: z.array(creditSaleSchema).optional(),
  expenses: z.array(expenseSchema).optional(),
  payments: z.array(paymentSchema).optional(),
  cashDeposit: z.coerce.number().optional().default(0),
  notes: z.object({
    n2000: z.coerce.number().optional().default(0),
    n500: z.coerce.number().optional().default(0),
    n200: z.coerce.number().optional().default(0),
    n100: z.coerce.number().optional().default(0),
    n50: z.coerce.number().optional().default(0),
    n20: z.coerce.number().optional().default(0),
    n10: z.coerce.number().optional().default(0),
    coins: z.coerce.number().optional().default(0),
  }).optional(),
});


function ShiftFormContents() {
    const { control, setValue, trigger } = useFormContext<z.infer<typeof formSchema>>();
    const { user } = useAuth();
    const { rates } = useRates();
    const isAdmin = user?.role === 'Admin';
    
    const { fields: nozzleFields, append: appendNozzle, remove: removeNozzle } = useFieldArray({
        control,
        name: "nozzleReadings",
    });

     const { fields: expenseFields, append: appendExpense, remove: removeExpense } = useFieldArray({
        control,
        name: "expenses",
    });

     const { fields: paymentFields, append: appendPayment, remove: removePayment } = useFieldArray({
        control,
        name: "payments",
    });

    const { fields: creditFields, append: appendCredit, remove: removeCredit } = useFieldArray({
        control,
        name: "creditSales",
    });

    const formValues = useWatch({ control });

    // --- CALCULATIONS ---
    const { petrolLitresSold, petrolAmount, dieselLitresSold, dieselAmount } = React.useMemo(() => {
        return formValues.nozzleReadings?.reduce((acc, reading) => {
            const sold = (reading.closingReading || 0) - (reading.openingReading || 0);
            if (sold > 0) {
                const amount = sold * (reading.rate || 0);
                if (reading.fuelType === 'Petrol') {
                    acc.petrolLitresSold += sold;
                    acc.petrolAmount += amount;
                } else if (reading.fuelType === 'Diesel') {
                    acc.dieselLitresSold += sold;
                    acc.dieselAmount += amount;
                }
            }
            return acc;
        }, { petrolLitresSold: 0, petrolAmount: 0, dieselLitresSold: 0, dieselAmount: 0 }) || { petrolLitresSold: 0, petrolAmount: 0, dieselLitresSold: 0, dieselAmount: 0 };
    }, [formValues.nozzleReadings]);
    
    const totalSales = petrolAmount + dieselAmount;
    const cashDeposit = formValues.cashDeposit || 0;
    
    // Gross Receivable
    const grossReceivable = totalSales + cashDeposit;

    // Deductions
    const cardAmount = formValues.card || 0;
    const upiAmount = formValues.upi || 0;
    const totalCredit = React.useMemo(() => formValues.creditSales?.reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0, [formValues.creditSales]);
    const totalExpenses = React.useMemo(() => formValues.expenses?.reduce((acc, expense) => acc + (expense.amount || 0), 0) || 0, [formValues.expenses]);
    const totalPayments = React.useMemo(() => formValues.payments?.reduce((acc, payment) => acc + (payment.amount || 0), 0) || 0, [formValues.payments]);
    
    // Step-by-step deduction for display
    const afterCard = grossReceivable - cardAmount;
    const afterUpi = afterCard - upiAmount;
    const afterCredit = afterUpi - totalCredit;
    const afterExpenses = afterCredit - totalExpenses;
    
    // Expected Cash
    const expectedCash = afterExpenses - totalPayments;
    
    // Actual Cash
    const notes = formValues.notes || {};
    const actualCash = React.useMemo(() => (notes.n2000 * 2000) + (notes.n500 * 500) + (notes.n200 * 200) + (notes.n100 * 100) + (notes.n50 * 50) + (notes.n20 * 20) + (notes.n10 * 10) + (notes.coins || 0), [notes]);
    
    // Short / Excess
    const difference = expectedCash - actualCash;


    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Shift Details</CardTitle>
                    <CardDescription>
                        Select your name, shift and date. These are typically set by the admin.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-6">
                     <FormField
                        control={control}
                        name="date"
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>Shift Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    disabled={!isAdmin}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    defaultMonth={field.value}
                                    disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={control}
                        name="shift"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Shift</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!isAdmin}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a shift" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Morning">Morning</SelectItem>
                                    <SelectItem value="Evening">Evening</SelectItem>
                                    <SelectItem value="Night">Night</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="staffName"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Staff Member</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!isAdmin}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select staff member" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {staffData.map(staff => (
                                        <SelectItem key={staff.id} value={staff.name}>{staff.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Meter Readings</CardTitle>
                    <CardDescription>Enter the opening and closing meter readings for each nozzle.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {nozzleFields.map((field, index) => {
                            return (
                                <div key={field.id} className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 border rounded-lg relative">
                                    <div className="sm:col-span-1">
                                        <Label>Nozzle</Label>
                                        <Input value={`${field.nozzleId} (${field.fuelType})`} disabled className="mt-2" />
                                    </div>
                                    <FormField
                                        control={control}
                                        name={`nozzleReadings.${index}.openingReading`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Opening</FormLabel>
                                                <FormControl><Input type="number" {...field} disabled={!isAdmin} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                <FormField
                                        control={control}
                                        name={`nozzleReadings.${index}.closingReading`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Closing</FormLabel>
                                                <FormControl><Input type="number" {...field} placeholder="Enter closing" /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={control}
                                        name={`nozzleReadings.${index}.rate`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Rate</FormLabel>
                                                <FormControl><Input type="number" {...field} disabled /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )
                        })}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Other Collections</CardTitle>
                        <CardDescription>Enter amounts for non-cash payments like Card and UPI.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField control={control} name="card" render={({ field }) => (
                            <FormItem><FormLabel>Card Collected</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={control} name="upi" render={({ field }) => (
                             <FormItem><FormLabel>UPI Collected</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Cash Details</CardTitle>
                        <CardDescription>Enter the count of each note denomination.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={control} name="notes.n2000" render={({ field }) => (
                                <FormItem><FormLabel>₹2000</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={control} name="notes.n500" render={({ field }) => (
                                <FormItem><FormLabel>₹500</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                             <FormField control={control} name="notes.n200" render={({ field }) => (
                                <FormItem><FormLabel>₹200</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={control} name="notes.n100" render={({ field }) => (
                                <FormItem><FormLabel>₹100</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={control} name="notes.n50" render={({ field }) => (
                                <FormItem><FormLabel>₹50</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={control} name="notes.n20" render={({ field }) => (
                                <FormItem><FormLabel>₹20</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                             <FormField control={control} name="notes.n10" render={({ field }) => (
                                <FormItem><FormLabel>₹10</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl></FormItem>
                            )} />
                            <FormField control={control} name="notes.coins" render={({ field }) => (
                                <FormItem><FormLabel>Coins</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl></FormItem>
                            )} />
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="text-muted-foreground text-sm">Total Cash</span>
                            <span className="font-bold">₹{actualCash.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Credit Sales</CardTitle>
                    <CardDescription>Log any sales made on credit during your shift.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {creditFields.map((field, index) => (
                             <div key={field.id} className="grid grid-cols-1 sm:grid-cols-5 gap-4 p-4 border rounded-lg">
                                <FormField
                                    control={control}
                                    name={`creditSales.${index}.billNumber`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Bill No.</FormLabel>
                                            <FormControl><Input placeholder="e.g., #12345" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                 <FormField
                                    control={control}
                                    name={`creditSales.${index}.customerName`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Customer</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {customerData.map(c => (
                                                        <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={control}
                                    name={`creditSales.${index}.vehicleNumber`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Vehicle No.</FormLabel>
                                            <FormControl><Input placeholder="e.g., MH01AB1234" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={control}
                                    name={`creditSales.${index}.quantity`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Quantity (L)</FormLabel>
                                            <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex items-end gap-2">
                                <FormField
                                    control={control}
                                    name={`creditSales.${index}.amount`}
                                    render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel>Amount</FormLabel>
                                            <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                    <Button type="button" variant="destructive" size="icon" onClick={() => removeCredit(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        className="mt-4"
                        onClick={() => appendCredit({ billNumber: '', customerName: '', vehicleNumber: '', quantity: 0, amount: 0 })}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Credit Sale
                    </Button>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Expenses</CardTitle>
                    <CardDescription>Log any expenses paid out during your shift.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {expenseFields.map((field, index) => (
                             <div key={field.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <FormField
                                    control={control}
                                    name={`expenses.${index}.description`}
                                    render={({ field }) => (
                                        <FormItem className="sm:col-span-2">
                                            <FormLabel>Description</FormLabel>
                                            <FormControl><Input placeholder="e.g., Office supplies" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex items-end gap-2">
                                <FormField
                                    control={control}
                                    name={`expenses.${index}.amount`}
                                    render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel>Amount</FormLabel>
                                            <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                    <Button type="button" variant="destructive" size="icon" onClick={() => removeExpense(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        className="mt-4"
                        onClick={() => appendExpense({ description: '', amount: 0 })}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
                    </Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Deposits &amp; Payments</CardTitle>
                    <CardDescription>Log cash deposits and other payments made.</CardDescription>
                </CardHeader>
                <CardContent>
                    <FormField control={control} name="cashDeposit" render={({ field }) => (
                        <FormItem className="mb-6"><FormLabel>Cash Deposit (Inflow)</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    
                    <Label>Other Payments (Outflow)</Label>
                    <div className="space-y-4 mt-2">
                        {paymentFields.map((field, index) => (
                             <div key={field.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <FormField
                                    control={control}
                                    name={`payments.${index}.description`}
                                    render={({ field }) => (
                                        <FormItem className="sm:col-span-2">
                                            <FormLabel className="sr-only">Description</FormLabel>
                                            <FormControl><Input placeholder="e.g., Supplier payment" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex items-end gap-2">
                                <FormField
                                    control={control}
                                    name={`payments.${index}.amount`}
                                    render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel className="sr-only">Amount</FormLabel>
                                            <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                    <Button type="button" variant="destructive" size="icon" onClick={() => removePayment(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        className="mt-4"
                        onClick={() => appendPayment({ description: '', amount: 0 })}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Payment
                    </Button>
                </CardContent>
            </Card>

          </div>
          <div className="space-y-6">
            <Card className="sticky top-20">
                <CardHeader>
                    <CardTitle>Shift Summary</CardTitle>
                    <CardDescription>A real-time summary of this shift's performance.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Petrol Sales ({petrolLitresSold.toFixed(2)} L)</span>
                        <span className="font-medium">₹{petrolAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Diesel Sales ({dieselLitresSold.toFixed(2)} L)</span>
                         <span className="font-medium">₹{dieselAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    
                    <Separator className="my-2" />

                    <div className="flex justify-between font-semibold">
                        <span >Total Sales</span>
                        <span>₹{totalSales.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Cash Deposit</span>
                         <span className="font-medium text-green-500">+ ₹{cashDeposit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                    <Separator className="my-2" />

                    <div className="flex justify-between font-semibold text-base">
                        <span >Gross Receivable</span>
                        <span>₹{grossReceivable.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                    <Separator className="my-2" />
                    
                    {/* Step-by-step deductions */}
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Card Sales</span>
                        <span className="text-red-500">- ₹{cardAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <div className="flex justify-end text-muted-foreground pr-1">
                        <span className="text-xs">₹{afterCard.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                     <div className="flex justify-between">
                        <span className="text-muted-foreground">UPI Sales</span>
                        <span className="text-red-500">- ₹{upiAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <div className="flex justify-end text-muted-foreground pr-1">
                        <span className="text-xs">₹{afterUpi.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Credit Sales</span>
                        <span className="text-red-500">- ₹{totalCredit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <div className="flex justify-end text-muted-foreground pr-1">
                        <span className="text-xs">₹{afterCredit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Expenses</span>
                        <span className="text-red-500">- ₹{totalExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <div className="flex justify-end text-muted-foreground pr-1">
                        <span className="text-xs">₹{afterExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Payments</span>
                        <span className="text-red-500">- ₹{totalPayments.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    
                    <Separator className="my-2" />

                     <div className="flex justify-between font-medium text-base">
                        <span>Expected Cash</span>
                        <span>₹{expectedCash.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Actual Cash Counted</span>
                        <span>₹{actualCash.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>

                    <Separator className="my-2" />

                    <div className="flex justify-between font-bold text-lg">
                        <span className={cn(difference !== 0 && (difference > 0 ? "text-destructive" : "text-green-500"))}>
                            Short / Excess
                        </span>
                        <span className={cn(difference !== 0 && (difference > 0 ? "text-destructive" : "text-green-500"))}>
                          {difference.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </span>
                    </div>

                </CardContent>
                <CardFooter>
                     <Button type="submit" className="w-full">Submit Shift Entry</Button>
                </CardFooter>
            </Card>
          </div>
        </div>
    )
}

export default function ShiftPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const { rates } = useRates();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            shift: "Morning",
            staffName: user?.role === 'Admin' ? staffData[0].name : user?.name,
            date: new Date(),
            nozzleReadings: nozzleData.map(n => ({
                nozzleId: n.id,
                fuelType: n.fuelType,
                openingReading: 12345.67, // Example opening reading
                closingReading: 0,
                rate: n.fuelType === 'Petrol' ? rates.petrol : rates.diesel,
            })),
            card: 0,
            upi: 0,
            creditSales: [],
            expenses: [],
            payments: [],
            cashDeposit: 0,
            notes: {
                n2000: 0,
                n500: 0,
                n200: 0,
                n100: 0,
                n50: 0,
                n20: 0,
                n10: 0,
                coins: 0,
            }
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        console.log(values);
        toast({
            title: "Shift Entry Submitted",
            description: "The shift details have been successfully recorded.",
        })
    }

  return (
     <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <ShiftFormContents />
      </form>
    </Form>
  )
}
