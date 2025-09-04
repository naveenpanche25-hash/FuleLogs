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
import { Progress } from "@/components/ui/progress"
import { stockData } from "@/lib/data"

const TANK_CAPACITY = 20000; // in Litres

export default function StockPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tank Stock Levels</CardTitle>
        <CardDescription>
          An overview of your current fuel inventory.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[150px]">Fuel Type</TableHead>
              <TableHead>Current Stock</TableHead>
              <TableHead className="text-right">Opening</TableHead>
              <TableHead className="text-right">Sold</TableHead>
              <TableHead className="text-right">Purchased</TableHead>
              <TableHead className="text-right">Closing</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stockData.map((stock) => {
                const percentage = (stock.closing / TANK_CAPACITY) * 100;
                return (
                    <TableRow key={stock.fuelType}>
                        <TableCell className="font-medium">{stock.fuelType}</TableCell>
                        <TableCell>
                            <div className="flex items-center gap-4">
                                <Progress value={percentage} className="w-[60%]" />
                                <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">{stock.opening.toLocaleString('en-IN')} L</TableCell>
                        <TableCell className="text-right text-red-500">-{stock.sold.toLocaleString('en-IN')} L</TableCell>
                        <TableCell className="text-right text-green-500">+{stock.purchased.toLocaleString('en-IN')} L</TableCell>
                        <TableCell className="text-right font-bold">{stock.closing.toLocaleString('en-IN')} L</TableCell>
                    </TableRow>
                )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
