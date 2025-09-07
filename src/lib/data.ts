

import { z } from "zod";

export type Sale = {
  id: string;
  date: Date;
  shift: 'Morning' | 'Evening' | 'Night';
  staffName: string;
  fuelType: 'Petrol' | 'Diesel';
  litres: number;
  rate: number;
  amount: number;
  paymentMode: 'Cash' | 'Card' | 'UPI' | 'Credit';
};

const nozzleReadingSchema = z.object({
    nozzleId: z.string(),
    fuelType: z.enum(["Petrol", "Diesel"]),
    openingReading: z.coerce.number(),
    closingReading: z.coerce.number(),
    rate: z.coerce.number(),
});

export const creditSaleSchema = z.object({
    billNumber: z.string().optional(),
    customerName: z.string(),
    vehicleNumber: z.string().optional(),
    fuelType: z.enum(["Petrol", "Diesel"]),
    quantity: z.number(),
    amount: z.number(),
    isOilSale: z.boolean().optional(),
});


const expenseSchema = z.object({
    description: z.string(),
    amount: z.coerce.number(),
});

const paymentSchema = z.object({
    description: z.string(),
    amount: z.coerce.number(),
});

const oilSaleSchema = z.object({
    productId: z.string(),
    quantity: z.coerce.number(),
    rate: z.coerce.number(),
    amount: z.coerce.number(),
    paymentMode: z.enum(["Cash", "Credit"]),
    customerName: z.string().optional(),
});

export const depositSchema = z.object({
    type: z.enum(['Customer', 'General']),
    customerName: z.string().optional(),
    description: z.string().optional(),
    amount: z.coerce.number().min(1, "Amount must be > 0."),
}).refine(data => {
    if (data.type === 'Customer') return !!data.customerName;
    if (data.type === 'General') return !!data.description;
    return false;
}, {
    message: "Customer or description is required based on type.",
    path: ["customerName"], // You can point to a general path or a specific one
});


const shiftFormSchema = z.object({
  date: z.date(),
  shift: z.enum(["Morning", "Evening", "Night"]),
  staffName: z.string(),
  nozzleReadings: z.array(nozzleReadingSchema),
  testing: z.object({
    petrol: z.coerce.number().optional(),
    diesel: z.coerce.number().optional(),
  }).optional(),
  oilSales: z.array(oilSaleSchema).optional(),
  deposits: z.array(depositSchema).optional(),
  card: z.coerce.number().optional(),
  upi: z.coerce.number().optional(),
  creditSales: z.array(creditSaleSchema).optional(),
  expenses: z.array(expenseSchema).optional(),
  payments: z.array(paymentSchema).optional(),
  notes: z.object({
    n2000: z.coerce.number().optional(),
    n500: z.coerce.number().optional(),
    n200: z.coerce.number().optional(),
    n100: z.coerce.number().optional(),
    n50: z.coerce.number().optional(),
    n20: z.coerce.number().optional(),
    n10: z.coerce.number().optional(),
    coins: z.coerce.number().optional(),
  }).optional(),
});


export type ShiftReport = z.infer<typeof shiftFormSchema> & {
    totalSales: number;
    rates: { petrol: number, diesel: number };
}

export type Tank = {
    id: string;
    fuelType: 'Petrol' | 'Diesel';
    name: string;
    diameter: number;
    length: number;
    capacity: number;
    initialStock: number;
}

export type Tanks = {
    petrol: Tank[];
    diesel: Tank[];
}

export type DailyStock = {
    date: Date;
    petrol: { dip: number; stock: number };
    diesel: { dip: number; stock: number };
}

export const initialTankData: Tanks = {
  petrol: [{
    id: 'T1',
    fuelType: 'Petrol',
    name: 'Petrol Tank 1',
    diameter: 2000, // mm
    length: 5409, // mm
    capacity: 20000, // Litres
    initialStock: 10000, // Starting stock for calculations
  }],
  diesel: [{
    id: 'T2',
    fuelType: 'Diesel',
    name: 'Diesel Tank 1',
    diameter: 2660, // mm
    length: 6630, // mm
    capacity: 30000, // Litres
    initialStock: 15000, // Starting stock for calculations
  }],
};


