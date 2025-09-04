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
import { creditData } from "@/lib/data"
import { format } from "date-fns"

export default function CreditPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Credit Ledger</CardTitle>
        <CardDescription>
          Tracking of all credit sales and payment statuses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creditData.map((credit) => (
              <TableRow key={credit.id}>
                <TableCell>{format(credit.date, "dd/MM/yyyy")}</TableCell>
                <TableCell className="font-medium">{credit.customer}</TableCell>
                <TableCell>{credit.fuelType}</TableCell>
                <TableCell className="text-right font-medium">₹{credit.amount.toLocaleString('en-IN')}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={credit.status === 'Paid' ? 'secondary' : 'destructive'}>
                    {credit.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
