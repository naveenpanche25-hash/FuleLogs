
"use client"

import React from "react";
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
import { salesData, ShiftReport, Purchase, DailyStock } from "@/lib/data"
import { Badge } from "@/components/ui/badge"
import { useTanks } from "@/context/tanks-context";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { DipChart } from "@/components/dip-chart";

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
    color: "hsl(var(--chart-3))",
  },
  Card: {
    label: "Card",
    color: "hsl(var(--chart-4))",
  },
  UPI: {
    label: "UPI",
    color: "hsl(var(--chart-5))",
  },
};


type StockData = {
    fuelType: 'Petrol' | 'Diesel';
    opening: number;
    sold: number;
    purchased: number;
    closing: number;
};


export default function DashboardPage() {
  const { tanks, loading } = useTanks();
  const [stockData, setStockData] = React.useState<StockData[]>([]);

  const calculateAllTimeStock = React.useCallback(() => {
        if (loading) return;

        const shiftReports: ShiftReport[] = JSON.parse(localStorage.getItem("fuellog_shiftReports") || "[]").map((r: any) => ({ ...r, date: new Date(r.date) }));
        const purchases: Purchase[] = JSON.parse(localStorage.getItem("fuellog_purchases") || "[]").map((p: any) => ({...p, loadingDate: new Date(p.loadingDate), unloadingDate: new Date(p.unloadingDate)}));
        const dailyStocks: DailyStock[] = JSON.parse(localStorage.getItem("fuellog_dailyStocks") || "[]").map((d: any) => ({ ...d, date: new Date(d.date)}));

        const processStock = (fuelType: 'Petrol' | 'Diesel'): StockData => {
            const tankList = tanks[fuelType.toLowerCase() as 'petrol' | 'diesel'];
            if (!tankList || tankList.length === 0) {
                 return { fuelType, opening: 0, sold: 0, purchased: 0, closing: 0 };
            }
            const initialStock = tankList.reduce((acc, tank) => acc + tank.initialStock, 0);

            const totalSold = shiftReports.reduce((acc, report) => {
                 const salesInShift = report.nozzleReadings
                    .filter(nr => nr.fuelType === fuelType)
                    .reduce((sum, nr) => sum + (nr.closingReading - nr.openingReading), 0);
                const testingInShift = report.testing?.[fuelType.toLowerCase() as 'petrol' | 'diesel'] || 0;
                return acc + salesInShift + testingInShift;
            }, 0);

            const totalPurchased = purchases.reduce((acc, purchase) => {
                if (purchase.fuelType === fuelType) {
                    return acc + purchase.quantity;
                }
                return acc;
            }, 0);
            
            const closingStock = initialStock + totalPurchased - totalSold;
            
            const todayStr = format(new Date(), 'yyyy-MM-dd');
            const sortedDailyStocks = dailyStocks.sort((a,b) => b.date.getTime() - a.date.getTime());
            const latestDailyStock = sortedDailyStocks[0];

            let openingStockToday = 0;
            if (latestDailyStock) {
                const latestDateStr = format(latestDailyStock.date, 'yyyy-MM-dd');
                if (latestDateStr === todayStr) {
                    openingStockToday = latestDailyStock[fuelType.toLowerCase() as 'petrol' | 'diesel'].stock;
                } else {
                    openingStockToday = closingStock; // Fallback to all-time closing if no stock for today
                }
            } else {
                 openingStockToday = closingStock; // Fallback if no daily stock entries exist at all
            }


            return {
                fuelType,
                opening: openingStockToday,
                sold: totalSold,
                purchased: totalPurchased,
                closing: closingStock,
            };
        };

        setStockData([processStock('Petrol'), processStock('Diesel')]);
    }, [tanks, loading]);

    React.useEffect(() => {
        calculateAllTimeStock();
    }, [calculateAllTimeStock]);

    const petrolStock = stockData.find(s => s.fuelType === 'Petrol');
    const dieselStock = stockData.find(s => s.fuelType === 'Diesel');
    const petrolTank = tanks.petrol[0];
    const dieselTank = tanks.diesel[0];


  if (loading || !petrolStock || !dieselStock) {
    return <div>Loading...</div>
  }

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
                <TableHead className="text-right">Today's Opening</TableHead>
                <TableHead className="text-right">Total Sold (All Time)</TableHead>
                <TableHead className="text-right">Total Purchased (All Time)</TableHead>
                <TableHead className="text-right">Closing Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockData.map((stock) => {
                  const tankList = tanks[stock.fuelType.toLowerCase() as 'petrol' | 'diesel'];
                  const capacity = tankList.reduce((acc, tank) => acc + tank.capacity, 0);
                  if (capacity === 0) return null;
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
                          <TableCell className="text-right">{stock.opening.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right text-red-500">-{stock.sold.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right text-green-500">+{stock.purchased.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                          <TableCell className="text-right font-bold">{stock.closing.toLocaleString('en-IN', {maximumFractionDigits: 2})} L</TableCell>
                      </TableRow>
                  )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="grid gap-6 md:grid-cols-2">
         {petrolTank && (
            <Card>
                <CardHeader>
                    <CardTitle>{petrolTank.name}</CardTitle>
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
        )}
         {dieselTank && (
             <Card>
                <CardHeader>
                    <CardTitle>{dieselTank.name}</CardTitle>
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
         )}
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
                <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
                <Pie data={chartDataPayment} dataKey="total" nameKey="name" innerRadius={60} strokeWidth={5}>
                   {chartDataPayment.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={`hsl(var(--chart-${entry.name === 'Cash' ? '3' : entry.name === 'Card' ? '4' : '5'}))`}/>
                  ))}
                </Pie>
              </RechartsPieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

    