export const calculateVolumeFromDip = (dipHeight: number, tank: Omit<Tank, 'id' | 'name' | 'fuelType' | 'initialStock'>): number => {
    if (dipHeight <= 0) return 0;
    if (dipHeight >= tank.diameter) return tank.capacity;

    const h = dipHeight;
    const R = tank.diameter / 2;
    const L = tank.length;

    try {
        const segmentArea = (R * R * Math.acos((R - h) / R)) - ((R - h) * Math.sqrt(2 * R * h - h * h));
        const volumeCubicMm = segmentArea * L;
        const volumeLitres = volumeCubicMm / 1000000;
        return volumeLitres;
    } catch (e) {
        return 0;
    }
}


export type Purchase = {
    id: string;
    invoice: string;
    tankerNumber: string;
    transporter: string;
    loadingDate: Date;
    unloadingDate: Date;
    supplier: string;
    fuelType: 'Petrol' | 'Diesel';
    quantity: number;
    amount: number;
}

export type Customer = {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
}

export type Credit = {
    id: string;
    date: Date;
    customer: string;
    phone?: string;
    fuelType: string;
    amount: number;
    status: 'Paid' | 'Unpaid';
    type?: 'Credit' | 'Payment';
}

export type Staff = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'Admin' | 'Staff';
    hourlyRate: number;
    shifts: {
        [key: string]: 'Morning' | 'Evening' | 'Night' | 'Off';
    }
}

export type PayrollTransaction = {
    id: string;
    staffId: string;
    staffName: string;
    date: Date;
    type: 'Salary' | 'Advance' | 'Payment' | 'Overtime' | 'Deduction';
    amount: number;
    description: string;
}

export type OilStock = {
  id: string;
  name: string;
  brand: string;
  packSize: string;
  openingStock: number;
  received: number;
  sold: number;
  purchaseRate: number;
  mrp: number;
  getClosingStock: () => number;
  getProfitMargin: () => number;
};

export type OilPurchase = {
    id: string;
    date: Date;
    productId: string;
    productName: string;
    quantity: number;
    rate: number;
    amount: number;
}

export type AttendanceRecord = {
    id: string;
    staffId: string;
    date: string; // YYYY-MM-DD
    clockIn: Date;
    clockOut: Date | null;
}


export const oilDataMethods = {
    getClosingStock: function(this: Omit<OilStock, 'getClosingStock' | 'getProfitMargin'>) {
        return this.openingStock + this.received - this.sold;
    },
    getProfitMargin: function(this: Omit<OilStock, 'getClosingStock' | 'getProfitMargin'>) {
        return this.mrp - this.purchaseRate;
    }
}


export const oilData: OilStock[] = [
    { id: 'oil1', name: 'Servo 4T', brand: 'Servo', packSize: '1L', openingStock: 50, received: 20, sold: 15, purchaseRate: 350, mrp: 420, ...oilDataMethods },
    { id: 'oil2', name: 'Castrol Active', brand: 'Castrol', packSize: '1L', openingStock: 40, received: 25, sold: 20, purchaseRate: 380, mrp: 450, ...oilDataMethods },
    { id: 'oil3', name: 'Mobil Super Moto', brand: 'Mobil', packSize: '900ml', openingStock: 60, received: 15, sold: 25, purchaseRate: 320, mrp: 390, ...oilDataMethods },
    { id: 'oil4', name: 'Shell Advance', brand: 'Shell', packSize: '1.2L', openingStock: 30, received: 30, sold: 10, purchaseRate: 400, mrp: 480, ...oilDataMethods },
    { id: 'oil5', name: 'Motul 7100', brand: 'Motul', packSize: '1L', openingStock: 25, received: 10, sold: 5, purchaseRate: 750, mrp: 850, ...oilDataMethods },
];


