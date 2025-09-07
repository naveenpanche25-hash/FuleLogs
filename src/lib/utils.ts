import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const saveAsPdf = (elementId: string, fileName: string) => {
  const input = document.getElementById(elementId);
  if (input) {
    html2canvas(input, { scale: 2 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      const width = pdfWidth;
      const height = width / ratio;

      // If the content is larger than the page, we may need to split it
      // For now, we'll fit it to one page, which might shrink it.
      const finalHeight = height > pdfHeight ? pdfHeight : height;
      
      pdf.addImage(imgData, 'PNG', 0, 0, width, finalHeight);
      pdf.save(fileName);
    });
  } else {
    console.error("Element not found for PDF generation");
  }
};
