import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const saveAsPdf = async (elementId: string, fileName: string) => {
  const input = document.getElementById(elementId);
  if (input) {
    // Add a temporary class to the body to apply print-friendly styles
    document.body.classList.add('pdf-export-mode');

    try {
      const canvas = await html2canvas(input, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: null, // Use element's background
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      
      let width = pdfWidth;
      let height = width / ratio;
      
      // If height is greater than PDF height, it will be clipped.
      // For multi-page, more complex logic is needed. Here we fit to page.
      if (height > pdfHeight) {
          height = pdfHeight;
          width = height * ratio;
      }
      
      const x = (pdfWidth - width) / 2; // Center the content

      pdf.addImage(imgData, 'PNG', x, 10, width, height); // Added top margin
      pdf.save(fileName);

    } catch (error) {
      console.error("Failed to generate PDF", error);
    } finally {
      // IMPORTANT: Remove the class after generation
      document.body.classList.remove('pdf-export-mode');
    }

  } else {
    console.error("Element not found for PDF generation");
  }
};
