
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
import { staffData, nozzleData, customerData, oilData, addShiftReport, ShiftReport, calculateVolumeFromDip, Tanks, creditSaleSchema, addCreditEntries, Credit, depositSchema, creditData as initialCreditData } from "@/lib/data";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/auth-context";
import { useRates } from "@/context/rates-context";
import { useRouter } from "next/navigation";
import { useTanks } from "@/context/tanks-context";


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

const expenseSchema = z.object({
    description: z.string().min(1, "Description is required."),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
});

const paymentSchema = z.object({
    description: z.string().min(1, "Description is required."),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
});

const oilSaleSchema = z.object({
    productId: z.string().min(1, "Product is required."),
    quantity: z.coerce.number().min(1, "Qty must be > 0"),
    rate: z.coerce.number(),
    amount: z.coerce.number(),
    paymentMode: z.enum(["Cash", "Credit"]),
    customerName: z.string().optional(),
}).refine(data => {
    if (data.paymentMode === 'Credit') {
        return !!data.customerName;
    }
    return true;
}, {
    message: "Customer is required for credit sales.",
    path: ["customerName"],
});


const formSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  shift: z.enum(["Morning", "Evening", "Night"]),
  staffName: z.string().min(1, { message: "Staff name is required." }),
  nozzleReadings: z.array(nozzleReadingSchema).min(1, "At least one nozzle reading is required."),
  testing: z.object({
    petrol: z.coerce.number().optional().default(0),
    diesel: z.coerce.number().optional().default(0),
  }).optional(),
  oilSales: z.array(oilSaleSchema).optional(),
  deposits: z.array(depositSchema).optional(),
  card: z.coerce.number().optional().default(0),
  upi: z.coerce.number().optional().default(0),
  creditSales: z.array(creditSaleSchema).optional(),
  expenses: z.array(expenseSchema).optional(),
  payments: z.array(paymentSchema).optional(),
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
    const { control, setValue, trigger, getValues } = useFormContext<z.infer<typeof formSchema>>();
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
    
    const { fields: oilFields, append: appendOil, remove: removeOil } = useFieldArray({
        control,
        name: "oilSales",
    });

    const { fields: depositFields, append: appendDeposit, remove: removeDeposit } = useFieldArray({
        control,
        name: "deposits",
    });

    const formValues = useWatch({ control });

    // --- CALCULATIONS ---
    const { petrolAmount, dieselAmount, petrolLitres, dieselLitres } = React.useMemo(() => {
        return formValues.nozzleReadings?.reduce((acc, reading) => {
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
        }, { petrolAmount: 0, dieselAmount: 0, petrolLitres: 0, dieselLitres: 0 }) || { petrolAmount: 0, dieselAmount: 0, petrolLitres: 0, dieselLitres: 0 };
    }, [formValues.nozzleReadings]);

    const petrolTestingValue = (formValues.testing?.petrol || 0) * rates.petrol;
    const dieselTestingValue = (formValues.testing?.diesel || 0) * rates.diesel;
    const totalTestingValue = petrolTestingValue + dieselTestingValue;

    const oilCashSales = React.useMemo(() => formValues.oilSales?.filter(s => s.paymentMode === 'Cash').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0, [formValues.oilSales]);
    const oilCreditSales = React.useMemo(() => formValues.oilSales?.filter(s => s.paymentMode === 'Credit').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0, [formValues.oilSales]);
    
    const cashDeposit = React.useMemo(() => {
        return formValues.deposits?.reduce((acc, deposit) => {
            const amount = Number(deposit.amount) || 0;
            return acc + amount;
        }, 0) || 0;
    }, [formValues.deposits]);
    
    const totalSales = petrolAmount + dieselAmount + oilCashSales - totalTestingValue;
    const grossReceivable = totalSales + cashDeposit;

    const cardAmount = formValues.card || 0;
    const upiAmount = formValues.upi || 0;
    const fuelCreditSales = React.useMemo(() => formValues.creditSales?.reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0, [formValues.creditSales]);
    const totalCredit = fuelCreditSales + oilCreditSales;
    const totalExpenses = React.useMemo(() => formValues.expenses?.reduce((acc, expense) => acc + (expense.amount || 0), 0) || 0, [formValues.expenses]);
    const totalPayments = React.useMemo(() => formValues.payments?.reduce((acc, payment) => acc + (payment.amount || 0), 0) || 0, [formValues.payments]);
    
    const expectedCash = grossReceivable - cardAmount - upiAmount - totalCredit - totalExpenses - totalPayments;
    
    const notes = formValues.notes || {};
    const actualCash = React.useMemo(() => {
        const noteValues = [
            (notes.n2000 || 0) * 2000,
            (notes.n500 || 0) * 500,
            (notes.n200 || 0) * 200,
            (notes.n100 || 0) * 100,
            (notes.n50 || 0) * 50,
            (notes.n20 || 0) * 20,
            (notes.n10 || 0) * 10,
            (Number(notes.coins) || 0)
        ];
        return noteValues.reduce((sum, value) => sum + value, 0);
    }, [notes]);
    
    const difference = actualCash - expectedCash;


    return (
        <>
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
                                const opening = formValues.nozzleReadings?.[index]?.openingReading || 0;
                                const closing = formValues.nozzleReadings?.[index]?.closingReading || 0;
                                const litresSold = closing > opening ? closing - opening : 0;
                                return (
                                    <div key={field.id} className="grid grid-cols-1 sm:grid-cols-5 gap-4 p-4 border rounded-lg relative items-end">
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
                                        <div className="space-y-2">
                                            <Label>Litres Sold</Label>
                                            <Input type="text" value={litresSold.toFixed(2)} disabled />
                                        </div>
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

                <Card>
                    <CardHeader>
                        <CardTitle>Fuel Testing</CardTitle>
                        <CardDescription>Enter the quantity of fuel used for testing in Litres.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <FormField
                            control={control}
                            name="testing.petrol"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Petrol Testing (L)</FormLabel>
                                    <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name="testing.diesel"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Diesel Testing (L)</FormLabel>
                                    <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Oil & Lubricant Sales</CardTitle>
                        <CardDescription>Log any oil products sold during the shift.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {oilFields.map((field, index) => {
                                return (
                                    <div key={field.id} className="grid grid-cols-1 sm:grid-cols-6 gap-4 p-4 border rounded-lg">
                                        <FormField
                                            control={control}
                                            name={`oilSales.${index}.productId`}
                                            render={({ field: formField }) => (
                                                <FormItem className="sm:col-span-2">
                                                    <FormLabel>Product</FormLabel>
                                                    <Select onValueChange={(value) => {
                                                        const product = oilData.find(p => p.id === value);
                                                        if (product) {
                                                            setValue(`oilSales.${index}.rate`, product.mrp);
                                                            const qty = getValues(`oilSales.${index}.quantity`) || 0;
                                                            setValue(`oilSales.${index}.amount`, qty * product.mrp);
                                                        }
                                                        formField.onChange(value);
                                                    }} defaultValue={formField.value}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            {oilData.map(p => (
                                                                <SelectItem key={p.id} value={p.id}>{p.brand} - {p.name}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={control}
                                            name={`oilSales.${index}.quantity`}
                                            render={({ field: formField }) => (
                                                <FormItem>
                                                    <FormLabel>Qty</FormLabel>
                                                    <FormControl><Input type="number" {...formField} onChange={(e) => {
                                                        const qty = parseInt(e.target.value, 10) || 0;
                                                        const rate = getValues(`oilSales.${index}.rate`) || 0;
                                                        setValue(`oilSales.${index}.amount`, qty * rate);
                                                        formField.onChange(qty);
                                                    }} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={control}
                                            name={`oilSales.${index}.paymentMode`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Payment</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Mode" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="Cash">Cash</SelectItem>
                                                            <SelectItem value="Credit">Credit</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={control}
                                            name={`oilSales.${index}.customerName`}
                                            render={({ field }) => (
                                                <FormItem className={getValues(`oilSales.${index}.paymentMode`) !== 'Credit' ? 'hidden' : ''}>
                                                    <FormLabel>Customer</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            {customerData.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="flex items-end gap-2">
                                            <FormField
                                                control={control}
                                                name={`oilSales.${index}.amount`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel>Amount</FormLabel>
                                                        <FormControl><Input type="number" {...field} disabled /></FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button type="button" variant="destructive" size="icon" onClick={() => removeOil(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        <Button 
                            type="button" 
                            variant="outline" 
                            size="sm" 
                            className="mt-4"
                            onClick={() => appendOil({ productId: '', quantity: 1, rate: 0, amount: 0, paymentMode: 'Cash' })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Oil Sale
                        </Button>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Cash Deposits</CardTitle>
                        <CardDescription>Log any cash received, either from credit customers or other general sources.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {depositFields.map((field, index) => (
                                <div key={field.id} className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 border rounded-lg">
                                    <FormField
                                        control={control}
                                        name={`deposits.${index}.type`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Deposit Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Customer">Customer</SelectItem>
                                                        <SelectItem value="General">General</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    {getValues(`deposits.${index}.type`) === 'Customer' ? (
                                        <FormField
                                            control={control}
                                            name={`deposits.${index}.customerName`}
                                            render={({ field }) => (
                                                <FormItem className="sm:col-span-2">
                                                    <FormLabel>Customer Name</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger><SelectValue placeholder="Select Customer" /></SelectTrigger>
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
                                    ) : (
                                         <FormField
                                            control={control}
                                            name={`deposits.${index}.description`}
                                            render={({ field }) => (
                                                <FormItem className="sm:col-span-2">
                                                    <FormLabel>Description</FormLabel>
                                                    <FormControl><Input placeholder="e.g., Scrap sale" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    )}

                                    <div className="flex items-end gap-2">
                                        <FormField
                                            control={control}
                                            name={`deposits.${index}.amount`}
                                            render={({ field }) => (
                                                <FormItem className="flex-1">
                                                    <FormLabel>Amount</FormLabel>
                                                    <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <Button type="button" variant="destructive" size="icon" onClick={() => removeDeposit(index)}>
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
                            onClick={() => appendDeposit({ type: 'Customer', amount: 0 })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Deposit
                        </Button>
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
                        <CardTitle>Fuel Credit Sales</CardTitle>
                        <CardDescription>Log any fuel sales made on credit during your shift.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {creditFields.map((field, index) => (
                                <div key={field.id} className="grid grid-cols-1 sm:grid-cols-6 gap-4 p-4 border rounded-lg">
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
                                        name={`creditSales.${index}.fuelType`}
                                        render={({ field: formField }) => (
                                            <FormItem>
                                                <FormLabel>Fuel Type</FormLabel>
                                                <Select onValueChange={(value: 'Petrol' | 'Diesel') => {
                                                    const qty = getValues(`creditSales.${index}.quantity`) || 0;
                                                    const rate = value === 'Petrol' ? rates.petrol : rates.diesel;
                                                    setValue(`creditSales.${index}.amount`, qty * rate);
                                                    formField.onChange(value);
                                                }} defaultValue={formField.value}>
                                                    <FormControl><SelectTrigger><SelectValue placeholder="Select Fuel" /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Petrol">Petrol</SelectItem>
                                                        <SelectItem value="Diesel">Diesel</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={control}
                                        name={`creditSales.${index}.quantity`}
                                        render={({ field: formField }) => (
                                            <FormItem>
                                                <FormLabel>Quantity (L)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder="0.00" {...formField} onChange={(e) => {
                                                        const qty = parseFloat(e.target.value) || 0;
                                                        const fuelType = getValues(`creditSales.${index}.fuelType`);
                                                        if (fuelType) {
                                                            const rate = fuelType === 'Petrol' ? rates.petrol : rates.diesel;
                                                            setValue(`creditSales.${index}.amount`, qty * rate);
                                                        }
                                                        formField.onChange(qty);
                                                    }} />
                                                </FormControl>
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
                                                <FormControl><Input type="number" placeholder="0.00" {...field} readOnly /></FormControl>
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
                            onClick={() => appendCredit({ billNumber: '', customerName: '', vehicleNumber: '', fuelType: 'Diesel', quantity: 0, amount: 0 })}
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
                        <CardTitle>Payments</CardTitle>
                        <CardDescription>Log other payments made during the shift.</CardDescription>
                    </CardHeader>
                    <CardContent>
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
                        <div className="flex justify-between font-semibold">
                            <span>Total Litres Sold</span>
                            <span></span>
                        </div>
                        <div className="pl-4 border-l-2 border-dashed">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Petrol</span>
                                <span className="font-medium">{petrolLitres.toFixed(2)} L</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Diesel</span>
                                <span className="font-medium">{dieselLitres.toFixed(2)} L</span>
                            </div>
                        </div>

                        <Separator className="my-2" />

                        <div className="flex justify-between font-semibold text-base">
                            <span>Total Sales</span>
                            <span>₹{totalSales.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                        <div className="pl-4 border-l-2 border-dashed">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Petrol Sales</span>
                                <span className="font-medium">₹{petrolAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Diesel Sales</span>
                                <span className="font-medium">₹{dieselAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Oil Sales (Cash)</span>
                                <span className="font-medium">₹{oilCashSales.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Testing</span>
                                <span className="font-medium text-red-500">- ₹{totalTestingValue.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                            </div>
                        </div>
                        
                        <Separator className="my-2" />

                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Cash Deposit</span>
                            <span className="font-medium text-green-500">+ ₹{cashDeposit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>

                        <Separator className="my-2" />

                        <div className="flex justify-between font-semibold text-base">
                            <span>Gross Receivable</span>
                            <span>₹{grossReceivable.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>

                        <Separator className="my-2" />
                        
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Card Sales</span>
                            <span className="font-medium text-red-500">- ₹{cardAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">UPI Sales</span>
                            <span className="font-medium text-red-500">- ₹{upiAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Credit Sales</span>
                            <span className="font-medium text-red-500">- ₹{totalCredit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Expenses</span>
                            <span className="font-medium text-red-500">- ₹{totalExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Payments</span>
                            <span className="font-medium text-red-500">- ₹{totalPayments.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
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
                            <span className={cn(difference < 0 && "text-red-500", difference > 0 && "text-green-500")}>
                            {difference === 0 ? "Difference" : difference > 0 ? "Excess" : "Short"}
                            </span>
                            <span className={cn(difference < 0 && "text-red-500", difference > 0 && "text-green-500")}>
                            ₹{Math.abs(difference).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                            </span>
                        </div>

                    </CardContent>
                </Card>
            </div>
            </div>
        </>
    )
}

export default function ShiftPage() {
    const { toast } = useToast();
    const router = useRouter();
    const { user } = useAuth();
    const { rates } = useRates();
    const [creditData, setCreditData] = React.useState<Credit[]>([]);

    React.useEffect(() => {
        // Load existing credit data from localStorage to check for duplicate bill numbers
        const savedData = localStorage.getItem("fuellog_credits");
        if (savedData) {
            setCreditData(JSON.parse(savedData).map((c: any) => ({
                ...c,
                date: new Date(c.date),
            })));
        } else {
            setCreditData(initialCreditData);
        }
    }, []);

    const initialValues = React.useMemo(() => ({
        shift: "Morning" as const,
        staffName: user?.role === 'Admin' ? staffData[0].name : user?.name || '',
        date: new Date(),
        nozzleReadings: nozzleData.map(n => ({
            nozzleId: n.id,
            fuelType: n.fuelType,
            openingReading: 12345.67, // Example opening reading
            closingReading: 0,
            rate: n.fuelType === 'Petrol' ? rates.petrol : rates.diesel,
        })),
        testing: {
            petrol: 0,
            diesel: 0,
        },
        oilSales: [],
        deposits: [],
        card: 0,
        upi: 0,
        creditSales: [],
        expenses: [],
        payments: [],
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
    }), [user, rates]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: initialValues,
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        // --- Duplicate Bill Number Validation ---
        if (values.creditSales && values.creditSales.length > 0) {
            const existingBillNumbers = new Set(
                creditData.map(c => c.fuelType.startsWith('Bill #') ? c.fuelType.split(' - ')[0] : null).filter(Boolean)
            );
            
            const shiftBillNumbers = new Set();
            for (const sale of values.creditSales) {
                if (sale.billNumber) {
                     if (existingBillNumbers.has(sale.billNumber) || shiftBillNumbers.has(sale.billNumber)) {
                        toast({
                            title: "Duplicate Bill Number",
                            description: `The bill number "${sale.billNumber}" has already been used. Please enter a unique bill number.`,
                            variant: "destructive",
                        });
                        return; // Halt submission
                    }
                    shiftBillNumbers.add(sale.billNumber);
                }
            }
        }


        const petrolAmount = values.nozzleReadings?.filter(r => r.fuelType === 'Petrol').reduce((acc, r) => acc + (r.closingReading - r.openingReading) * r.rate, 0) || 0;
        const dieselAmount = values.nozzleReadings?.filter(r => r.fuelType === 'Diesel').reduce((acc, r) => acc + (r.closingReading - r.openingReading) * r.rate, 0) || 0;
        const oilCashSales = values.oilSales?.filter(s => s.paymentMode === 'Cash').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0;
        const totalTestingValue = (values.testing?.petrol || 0) * rates.petrol + (values.testing?.diesel || 0) * rates.diesel;
        const totalSales = petrolAmount + dieselAmount + oilCashSales - totalTestingValue;

        const report: ShiftReport = {
            ...values,
            totalSales,
            rates, // a snapshot of the rates at time of submission
        }
        
        addShiftReport(report);

        // Add credit sales and deposits to the main credit ledger
        const newCreditEntries: Credit[] = [];
        if (values.creditSales && values.creditSales.length > 0) {
            values.creditSales.forEach((sale, index) => {
                 newCreditEntries.push({
                    id: `c${Date.now()}${index}`,
                    date: values.date,
                    customer: sale.customerName,
                    phone: customerData.find(c => c.name === sale.customerName)?.phone,
                    fuelType: `Bill #${sale.billNumber} - ${sale.quantity}L ${sale.fuelType}`,
                    amount: sale.amount,
                    status: 'Unpaid',
                    type: 'Credit',
                });
            });
        }
        
        if (values.deposits && values.deposits.length > 0) {
            values.deposits.forEach((deposit, index) => {
                if (deposit.type === 'Customer' && deposit.customerName) {
                    newCreditEntries.push({
                        id: `p${Date.now()}${index}`,
                        date: values.date,
                        customer: deposit.customerName,
                        phone: customerData.find(c => c.name === deposit.customerName)?.phone,
                        fuelType: 'Payment Received',
                        amount: deposit.amount,
                        status: 'Paid', // This doesn't really apply but helps filter
                        type: 'Payment',
                    });
                }
            });
        }

        if (newCreditEntries.length > 0) {
            addCreditEntries(newCreditEntries);
        }
        
        toast({
            title: "Shift Entry Submitted",
            description: "The shift details have been successfully recorded.",
        });
        router.push('/reports/shift-summary');
    }

  return (
     <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <ShiftFormContents />
        <div className="flex justify-end gap-4 p-4 lg:p-0">
            <Button type="button" variant="outline" onClick={() => form.reset(initialValues)}>
                Reset Form
            </Button>
            <Button type="submit">
                Submit Shift Entry
            </Button>
        </div>
      </form>
    </Form>
  )
}
