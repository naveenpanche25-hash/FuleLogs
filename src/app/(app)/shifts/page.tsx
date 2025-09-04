
"use client";

import { useForm, useWatch, useFormContext } from "react-hook-form";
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
import { CalendarIcon, Fuel,IndianRupee } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { staffData, nozzleData } from "@/lib/data";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  shift: z.enum(["Morning", "Evening", "Night"]),
  staffName: z.string().min(1, { message: "Staff name is required." }),
  nozzleId: z.string().min(1, { message: "Nozzle is required." }),
  openingReading: z.coerce.number().min(0, "Opening reading is required."),
  closingReading: z.coerce.number().min(0, "Closing reading is required."),
  rate: z.coerce.number().min(1, "Rate is required."),
  cash: z.coerce.number().optional().default(0),
  card: z.coerce.number().optional().default(0),
  upi: z.coerce.number().optional().default(0),
  credit: z.coerce.number().optional().default(0),
  expenses: z.coerce.number().optional().default(0),
}).refine(data => data.closingReading >= data.openingReading, {
    message: "Closing reading must be greater than or equal to opening reading.",
    path: ["closingReading"],
});


function ShiftFormContents() {
    const { control } = useFormContext<z.infer<typeof formSchema>>();
    
    const openingReading = useWatch({ control, name: "openingReading" }) || 0;
    const closingReading = useWatch({ control, name: "closingReading" }) || 0;
    const rate = useWatch({ control, name: "rate" }) || 0;

    const litresSold = closingReading > 0 ? closingReading - openingReading : 0;
    const totalAmount = litresSold * rate;

    const cash = useWatch({ control, name: "cash" }) || 0;
    const card = useWatch({ control, name: "card" }) || 0;
    const upi = useWatch({ control, name: "upi" }) || 0;
    const credit = useWatch({ control, name: "credit" }) || 0;
    const expenses = useWatch({ control, name: "expenses" }) || 0;

    const totalCollection = cash + card + upi + credit;
    const difference = totalAmount - totalCollection;
    const finalBalance = totalCollection - expenses;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Your Shift Details</CardTitle>
                    <CardDescription>
                        These details are set by the admin. Your task is to enter the closing reading and payment collections.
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
                                    disabled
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
                                    disabled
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
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled>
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
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled>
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
                    <FormField
                        control={control}
                        name="nozzleId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Nozzle</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a nozzle" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {nozzleData.map(nozzle => (
                                        <SelectItem key={nozzle.id} value={nozzle.id}>{nozzle.id} ({nozzle.fuelType})</SelectItem>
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
                    <CardTitle>Meter Readings & Sales</CardTitle>
                    <CardDescription>Enter the closing meter reading for your nozzle.</CardDescription>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FormField
                      control={control}
                      name="openingReading"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Opening Reading</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} disabled />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField
                      control={control}
                      name="closingReading"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Closing Reading</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} placeholder="Enter closing reading" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <div className="space-y-2">
                        <FormLabel>Litres Sold</FormLabel>
                        <div className="flex items-center justify-between rounded-md border border-input bg-muted px-3 py-2 text-sm">
                           <span>{litresSold.toFixed(2)} L</span> <Fuel className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                     <FormField
                      control={control}
                      name="rate"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Rate</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} disabled />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </CardContent>
            </Card>

            <Card>
                 <CardHeader>
                    <CardTitle>Collections & Expenses</CardTitle>
                    <CardDescription>Enter the total amount collected for each payment type and any expenses.</CardDescription>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FormField
                      control={control}
                      name="cash"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cash Collected</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField
                      control={control}
                      name="card"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Card Collected</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField
                      control={control}
                      name="upi"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>UPI Collected</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField
                      control={control}
                      name="credit"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Credit Sale</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField
                      control={control}
                      name="expenses"
                      render={({ field }) => (
                        <FormItem>
                            <FormLabel>Expenses</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="sticky top-20">
                <CardHeader>
                    <CardTitle>Shift Summary</CardTitle>
                    <CardDescription>A real-time summary of this shift's performance.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Sales Amount</span>
                        <span className="font-bold text-lg">₹{totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Collections</span>
                        <span>₹{totalCollection.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center font-medium">
                        <span className={cn(difference !== 0 && "text-destructive font-bold")}>Difference</span>
                        <span className={cn(difference !== 0 && "text-destructive font-bold")}>₹{difference.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                     <Separator />
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Expenses</span>
                        <span>- ₹{expenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                    </div>
                    <div className="flex justify-between items-center text-xl font-bold">
                        <span>Net Balance</span>
                        <span>₹{finalBalance.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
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
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            shift: "Morning",
            staffName: staffData[0].name,
            nozzleId: nozzleData[0].id,
            date: new Date(),
            // In a real app, these would be dynamic and set by the admin
            openingReading: 12345.67, 
            rate: 103.50,
            closingReading: 0,
            cash: 0,
            card: 0,
            upi: 0,
            credit: 0,
            expenses: 0,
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
