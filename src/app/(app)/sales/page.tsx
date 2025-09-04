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
import { Badge } from "@/components/ui/badge"
import { salesData } from "@/lib/data"
import { format } from "date-fns"

export default function SalesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <CardDescription>A log of all recent fuel sales.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Shift</TableHead>
              <TableHead>Staff</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead className="text-right">Litres</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Payment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salesData.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>{format(sale.date, "dd/MM/yyyy HH:mm")}</TableCell>
                <TableCell>
                  <Badge variant={
                    sale.shift === 'Morning' ? 'default' 
                    : sale.shift === 'Evening' ? 'secondary' 
                    : 'outline'
                  } className="capitalize">{sale.shift}</Badge>
                </TableCell>
                <TableCell>{sale.staffName}</TableCell>
                <TableCell>{sale.fuelType}</TableCell>
                <TableCell className="text-right">{sale.litres.toFixed(2)}</TableCell>
                <TableCell className="text-right">₹{sale.rate.toFixed(2)}</TableCell>
                <TableCell className="text-right font-medium">₹{sale.amount.toLocaleString('en-IN')}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">{sale.paymentMode}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
