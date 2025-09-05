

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
    openingReading: z.number(),
    closingReading: z.number(),
    rate: z.number(),
});

const creditSaleSchema = z.object({
    billNumber: z.string(),
    customerName: z.string(),
    vehicleNumber: z.string().optional(),
    fuelType: z.enum(["Petrol", "Diesel"]),
    quantity: z.number().optional(),
    amount: z.number(),
    isOilSale: z.boolean().optional(),
});

const expenseSchema = z.object({
    description: z.string(),
    amount: z.number(),
});

const paymentSchema = z.object({
    description: z.string(),
    amount: z.number(),
});

const oilSaleSchema = z.object({
    productId: z.string(),
    quantity: z.number(),
    rate: z.number(),
    amount: z.number(),
    paymentMode: z.enum(["Cash", "Credit"]),
    customerName: z.string().optional(),
});

const depositSchema = z.object({
    customerName: z.string(),
    amount: z.number(),
});

const shiftFormSchema = z.object({
  date: z.date(),
  shift: z.enum(["Morning", "Evening", "Night"]),
  staffName: z.string(),
  nozzleReadings: z.array(nozzleReadingSchema),
  testing: z.object({
    petrol: z.number().optional(),
    diesel: z.number().optional(),
  }).optional(),
  oilSales: z.array(oilSaleSchema).optional(),
  deposits: z.array(depositSchema).optional(),
  card: z.number().optional(),
  upi: z.number().optional(),
  creditSales: z.array(creditSaleSchema).optional(),
  expenses: z.array(expenseSchema).optional(),
  payments: z.array(paymentSchema).optional(),
  notes: z.object({
    n2000: z.number().optional(),
    n500: z.number().optional(),
    n200: z.number().optional(),
    n100: z.number().optional(),
    n50: z.number().optional(),
    n20: z.number().optional(),
    n10: z.number().optional(),
    coins: z.number().optional(),
  }).optional(),
});


export type ShiftReport = z.infer<typeof shiftFormSchema> & {
    totalSales: number;
    rates: { petrol: number, diesel: number };
}

export type Stock = {
    fuelType: 'Petrol' | 'Diesel';
    opening: number;
    sold: number;
    purchased: number;
    closing: number;
};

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
    fuelType: 'Petrol' | 'Diesel';
    amount: number;
    status: 'Paid' | 'Unpaid';
}

export type Staff = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'Admin' | 'Staff';
    shifts: {
        [key: string]: 'Morning' | 'Evening' | 'Night' | 'Off';
    }
}

export type DailySalesReport = {
    id: string;
    date: Date;
    fuelType: 'Petrol' | 'Diesel';
    openingDipStock: number;
    receipt: number;
    meterSales: number;
    testing: number;
    salesByDip: number;
    cumulativeSales: number;
    cumulativeVariation: number;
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

export const stockData: Stock[] = [
    { fuelType: 'Petrol', opening: 10000, sold: 1550, purchased: 5000, closing: 13450 },
    { fuelType: 'Diesel', opening: 15000, sold: 2100, purchased: 7000, closing: 19900 },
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


export const customerData: Customer[] = [
    { id: 'cust1', name: 'Local Transport Co.', phone: '919876543210', email: 'contact@ltc.com', address: '123 Transport Lane, Mumbai' },
    { id: 'cust2', name: 'City Cabs', phone: '919123456789', email: 'accounts@citycabs.com', address: '456 Cab Road, Delhi' },
    { id: 'cust3', name: 'Krishna Travels', phone: '919988776655', email: 'info@krishnatravels.com', address: '789 Pilgrim Way, Varanasi' },
]

export const creditData: Credit[] = [
    { id: 'c1', date: new Date(2023, 4, 1), customer: 'Local Transport Co.', phone: '919876543210', fuelType: 'Diesel', amount: 5000, status: 'Unpaid' },
    { id: 'c2', date: new Date(2023, 4, 1), customer: 'City Cabs', phone: '919123456789', fuelType: 'Petrol', amount: 3000, status: 'Paid' },
    { id: 'c3', date: new Date(2023, 4, 2), customer: 'Krishna Travels', phone: '919988776655', fuelType: 'Diesel', amount: 7500, status: 'Unpaid' },
]

export const staffData: Staff[] = [
    { id: 's0', name: 'Super Admin', email: 'admin@example.com', phone: '919000000000', role: 'Admin', shifts: { Mon: 'Off', Tue: 'Off', Wed: 'Off', Thu: 'Off', Fri: 'Off', Sat: 'Off', Sun: 'Off' } },
    { id: 's1', name: 'John Doe', email: 'john.doe@example.com', phone: '919888888888', role: 'Staff', shifts: { Mon: 'Morning', Tue: 'Morning', Wed: 'Evening', Thu: 'Evening', Fri: 'Off', Sat: 'Off', Sun: 'Morning' } },
    { id: 's2', name: 'Jane Smith', email: 'jane.smith@example.com', phone: '919777777777', role: 'Staff', shifts: { Mon: 'Evening', Tue: 'Evening', Wed: 'Off', Thu: 'Off', Fri: 'Morning', Sat: 'Morning', Sun: 'Evening' } },
    { id: 's3', name: 'Mike Ross', email: 'mike.ross@example.com', phone: '919666666666', role: 'Staff', shifts: { Mon: 'Off', Tue: 'Off', Wed: 'Night', Thu: 'Night', Fri: 'Night', Sat: 'Night', Sun: 'Night' } },
    { id: 's4', name: 'Rachel Zane', email: 'rachel.zane@example.com', phone: '919555555555', role: 'Admin', shifts: { Mon: 'Morning', Tue: 'Evening', Wed: 'Morning', Thu: 'Evening', Fri: 'Morning', Sat: 'Evening', Sun: 'Off' } },
]

export const nozzleData = [
    {id: 'N1', machine: 'M1', fuelType: 'Petrol'},
    {id: 'N2', machine: 'M1', fuelType: 'Petrol'},
    {id: 'N3', machine: 'M2', fuelType: 'Diesel'},
    {id: 'N4', machine: 'M2', fuelType: 'Diesel'},
]

export const dailySalesData: DailySalesReport[] = [
    { id: 'ds1', date: new Date(2023, 4, 1), fuelType: 'Petrol', openingDipStock: 10000, receipt: 0, meterSales: 125, testing: 5, salesByDip: 122, cumulativeSales: 120, cumulativeVariation: -10 },
    { id: 'ds2', date: new Date(2023, 4, 1), fuelType: 'Diesel', openingDipStock: 15000, receipt: 0, meterSales: 180, testing: 5, salesByDip: 178, cumulativeSales: 175, cumulativeVariation: -15 },
    { id: 'ds3', date: new Date(2023, 4, 2), fuelType: 'Petrol', openingDipStock: 9870, receipt: 5000, meterSales: 150, testing: 5, salesByDip: 148, cumulativeSales: 268, cumulativeVariation: -5 },
    { id: 'ds4', date: new Date(2023, 4, 2), fuelType: 'Diesel', openingDipStock: 14810, receipt: 7000, meterSales: 320, testing: 5, salesByDip: 310, cumulativeSales: 485, cumulativeVariation: -10 },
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

// In a real app, you would have an API call to a database
// For this prototype, we'll just use a local array.
// To make data persistent across reloads, we can use localStorage.
if (typeof window !== 'undefined') {
    const savedReports = localStorage.getItem("fuellog_shiftReports");
    if (savedReports) {
        shiftReportData = JSON.parse(savedReports).map((r: any) => ({ ...r, date: new Date(r.date)}));
    } else {
        shiftReportData = [];
    }
}
