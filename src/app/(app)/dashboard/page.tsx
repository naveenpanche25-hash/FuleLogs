"use client"

import { BarChart, CreditCard, Droplets, Wallet } from "lucide-react"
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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart as RechartsPieChart, Cell } from "recharts"
import { salesData, stockData } from "@/lib/data"
import { Badge } from "@/components/ui/badge"

const totalRevenue = salesData.reduce((acc, sale) => acc + sale.amount, 0);
const totalLitres = salesData.reduce((acc, sale) => acc + sale.litres, 0);

const salesByFuel = salesData.reduce((acc, sale) => {
    if (!acc[sale.fuelType]) {
        acc[sale.fuelType] = { name: sale.fuelType, total: 0 };
    }
    acc[sale.fuelType].total += sale.amount;
    return acc;
}, {} as Record<string, {name: string, total: number}>);
const chartDataFuel = Object.values(salesByFuel);

const salesByPayment = salesData.reduce((acc, sale) => {
    if (!acc[sale.paymentMode]) {
        acc[sale.paymentMode] = { name: sale.paymentMode, total: 0 };
    }
    acc[sale.paymentMode].total += sale.amount;
    return acc;
}, {} as Record<string, {name: string, total: number}>);
const chartDataPayment = Object.values(salesByPayment);


const chartConfig: ChartConfig = {
  total: {
    label: "Sales",
  },
  Petrol: {
    label: "Petrol",
    color: "hsl(var(--chart-1))",
  },
  Diesel: {
    label: "Diesel",
    color: "hsl(var(--chart-2))",
  },
};

const paymentChartConfig: ChartConfig = {
  total: {
    label: "Sales",
  },
  Cash: {
    label: "Cash",
    color: "hsl(var(--chart-1))",
  },
  Card: {
    label: "Card",
    color: "hsl(var(--chart-2))",
  },
  UPI: {
    label: "UPI",
    color: "hsl(var(--chart-3))",
  },
};

const COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
];

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Litres Sold</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLitres.toLocaleString('en-IN')} L</div>
            <p className="text-xs text-muted-foreground">+180.1 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Credit</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹7,500</div>
            <p className="text-xs text-muted-foreground">Local Transport Co. (Unpaid)</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales by Fuel Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <RechartsBarChart accessibilityLayer data={chartDataFuel} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid horizontal={false} />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={60} />
                <XAxis dataKey="total" type="number" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="total" radius={5}>
                    {chartDataFuel.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={entry.name === 'Petrol' ? "hsl(var(--chart-1))" : "hsl(var(--chart-2))"} />
                    ))}
                </Bar>
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sales by Payment Mode</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ChartContainer config={paymentChartConfig} className="h-[250px] w-full max-w-[250px]">
              <RechartsPieChart>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Pie data={chartDataPayment} dataKey="total" nameKey="name" innerRadius={60} strokeWidth={5}>
                   {chartDataPayment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </RechartsPieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Current Tank Stock</CardTitle>
          <CardDescription>Live levels of fuel in your tanks.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fuel Type</TableHead>
                <TableHead className="text-right">Opening Stock (L)</TableHead>
                <TableHead className="text-right">Sold (L)</TableHead>
                <TableHead className="text-right">Purchased (L)</TableHead>
                <TableHead className="text-right">Closing Stock (L)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockData.map((stock) => (
                <TableRow key={stock.fuelType}>
                  <TableCell className="font-medium">{stock.fuelType}</TableCell>
                  <TableCell className="text-right">{stock.opening.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right text-red-500">-{stock.sold.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right text-green-500">+{stock.purchased.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right font-semibold">{stock.closing.toLocaleString('en-IN')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
