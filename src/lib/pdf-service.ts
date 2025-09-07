

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";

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

const formatCurrency = (value: number) => {
    return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
}

export const generateCreditReportPdf = (data: CreditReportData) => {
    const doc = new jsPDF();

    // Report Header
    doc.setFontSize(18);
    doc.text(data.pumpName, 14, 22);
    doc.setFontSize(11);
    doc.text("Customer Credit Report", 14, 30);
    doc.setFontSize(10);
    doc.text(`Report Date: ${format(data.reportDate, "dd/MM/yyyy")}`, 14, 35);
    
    // Customer Details
    doc.text(`Customer: ${data.customerName}`, 14, 45);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Pending Balance: ${formatCurrency(data.totalPending)}`, 14, 50);
    doc.setFont("helvetica", "normal");


    // Table
    autoTable(doc, {
        startY: 60,
        head: [['Date', 'Particulars', 'Type', 'Credit (Dr)', 'Debit (Cr)', 'Balance']],
        body: data.transactions.map(txn => [
            format(txn.date, "dd/MM/yyyy"),
            txn.fuelType,
            txn.type,
            txn.credit > 0 ? formatCurrency(txn.credit) : '-',
            txn.debit > 0 ? formatCurrency(txn.debit) : '-',
            formatCurrency(txn.balance)
        ]),
        foot: [
            [{ content: 'Total Pending Balance', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } }, { content: formatCurrency(data.totalPending), styles: { halign: 'right', fontStyle: 'bold' } }]
        ],
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        footStyles: { fillColor: [230, 230, 230], textColor: 0 },
        styles: { fontSize: 10 },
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