export const salesData: Sale[] = [
  { id: '1', date: new Date(2023, 4, 1, 8, 0), shift: 'Morning', staffName: 'John Doe', fuelType: 'Petrol', litres: 50, rate: 102.5, amount: 5125, paymentMode: 'Cash' },
  { id: '2', date: new Date(2023, 4, 1, 10, 30), shift: 'Morning', staffName: 'John Doe', fuelType: 'Diesel', litres: 100, rate: 95.0, amount: 9500, paymentMode: 'Card' },
  { id: '3', date: new Date(2023, 4, 1, 16, 0), shift: 'Evening', staffName: 'Jane Smith', fuelType: 'Petrol', litres: 75, rate: 102.5, amount: 7687.5, paymentMode: 'UPI' },
  { id: '4', date: new Date(2023, 4, 1, 19, 15), shift: 'Evening', staffName: 'Jane Smith', fuelType: 'Diesel', litres: 80, rate: 95.0, amount: 7600, paymentMode: 'Cash' },
  { id: '5', date: new Date(2023, 4, 2, 9, 0), shift: 'Morning', staffName: 'John Doe', fuelType: 'Petrol', litres: 60, rate: 103.0, amount: 6180, paymentMode: 'Card' },
  { id: '6', date: new Date(2023, 4, 2, 11, 45), shift: 'Morning', staffName: 'John Doe', fuelType: 'Diesel', litres: 120, rate: 95.5, amount: 11460, paymentMode: 'UPI' },
  { id: '7', date: new Date(2023, 4, 2, 17, 30), shift: 'Evening', staffName: 'Jane Smith', fuelType: 'Petrol', litres: 90, rate: 103.0, amount: 9270, paymentMode: 'Cash' },
  { id: '8', date: new Date(2023, 4, 2, 21, 0), shift: 'Night', staffName: 'Mike Ross', fuelType: 'Diesel', litres: 200, rate: 95.5, amount: 19100, paymentMode: 'Card' },
];

export const initialPurchaseData: Purchase[] = [
    { id: 'p1', invoice: 'INV-001', tankerNumber: 'MH04AB1234', transporter: 'Sharma Transports', loadingDate: new Date(2023, 3, 27), unloadingDate: new Date(2023, 3, 28), supplier: 'HPCL', fuelType: 'Petrol', quantity: 5000, amount: 480000 },
    { id: 'p2', invoice: 'INV-002', tankerNumber: 'GJ01CD5678', transporter: 'Verma Logistics', loadingDate: new Date(2023, 3, 28), unloadingDate: new Date(2023, 3, 29), supplier: 'IOCL', fuelType: 'Diesel', quantity: 7000, amount: 630000 },
];

export let purchaseData: Purchase[] = [...initialPurchaseData];

// Function to add a new purchase and save to localStorage
export function addPurchase(purchase: Purchase) {
  const existingPurchases = JSON.parse(localStorage.getItem("fuellog_purchases") || "[]").map((p: any) => ({...p, loadingDate: new Date(p.loadingDate), unloadingDate: new Date(p.unloadingDate)}));
  const newPurchases = [purchase, ...existingPurchases];
  purchaseData = newPurchases; // update in-memory array
  localStorage.setItem("fuellog_purchases", JSON.stringify(newPurchases));
}

if (typeof window !== 'undefined') {
    const savedPurchases = localStorage.getItem("fuellog_purchases");
    if (savedPurchases) {
        purchaseData = JSON.parse(savedPurchases).map((p: any) => ({ ...p, loadingDate: new Date(p.loadingDate), unloadingDate: new Date(p.unloadingDate)}));
    } else {
        localStorage.setItem("fuellog_purchases", JSON.stringify(initialPurchaseData));
    }
}


export const initialCustomerData: Customer[] = [
    { id: 'cust1', name: 'Local Transport Co.', phone: '919876543210', email: 'contact@ltc.com', address: '123 Transport Lane, Mumbai' },
    { id: 'cust2', name: 'City Cabs', phone: '919123456789', email: 'accounts@citycabs.com', address: '456 Cab Road, Delhi' },
    { id: 'cust3', name: 'Krishna Travels', phone: '919988776655', email: 'info@krishnatravels.com', address: '789 Pilgrim Way, Varanasi' },
]

export let customerData: Customer[] = [...initialCustomerData];

// Function to add a new customer and save to localStorage
export function addCustomer(customer: Customer) {
  const existingCustomers = JSON.parse(localStorage.getItem("fuellog_customers") || "[]");
  const newCustomers = [customer, ...existingCustomers];
  customerData = newCustomers; // update in-memory array
  localStorage.setItem("fuellog_customers", JSON.stringify(newCustomers));
}

export function updateCustomer(updatedCustomer: Customer) {
    const existingCustomers: Customer[] = JSON.parse(localStorage.getItem("fuellog_customers") || "[]");
    const newCustomers = existingCustomers.map(c => c.id === updatedCustomer.id ? updatedCustomer : c);
    customerData = newCustomers;
    localStorage.setItem("fuellog_customers", JSON.stringify(newCustomers));
}

