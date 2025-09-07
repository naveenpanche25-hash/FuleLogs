

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { ShiftReport } from "./data";

export type CreditReportData = {
    pumpName: string;
    reportDate: Date;
    customerName: string;
    totalPending: number;
    transactions: (CreditReportTransaction & {
        balance: number;
        credit: number;
        debit: number;
    })[];
}

export type CreditReportTransaction = {
    id: string;
    date: Date;
    fuelType: string; // Particulars
    amount: number;
    type?: 'Credit' | 'Payment';
}

const formatCurrencyForPdf = (value: number) => {
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const generateCreditReportPdf = (data: CreditReportData) => {
    const doc = new jsPDF();

    // Report Header
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Customer Credit Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);
    
    // Customer Details
    doc.text(`Customer: ${data.customerName}`, 14, 31);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Pending Balance: ${formatCurrencyForPdf(data.totalPending)}`, doc.internal.pageSize.width - 14, 31, { align: 'right' });
    doc.setFont("helvetica", "normal");


    // Table
    autoTable(doc, {
        startY: 35,
        head: [['Date', 'Particulars', 'Type', 'Credit (Dr)', 'Debit (Cr)', 'Balance']],
        body: data.transactions.map(txn => [
            format(txn.date, "dd/MM/yyyy"),
            txn.fuelType,
            txn.type,
            txn.credit > 0 ? formatCurrencyForPdf(txn.credit) : '-',
            txn.debit > 0 ? formatCurrencyForPdf(txn.debit) : '-',
            formatCurrencyForPdf(txn.balance)
        ]),
        foot: [
            [{ content: 'Total Pending Balance', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalPending), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        footStyles: { fillColor: [230, 230, 230], textColor: 0 },
        styles: { fontSize: 9 },
        columnStyles: {
            3: { halign: 'right' },
            4: { halign: 'right' },
            5: { halign: 'right' }
        }
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width / 2, 287, { align: 'center' });
    }

    doc.save(`credit-report-${data.customerName.replace(/\s+/g, '-')}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}


// --- Daily Sales Report ---

type DailySalesRow = {
    date: Date;
    openingDip: number; 
    openingStock: number;
    receipt: number;
    meterSales: number;
    testing: number;
    closingStock: number;
    salesByDip: number; 
}

export type DailySalesReportData = {
    pumpName: string;
    reportDate: Date;
    petrolData: DailySalesRow[];
    dieselData: DailySalesRow[];
}

