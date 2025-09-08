

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { ShiftReport, Purchase, OilPurchase } from "./data";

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
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    // Report Header
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Customer Credit Report", pageWidth / 2, 21, { align: 'center' });
    
    // Line separator
    doc.setLineWidth(0.2);
    doc.line(14, 25, pageWidth - 14, 25);

    // Sub-header info
    doc.setFontSize(10);
    doc.text(`Customer: ${data.customerName}`, 14, 31);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, pageWidth - 14, 31, { align: 'right' });
    
    // Line separator
    doc.line(14, 35, pageWidth - 14, 35);


    // Table
    autoTable(doc, {
        startY: 38,
        head: [['Date', 'Particulars', 'Type', 'Credit (Dr)', 'Debit (Cr)', 'Balance']],
        body: data.transactions.map(txn => [
            format(txn.date, "dd/MM/yyyy"),
            txn.fuelType.replace(/^Bill #\w+ - /, ''),
            txn.type,
            txn.credit > 0 ? formatCurrencyForPdf(txn.credit) : '-',
            txn.debit > 0 ? formatCurrencyForPdf(txn.debit) : '-',
            formatCurrencyForPdf(txn.balance)
        ]),
        foot: [
            [{ content: 'Total Pending Balance', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalPending), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        theme: 'grid',
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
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
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Daily Sales Record", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, pageWidth - 14, 15, { align: 'right' });
    
    // Petrol Table
    let cumulativeSalesPetrol = 0;
    let cumulativeVariationPetrol = 0;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Petrol Sales", 14, 30);
    autoTable(doc, {
        startY: 32,
        head: [['Date', 'O.Dip', 'O.Stock', 'Receipt', 'Total', 'Closing', 'Sale(D)', 'Sale(M)', 'Test', 'Net Sale', 'Cum.Sales', 'Varia', 'Cum.Var']],
        body: data.petrolData.map(record => {
            const totalStock = record.openingStock + record.receipt;
            const netSaleByMeter = record.meterSales - record.testing;
            cumulativeSalesPetrol += netSaleByMeter;
            const variation = record.salesByDip - netSaleByMeter;
            cumulativeVariationPetrol += variation;
            return [
                format(record.date, "dd/MM"),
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
        headStyles: { fillColor: [22, 160, 133], textColor: 255, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 1 },
        columnStyles: {
            0: {cellWidth: 12},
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
    doc.setFont("helvetica", "bold");
    doc.text("Diesel Sales", 14, finalY + 8);
    autoTable(doc, {
        startY: finalY + 10,
        head: [['Date', 'O.Dip', 'O.Stock', 'Receipt', 'Total', 'Closing', 'Sale(D)', 'Sale(M)', 'Test', 'Net Sale', 'Cum.Sales', 'Varia', 'Cum.Var']],
        body: data.dieselData.map(record => {
            const totalStock = record.openingStock + record.receipt;
            const netSaleByMeter = record.meterSales - record.testing;
            cumulativeSalesDiesel += netSaleByMeter;
            const variation = record.salesByDip - netSaleByMeter;
            cumulativeVariationDiesel += variation;
             return [
                format(record.date, "dd/MM"),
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
        headStyles: { fillColor: [22, 160, 133], textColor: 255, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 1 },
        columnStyles: {
            0: {cellWidth: 12},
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();
    
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Shift Summary Report", pageWidth / 2, 21, { align: 'center' });
    
    let startY = 30;

    data.reports.forEach((report, index) => {
        if (startY > 250) { // Check if there's enough space for the next report
            doc.addPage();
            startY = 15;
        }

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text(`Shift: ${format(report.date, "dd/MM/yyyy")} - ${report.shift} (${report.staffName})`, 14, startY);
        startY += 2;
        doc.setFont("helvetica", "normal");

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
            [{content: 'Expected Cash', styles: {fontStyle: 'bold'}} , {content: formatCurrencyForPdf(expectedCash), styles: {fontStyle: 'bold'}}],
            ['Actual Cash', formatCurrencyForPdf(actualCash)],
            [{content: difference >= 0 ? 'Excess' : 'Shortage', styles: {fontStyle: 'bold'}}, {content: formatCurrencyForPdf(Math.abs(difference)), styles: {fontStyle: 'bold'}}],
        ];

        autoTable(doc, {
            startY: startY,
            head: [['Description', 'Amount']],
            body: bodyData,
            theme: 'grid',
            headStyles: { fillColor: [22, 160, 133], textColor: 255, fontSize: 10 },
            styles: { fontSize: 9 },
            columnStyles: {
                1: { halign: 'right' }
            },
            didDrawPage: (hookData) => {
                startY = hookData.cursor?.y || startY;
            }
        });
        startY = (doc as any).lastAutoTable.finalY + 10;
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Attendance Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Total Hours: ${data.totalHours}`, 14, 28);

    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Date', 'Staff Name', 'Clock In', 'Clock Out', 'Total Hours']],
        body: data.records.map((r: any) => [
            format(new Date(r.date), "PPP"),
            data.staffMap.get(r.staffId) || "Unknown",
            format(new Date(r.clockIn), "p"),
            r.clockOut ? format(new Date(r.clockOut), "p") : "-",
            r.clockOut ? `${Math.floor( (new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime()) / 3600000)}h ${Math.floor( ( (new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime()) % 3600000) / 60000)}m` : 'N/A'
        ]),
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Payroll Summary Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 28);

    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Staff Name', 'Total Hours', 'Earned Salary', 'Total Paid', 'Pending Balance']],
        body: data.summaries.map((s: any) => [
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
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Expense Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 28);
    doc.text(`Total Expenses: ${formatCurrencyForPdf(data.totalExpenses)}`, pageWidth - 14, 28, { align: 'right' });


    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Date', 'Shift', 'Staff Name', 'Description', 'Amount']],
        body: data.expenses.map((e: any) => [
            format(e.date, "dd/MM/yyyy"),
            e.shift,
            e.staffName,
            e.description,
            formatCurrencyForPdf(e.amount),
        ]),
        foot: [
            [{ content: 'Total Expenses', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalExpenses), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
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
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Oil & Lubricant Sales Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 28);
    doc.text(`Total Sales: ${formatCurrencyForPdf(data.totalAmount)}`, pageWidth - 14, 28, { align: 'right' });

    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Date', 'Shift', 'Staff Name', 'Product', 'Qty', 'Payment', 'Amount']],
        body: data.sales.map((s: any) => [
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
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
        columnStyles: { 
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'right' } 
        }
    });
    doc.save(`oil-sales-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// --- Purchase Report ---
export type PurchaseReportData = {
    pumpName: string;
    reportDate: Date;
    purchases: Purchase[];
    totalAmount: number;
}
export const generatePurchaseReportPdf = (data: PurchaseReportData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Fuel Purchase Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 28);
    doc.text(`Total Amount: ${formatCurrencyForPdf(data.totalAmount)}`, pageWidth - 14, 28, { align: 'right' });

    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Invoice #', 'Unloading Date', 'Supplier', 'Fuel Type', 'Quantity (L)', 'Amount']],
        body: data.purchases.map((p: Purchase) => [
            p.invoice,
            format(p.unloadingDate, "dd/MM/yyyy"),
            p.supplier,
            p.fuelType,
            p.quantity.toLocaleString('en-IN'),
            formatCurrencyForPdf(p.amount),
        ]),
        foot: [
            [{ content: 'Total Amount', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalAmount), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
        columnStyles: { 
            4: { halign: 'right' },
            5: { halign: 'right' } 
        }
    });
    doc.save(`purchase-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}


// --- Oil Purchase Report ---
export type OilPurchaseReportData = {
    pumpName: string;
    reportDate: Date;
    purchases: OilPurchase[];
    totalAmount: number;
}
export const generateOilPurchaseReportPdf = (data: OilPurchaseReportData) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(data.pumpName, pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Oil & Lubricant Purchase Report", pageWidth / 2, 21, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 28);
    doc.text(`Total Amount: ${formatCurrencyForPdf(data.totalAmount)}`, pageWidth - 14, 28, { align: 'right' });

    autoTable(doc, {
        startY: 32,
        theme: 'grid',
        head: [['Date', 'Product Name', 'Quantity', 'Rate', 'Amount']],
        body: data.purchases.map((p: OilPurchase) => [
            format(p.date, "dd/MM/yyyy"),
            p.productName,
            p.quantity.toLocaleString('en-IN'),
            formatCurrencyForPdf(p.rate),
            formatCurrencyForPdf(p.amount),
        ]),
        foot: [
            [{ content: 'Total Amount', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrencyForPdf(data.totalAmount), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [22, 160, 133], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0 },
        columnStyles: { 
            2: { halign: 'right' },
            3: { halign: 'right' },
            4: { halign: 'right' },
        }
    });
    doc.save(`oil-purchase-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}