export function deleteCustomer(customerId: string) {
    const existingCustomers: Customer[] = JSON.parse(localStorage.getItem("fuellog_customers") || "[]");
    const newCustomers = existingCustomers.filter(c => c.id !== customerId);
    customerData = newCustomers;
    localStorage.setItem("fuellog_customers", JSON.stringify(newCustomers));
}


if (typeof window !== 'undefined') {
    const savedCustomers = localStorage.getItem("fuellog_customers");
    if (savedCustomers) {
        customerData = JSON.parse(savedCustomers);
    } else {
        localStorage.setItem("fuellog_customers", JSON.stringify(initialCustomerData));
    }
}


export const initialCreditData: Credit[] = [
    { id: 'c1', date: new Date(2023, 4, 1), customer: 'Local Transport Co.', phone: '919876543210', fuelType: 'Diesel', amount: 5000, status: 'Unpaid', type: 'Credit' },
    { id: 'c2', date: new Date(2023, 4, 1), customer: 'City Cabs', phone: '919123456789', fuelType: 'Petrol', amount: 3000, status: 'Paid', type: 'Credit' },
    { id: 'c2p', date: new Date(2023, 4, 5), customer: 'City Cabs', phone: '919123456789', fuelType: 'Payment Received', amount: 3000, status: 'Paid', type: 'Payment' },
    { id: 'c3', date: new Date(2023, 4, 2), customer: 'Krishna Travels', phone: '919988776655', fuelType: 'Diesel', amount: 7500, status: 'Unpaid', type: 'Credit' },
]

export let creditData: Credit[] = [...initialCreditData];

// Function to add new credit entries and save to localStorage
export function addCreditEntries(entries: Credit[]) {
  const existingCredits = JSON.parse(localStorage.getItem("fuellog_credits") || "[]").map((c: any) => ({...c, date: new Date(c.date)}));
  const newCredits = [...entries, ...existingCredits];
  creditData = newCredits; // update in-memory array
  localStorage.setItem("fuellog_credits", JSON.stringify(newCredits));
}

if (typeof window !== 'undefined') {
    const savedCredits = localStorage.getItem("fuellog_credits");
    if (savedCredits) {
        creditData = JSON.parse(savedCredits).map((c: any) => ({ ...c, date: new Date(c.date)}));
    } else {
        localStorage.setItem("fuellog_credits", JSON.stringify(initialCreditData));
    }
}


export const staffData: Staff[] = [
    { id: 's0', name: 'Super Admin', email: 'admin@example.com', phone: '919000000000', role: 'Admin', hourlyRate: 200, shifts: { Mon: 'Off', Tue: 'Off', Wed: 'Off', Thu: 'Off', Fri: 'Off', Sat: 'Off', Sun: 'Off' } },
    { id: 's1', name: 'John Doe', email: 'john.doe@example.com', phone: '919888888888', role: 'Staff', hourlyRate: 100, shifts: { Mon: 'Morning', Tue: 'Morning', Wed: 'Evening', Thu: 'Evening', Fri: 'Off', Sat: 'Off', Sun: 'Morning' } },
    { id: 's2', name: 'Jane Smith', email: 'jane.smith@example.com', phone: '919777777777', role: 'Staff', hourlyRate: 110, shifts: { Mon: 'Evening', Tue: 'Evening', Wed: 'Off', Thu: 'Off', Fri: 'Morning', Sat: 'Morning', Sun: 'Evening' } },
    { id: 's3', name: 'Mike Ross', email: 'mike.ross@example.com', phone: '919666666666', role: 'Staff', hourlyRate: 105, shifts: { Mon: 'Off', Tue: 'Off', Wed: 'Night', Thu: 'Night', Fri: 'Night', Sat: 'Night', Sun: 'Night' } },
    { id: 's4', name: 'Rachel Zane', email: 'rachel.zane@example.com', phone: '919555555555', role: 'Admin', hourlyRate: 250, shifts: { Mon: 'Morning', Tue: 'Evening', Wed: 'Morning', Thu: 'Evening', Fri: 'Morning', Sat: 'Evening', Sun: 'Off' } },
]

