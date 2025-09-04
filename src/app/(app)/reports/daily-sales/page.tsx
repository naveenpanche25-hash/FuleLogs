
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { dailySalesData } from "@/lib/data"
import { format } from "date-fns"

export default function DailySalesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Sales Record</CardTitle>
        <CardDescription>
          A detailed summary of daily sales, stock, and variations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead className="text-right">Opening Dip (L)</TableHead>
              <TableHead className="text-right">Receipt (L)</TableHead>
              <TableHead className="text-right">Total Sales (L)</TableHead>
              <TableHead className="text-right">Testing (L)</TableHead>
              <TableHead className="text-right">Closing Dip (L)</TableHead>
              <TableHead className="text-right">Book Stock (L)</TableHead>
              <TableHead className="text-right">Variation (L)</TableHead>
              <TableHead className="text-right">Cum. Variation (L)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dailySalesData.map((record) => {
              const bookStock = record.openingDipStock + record.receipt - record.totalSales - record.testing;
              const variation = record.closingDipStock - bookStock;
              return (
                <TableRow key={record.id}>
                  <TableCell>{format(record.date, "dd/MM/yyyy")}</TableCell>
                  <TableCell className="font-medium">{record.fuelType}</TableCell>
                  <TableCell className="text-right">{record.openingDipStock.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right text-green-500">+{record.receipt.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right text-red-500">-{record.totalSales.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right text-red-500">-{record.testing.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right">{record.closingDipStock.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right font-medium">{bookStock.toLocaleString('en-IN')}</TableCell>
                  <TableCell className={`text-right font-medium ${variation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {variation.toLocaleString('en-IN', { signDisplay: 'always' })}
                  </TableCell>
                   <TableCell className={`text-right font-bold ${record.cumulativeVariation >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {record.cumulativeVariation.toLocaleString('en-IN', { signDisplay: 'always' })}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