export const generateDailySalesReportPdf = (data: DailySalesReportData) => {
    const doc = new jsPDF('landscape');
    
    // Header
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Daily Sales Record", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);
    
    // Petrol Table
    let cumulativeSalesPetrol = 0;
    let cumulativeVariationPetrol = 0;
    doc.setFontSize(12);
    doc.text("Petrol Sales", 14, 33);
    autoTable(doc, {
        startY: 35,
        head: [['Date', 'Opening Dip (mm)', 'Opening Stock', 'Receipt', 'Total', 'Closing', 'Sale by Dip', 'Sale by Meter', 'Testing', 'Net Sale', 'Cum. Sales', 'Variation', 'Cum. Var.']],
        body: data.petrolData.map(record => {
            const totalStock = record.openingStock + record.receipt;
            const netSaleByMeter = record.meterSales - record.testing;
            cumulativeSalesPetrol += netSaleByMeter;
            const variation = record.salesByDip - netSaleByMeter;
            cumulativeVariationPetrol += variation;
            return [
                format(record.date, "dd/MM/yy"),
                record.openingDip.toLocaleString('en-IN'),
                record.openingStock.toFixed(2),
                record.receipt.toLocaleString('en-IN'),
                totalStock.toFixed(2),
                record.closingStock.toFixed(2),
                record.salesByDip.toFixed(2),
                record.meterSales.toFixed(2),
                record.testing.toFixed(2),
                netSaleByMeter.toFixed(2),
                cumulativeSalesPetrol.toFixed(2),
                variation.toFixed(2),
                cumulativeVariationPetrol.toFixed(2),
            ]
        }),
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 1.5 },
        columnStyles: {
            1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' },
            5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' },
            9: { halign: 'right' }, 10: { halign: 'right' }, 11: { halign: 'right' }, 12: { halign: 'right' },
        }
    });
    
    // Diesel Table
    let finalY = (doc as any).lastAutoTable.finalY || 100;
    let cumulativeSalesDiesel = 0;
    let cumulativeVariationDiesel = 0;
    doc.setFontSize(12);
    doc.text("Diesel Sales", 14, finalY + 7);
    autoTable(doc, {
        startY: finalY + 9,
        head: [['Date', 'Opening Dip (mm)', 'Opening Stock', 'Receipt', 'Total', 'Closing', 'Sale by Dip', 'Sale by Meter', 'Testing', 'Net Sale', 'Cum. Sales', 'Variation', 'Cum. Var.']],
        body: data.dieselData.map(record => {
            const totalStock = record.openingStock + record.receipt;
            const netSaleByMeter = record.meterSales - record.testing;
            cumulativeSalesDiesel += netSaleByMeter;
            const variation = record.salesByDip - netSaleByMeter;
            cumulativeVariationDiesel += variation;
             return [
                format(record.date, "dd/MM/yy"),
                record.openingDip.toLocaleString('en-IN'),
                record.openingStock.toFixed(2),
                record.receipt.toLocaleString('en-IN'),
                totalStock.toFixed(2),
                record.closingStock.toFixed(2),
                record.salesByDip.toFixed(2),
                record.meterSales.toFixed(2),
                record.testing.toFixed(2),
                netSaleByMeter.toFixed(2),
                cumulativeSalesDiesel.toFixed(2),
                variation.toFixed(2),
                cumulativeVariationDiesel.toFixed(2),
            ]
        }),
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 1.5 },
        columnStyles: {
            1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' },
            5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' },
            9: { halign: 'right' }, 10: { halign: 'right' }, 11: { halign: 'right' }, 12: { halign: 'right' },
        }
    });
    
    doc.save(`daily-sales-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Shift Summary Report ---

export type ShiftSummaryReportData = {
    pumpName: string;
    reportDate: Date;
    reports: ShiftReport[];
}

export const generateShiftSummaryReportPdf = (data: ShiftSummaryReportData) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Shift Summary Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);
    
    let startY = 32;

    data.reports.forEach((report, index) => {
        if (startY > 250) { // Check if there's enough space for the next report
            doc.addPage();
            startY = 20;
        }

        doc.setFontSize(12);
        doc.text(`Shift: ${format(report.date, "dd/MM/yyyy")} - ${report.shift} (${report.staffName})`, 14, startY);
        startY += 2;

        const petrolAmount = report.nozzleReadings?.filter(r => r.fuelType === 'Petrol').reduce((acc, r) => acc + (r.closingReading - r.openingReading) * r.rate, 0) || 0;
        const dieselAmount = report.nozzleReadings?.filter(r => r.fuelType === 'Diesel').reduce((acc, r) => acc + (r.closingReading - r.openingReading) * r.rate, 0) || 0;
        const oilCashSales = report.oilSales?.filter(s => s.paymentMode === 'Cash').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0;
        const totalTestingValue = (report.testing?.petrol || 0) * report.rates.petrol + (report.testing?.diesel || 0) * report.rates.diesel;
        
        const totalSales = petrolAmount + dieselAmount + oilCashSales - totalTestingValue;
        const cashDeposit = report.deposits?.reduce((acc, deposit) => acc + (Number(deposit.amount) || 0), 0) || 0;
        const grossReceivable = totalSales + cashDeposit;

        const cardAmount = report.card || 0;
        const upiAmount = report.upi || 0;
        const totalCredit = (report.creditSales?.reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0) + (report.oilSales?.filter(s => s.paymentMode === 'Credit').reduce((acc, sale) => acc + (sale.amount || 0), 0) || 0);
        const totalExpenses = report.expenses?.reduce((acc, expense) => acc + (expense.amount || 0), 0) || 0;
        const totalPayments = report.payments?.reduce((acc, payment) => acc + (payment.amount || 0), 0) || 0;
        const expectedCash = grossReceivable - cardAmount - upiAmount - totalCredit - totalExpenses - totalPayments;
        const actualCash = ((report.notes?.n2000 || 0) * 2000) + ((report.notes?.n500 || 0) * 500) + ((report.notes?.n200 || 0) * 200) + ((report.notes?.n100 || 0) * 100) + ((report.notes?.n50 || 0) * 50) + ((report.notes?.n20 || 0) * 20) + ((report.notes?.n10 || 0) * 10) + (Number(report.notes?.coins) || 0);
        const difference = actualCash - expectedCash;
        
        const bodyData = [
            ['Total Sales', formatCurrencyForPdf(totalSales)],
            ['Cash Deposit', formatCurrencyForPdf(cashDeposit)],
            ['Gross Receivable', formatCurrencyForPdf(grossReceivable)],
            ['Card / UPI', `-${formatCurrencyForPdf(cardAmount + upiAmount)}`],
            ['Credit Sales', `-${formatCurrencyForPdf(totalCredit)}`],
            ['Expenses & Payments', `-${formatCurrencyForPdf(totalExpenses + totalPayments)}`],
            ['Expected Cash', formatCurrencyForPdf(expectedCash)],
            ['Actual Cash', formatCurrencyForPdf(actualCash)],
            [difference >= 0 ? 'Excess' : 'Shortage', formatCurrencyForPdf(Math.abs(difference))],
        ];

        autoTable(doc, {
            startY: startY,
            head: [['Description', 'Amount']],
            body: bodyData,
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 10 },
            styles: { fontSize: 9 },
            columnStyles: {
                1: { halign: 'right' }
            },
            didDrawPage: (hookData) => {
                startY = hookData.cursor?.y || startY;
            }
        });
        startY = (doc as any).lastAutoTable.finalY + 8;
    });

    doc.save(`shift-summary-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Attendance Report ---
export type AttendanceReportData = {
    pumpName: string;
    reportDate: Date;
    records: any[];
    totalHours: string;
    staffMap: Map<string, string>;
}
export const generateAttendanceReportPdf = (data: AttendanceReportData) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Attendance Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Total Hours: ${data.totalHours}`, 14, 26);

    autoTable(doc, {
        startY: 30,
        head: [['Date', 'Staff Name', 'Clock In', 'Clock Out', 'Total Hours']],
        body: data.records.map(r => [
            format(new Date(r.date), "PPP"),
            data.staffMap.get(r.staffId) || "Unknown",
            format(new Date(r.clockIn), "p"),
            r.clockOut ? format(new Date(r.clockOut), "p") : "-",
            r.clockOut ? `${Math.floor( (new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime()) / 3600000)}h ${Math.floor( ( (new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime()) % 3600000) / 60000)}m` : 'N/A'
        ]),
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        columnStyles: {
            4: { halign: 'right' }
        }
    });
    doc.save(`attendance-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Payroll Report ---
export type PayrollReportData = {
    pumpName: string;
    reportDate: Date;
    summaries: any[];
    grandTotal: any;
}
export const generatePayrollReportPdf = (data: PayrollReportData) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Payroll Summary Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);

    autoTable(doc, {
        startY: 30,
        head: [['Staff Name', 'Total Hours', 'Earned Salary', 'Total Paid', 'Pending Balance']],
        body: data.summaries.map(s => [
            s.name,
            s.totalHours.toFixed(2),
            formatCurrencyForPdf(s.earnedSalary),
            formatCurrencyForPdf(s.totalPayments),
            formatCurrencyForPdf(s.netBalance),
        ]),
        foot: [
            [{ content: 'Grand Total', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } }, 
             { content: formatCurrencyForPdf(data.grandTotal.earnedSalary), styles: { halign: 'right', fontStyle: 'bold' } }, 
             { content: formatCurrencyForPdf(data.grandTotal.totalPayments), styles: { halign: 'right', fontStyle: 'bold' } }, 
             { content: formatCurrencyForPdf(data.grandTotal.netBalance), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        footStyles: { fillColor: [230, 230, 230], textColor: 0 },
        columnStyles: { 
            1: { halign: 'right' }, 
            2: { halign: 'right' }, 
            3: { halign: 'right' }, 
            4: { halign: 'right' } 
        }
    });
    doc.save(`payroll-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Expense Report ---
export type ExpenseReportData = {
    pumpName: string;
    reportDate: Date;
    expenses: any[];
    totalExpenses: number;
}
export const generateExpenseReportPdf = (data: ExpenseReportData) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Expense Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);
    doc.text(`Total Expenses: ${formatCurrencyForPdf(data.totalExpenses)}`, doc.internal.pageSize.width - 14, 26, { align: 'right' });


    autoTable(doc, {
        startY: 30,
        head: [['Date', 'Shift', 'Staff Name', 'Description', 'Amount']],
        body: data.expenses.map(e => [
            format(e.date, "dd/MM/yyyy"),
            e.shift,
            e.staffName,
            e.description,
            formatCurrencyForPdf(e.amount),
        ]),
        foot: [
            [{ content: 'Total Expenses', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalExpenses), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        footStyles: { fillColor: [230, 230, 230], textColor: 0 },
        columnStyles: { 
            4: { halign: 'right' } 
        }
    });
    doc.save(`expense-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Oil Sales Report ---
export type OilSalesReportData = {
    pumpName: string;
    reportDate: Date;
    sales: any[];
    totalAmount: number;
}
export const generateOilSalesReportPdf = (data: OilSalesReportData) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 15);
    doc.setFontSize(11);
    doc.text("Oil & Lubricant Sales Report", 14, 21);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 26);
    doc.text(`Total Sales: ${formatCurrencyForPdf(data.totalAmount)}`, doc.internal.pageSize.width - 14, 26, { align: 'right' });

    autoTable(doc, {
        startY: 30,
        head: [['Date', 'Shift', 'Staff Name', 'Product', 'Qty', 'Payment', 'Amount']],
        body: data.sales.map(s => [
            format(s.date, "dd/MM/yyyy"),
            s.shift,
            s.staffName,
            s.productName,
            s.quantity,
            s.paymentMode,
            formatCurrencyForPdf(s.amount),
        ]),
        foot: [
            [{ content: 'Total Sales', colSpan: 6, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalAmount), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        footStyles: { fillColor: [230, 230, 230], textColor: 0 },
        columnStyles: { 
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'right' } 
        }
    });
    doc.save(`oil-sales-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}
