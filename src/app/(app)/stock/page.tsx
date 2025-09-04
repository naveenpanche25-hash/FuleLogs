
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
import { DipChart } from "@/components/dip-chart"

const TANK_CAPACITY_PETROL = 20000; // in Litres
const TANK_CAPACITY_DIESEL = 30000; // in Litres

const petrolTank = {
  diameter: 2000, // mm
  length: 5409, // mm
  capacity: TANK_CAPACITY_PETROL,
};

const dieselTank = {
  diameter: 2660, // mm
  length: 6630, // mm
  capacity: TANK_CAPACITY_DIESEL,
};

export default function StockPage() {
  const petrolStock = stockData.find(s => s.fuelType === 'Petrol')!;
  const dieselStock = stockData.find(s => s.fuelType === 'Diesel')!;

  return (
    <div className="space-y-6">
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
                  const capacity = stock.fuelType === 'Petrol' ? TANK_CAPACITY_PETROL : TANK_CAPACITY_DIESEL;
                  const percentage = (stock.closing / capacity) * 100;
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Petrol Tank</CardTitle>
                 <CardDescription>
                    Diameter: {petrolTank.diameter}mm, Length: {petrolTank.length}mm
                </CardDescription>
            </CardHeader>
            <CardContent>
                <DipChart
                    tank={petrolTank}
                    currentLitres={petrolStock.closing}
                    fuelColor="hsl(var(--chart-1))"
                />
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Diesel Tank</CardTitle>
                <CardDescription>
                    Diameter: {dieselTank.diameter}mm, Length: {dieselTank.length}mm
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <DipChart
                    tank={dieselTank}
                    currentLitres={dieselStock.closing}
                    fuelColor="hsl(var(--chart-2))"
                />
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
