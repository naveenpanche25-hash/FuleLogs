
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
import { Button } from "@/components/ui/button"
import { creditData } from "@/lib/data"
import { format } from "date-fns"
import { MessageCircle } from "lucide-react"
import Link from "next/link"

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
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creditData.map((credit) => {
              const reminderMessage = `Dear ${credit.customer}, this is a friendly reminder that your payment of ₹${credit.amount.toLocaleString('en-IN')} is due. Thank you!`;
              const whatsappUrl = `https://wa.me/${credit.phone}?text=${encodeURIComponent(reminderMessage)}`;

              return (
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
                  <TableCell className="text-center">
                    {credit.status === 'Unpaid' && credit.phone && (
                      <Button asChild variant="outline" size="sm">
                        <Link href={whatsappUrl} target="_blank">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          Send Reminder
                        </Link>
                      </Button>
                    )}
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