export const nozzleData = [
    {id: 'N1', machine: 'M1', fuelType: 'Petrol'},
    {id: 'N2', machine: 'M1', fuelType: 'Petrol'},
    {id: 'N3', machine: 'M2', fuelType: 'Diesel'},
    {id: 'N4', machine: 'M2', fuelType: 'Diesel'},
]

// Mock database for shift reports
export let shiftReportData: ShiftReport[] = [];

// Function to add a new report and save to localStorage
export function addShiftReport(report: ShiftReport) {
  const existingReports = JSON.parse(localStorage.getItem("fuellog_shiftReports") || "[]");
  const newReports = [report, ...existingReports];
  shiftReportData = newReports; // update in-memory array
  localStorage.setItem("fuellog_shiftReports", JSON.stringify(newReports));
}

if (typeof window !== 'undefined') {
    const savedReports = localStorage.getItem("fuellog_shiftReports");
    if (savedReports) {
        shiftReportData = JSON.parse(savedReports).map((r: any) => ({ ...r, date: new Date(r.date)}));
    }
}


// Mock database for daily stock
export let dailyStockData: DailyStock[] = [];

// Function to add or update a daily stock record
export function addDailyStock(stock: DailyStock) {
  const dateStr = stock.date.toISOString().split('T')[0];
  const existingStocks: DailyStock[] = JSON.parse(localStorage.getItem("fuellog_dailyStocks") || "[]").map((s: any) => ({ ...s, date: new Date(s.date)}));
  const index = existingStocks.findIndex(s => s.date.toISOString().split('T')[0] === dateStr);
  
  if (index > -1) {
      existingStocks[index] = stock;
  } else {
      existingStocks.push(stock);
  }
  
  dailyStockData = existingStocks; // update in-memory array
  localStorage.setItem("fuellog_dailyStocks", JSON.stringify(existingStocks));
}

if (typeof window !== 'undefined') {
    const savedDailyStocks = localStorage.getItem("fuellog_dailyStocks");
    if (savedDailyStocks) {
        dailyStockData = JSON.parse(savedDailyStocks).map((s: any) => ({ ...s, date: new Date(s.date)}));
    }
}

export let payrollData: PayrollTransaction[] = [];

export function addPayrollTransaction(transaction: PayrollTransaction) {
    const existingData = JSON.parse(localStorage.getItem("fuellog_payroll") || "[]").map((t: any) => ({ ...t, date: new Date(t.date) }));
    const newData = [transaction, ...existingData];
    payrollData = newData;
    localStorage.setItem("fuellog_payroll", JSON.stringify(newData));
}

if (typeof window !== 'undefined') {
    const savedPayroll = localStorage.getItem("fuellog_payroll");
    if (savedPayroll) {
        payrollData = JSON.parse(savedPayroll).map((t: any) => ({ ...t, date: new Date(t.date) }));
    }
}

export function saveAttendance(records: AttendanceRecord[]) {
    localStorage.setItem("fuellog_attendance", JSON.stringify(records));
}

export function loadAttendance(): AttendanceRecord[] {
    if (typeof window === 'undefined') return [];
    const savedData = localStorage.getItem("fuellog_attendance");
    if (savedData) {
        return JSON.parse(savedData).map((rec: any) => ({
            ...rec,
            clockIn: new Date(rec.clockIn),
            clockOut: rec.clockOut ? new Date(rec.clockOut) : null,
        }));
    }
    return [];
}


// Mock database for oil purchases
export let oilPurchaseData: OilPurchase[] = [];

// Function to add a new oil purchase and save to localStorage
export function addOilPurchase(purchase: OilPurchase) {
  const existingPurchases = JSON.parse(localStorage.getItem("fuellog_oil_purchases") || "[]").map((p: any) => ({...p, date: new Date(p.date)}));
  const newPurchases = [purchase, ...existingPurchases];
  oilPurchaseData = newPurchases;
  localStorage.setItem("fuellog_oil_purchases", JSON.stringify(newPurchases));
}

if (typeof window !== 'undefined') {
    const savedOilPurchases = localStorage.getItem("fuellog_oil_purchases");
    if (savedOilPurchases) {
        oilPurchaseData = JSON.parse(savedOilPurchases).map((p: any) => ({ ...p, date: new Date(p.date)}));
    }
}
