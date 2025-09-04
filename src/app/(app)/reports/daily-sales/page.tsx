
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
import { Separator } from "@/components/ui/separator";

const petrolData = dailySalesData.filter(d => d.fuelType === 'Petrol');
const dieselData = dailySalesData.filter(d => d.fuelType === 'Diesel');

function SalesTable({ title, data }: { title: string, data: typeof petrolData }) {
    let cumulativeSales = 0;
    return (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Date</TableHead>
                  <TableHead className="text-right">Opening Dip</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                  <TableHead className="text-right">Total Stock</TableHead>
                  <TableHead className="text-right">Sale by Meter</TableHead>
                  <TableHead className="text-right">Testing</TableHead>
                  <TableHead className="text-right">Net Sale (Meter)</TableHead>
                  <TableHead className="text-right">Cum. Sales</TableHead>
                  <TableHead className="text-right">Sale by Dip</TableHead>
                  <TableHead className="text-right">Variation</TableHead>
                  <TableHead className="text-right">Cum. Variation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((record) => {
                  const totalStock = record.openingDipStock + record.receipt;
                  const netSaleByMeter = record.meterSales - record.testing;
                  cumulativeSales += netSaleByMeter;
                  const variation = netSaleByMeter - record.salesByDip;
                  return (
                    <TableRow key={record.id}>
                      <TableCell>{format(record.date, "dd/MM/yy")}</TableCell>
                      <TableCell className="text-right">{record.openingDipStock.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right text-green-500">+{record.receipt.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right font-medium">{totalStock.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.meterSales.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right text-red-500">-{record.testing.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right font-medium">{netSaleByMeter.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{cumulativeSales.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">{record.salesByDip.toLocaleString('en-IN')}</TableCell>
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


export default function DailySalesPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Daily Sales Record</CardTitle>
          <CardDescription>
            A detailed summary of daily sales, stock, and variations, separated by fuel type.
          </CardDescription>
        </CardHeader>
      </Card>
      <SalesTable title="Petrol Sales" data={petrolData} />
      <SalesTable title="Diesel Sales" data={dieselData} />
    </div>
  )
}
