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
import { purchaseData } from "@/lib/data"
import { format } from "date-fns"

export default function PurchasesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Fuel Purchases</CardTitle>
        <CardDescription>Log of all fuel deliveries received.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Tanker #</TableHead>
              <TableHead>Transporter</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Fuel Type</TableHead>
              <TableHead>Loading Date</TableHead>
              <TableHead>Unloading Date</TableHead>
              <TableHead className="text-right">Quantity (L)</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchaseData.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell className="font-medium">{purchase.invoice}</TableCell>
                <TableCell>{purchase.tankerNumber}</TableCell>
                <TableCell>{purchase.transporter}</TableCell>
                <TableCell>{purchase.supplier}</TableCell>
                <TableCell>{purchase.fuelType}</TableCell>
                <TableCell>{format(purchase.loadingDate, "dd/MM/yyyy")}</TableCell>
                <TableCell>{format(purchase.unloadingDate, "dd/MM/yyyy")}</TableCell>
                <TableCell className="text-right">{purchase.quantity.toLocaleString('en-IN')}</TableCell>
                <TableCell className="text-right font-medium">₹{purchase.amount.toLocaleString('en-IN')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
