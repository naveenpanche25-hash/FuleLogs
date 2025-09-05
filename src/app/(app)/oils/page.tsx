
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { oilData, OilStock } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { CirclePlus, MinusCircle } from "lucide-react";

export default function OilsPage() {
  const { toast } = useToast();
  const [stock, setStock] = React.useState<OilStock[]>(oilData);
  const [selectedProduct, setSelectedProduct] = React.useState<OilStock | null>(null);
  const [quantity, setQuantity] = React.useState(1);

  const handleAddStock = () => {
    if (selectedProduct && quantity > 0) {
      setStock(
        stock.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, received: item.received + quantity }
            : item
        )
      );
      toast({
        title: "Stock Added",
        description: `${quantity} unit(s) of ${selectedProduct.name} have been added to the inventory.`,
      });
      setSelectedProduct(null);
      setQuantity(1);
      return true; // to close dialog
    }
    return false;
  };

  const handleRecordSale = () => {
    if (selectedProduct && quantity > 0) {
      const currentClosingStock = selectedProduct.getClosingStock();
      if (quantity > currentClosingStock) {
        toast({
            title: "Insufficient Stock",
            description: `Cannot sell ${quantity} units. Only ${currentClosingStock} units of ${selectedProduct.name} are available.`,
            variant: "destructive",
        });
        return false;
      }
      setStock(
        stock.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, sold: item.sold + quantity }
            : item
        )
      );
      toast({
        title: "Sale Recorded",
        description: `${quantity} unit(s) of ${selectedProduct.name} have been sold.`,
      });
      setSelectedProduct(null);
      setQuantity(1);
      return true; // to close dialog
    }
    return false;
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Oils & Lubricants</CardTitle>
          <CardDescription>
            Manage stock, sales, and profits for your oil products.
          </CardDescription>
        </div>
        <div className="flex gap-2">
            {/* Add Stock Dialog */}
            <Dialog onOpenChange={() => {setSelectedProduct(null); setQuantity(1)}}>
              <DialogTrigger asChild>
                <Button><CirclePlus className="mr-2 h-4 w-4" /> Add Stock</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Stock (Receipt Entry)</DialogTitle>
                  <DialogDescription>Select a product and enter the quantity received.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="product-select-add">Product</Label>
                        <Select onValueChange={(value) => setSelectedProduct(stock.find(p => p.id === value) || null)}>
                            <SelectTrigger id="product-select-add"><SelectValue placeholder="Select a product" /></SelectTrigger>
                            <SelectContent>
                                {stock.map(item => (
                                    <SelectItem key={item.id} value={item.id}>{item.brand} - {item.name} ({item.packSize})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="quantity-add">Quantity Received</Label>
                        <Input id="quantity-add" type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value, 10))} min="1" />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" onClick={handleAddStock}>Add Stock</Button>
                    </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Record Sale Dialog */}
             <Dialog onOpenChange={() => {setSelectedProduct(null); setQuantity(1)}}>
              <DialogTrigger asChild>
                <Button variant="outline"><MinusCircle className="mr-2 h-4 w-4" /> Record Sale</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record an Oil Sale</DialogTitle>
                  <DialogDescription>Select a product and enter the quantity sold.</DialogDescription>
                </DialogHeader>
                 <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="product-select-sale">Product</Label>
                        <Select onValueChange={(value) => setSelectedProduct(stock.find(p => p.id === value) || null)}>
                            <SelectTrigger id="product-select-sale"><SelectValue placeholder="Select a product" /></SelectTrigger>
                            <SelectContent>
                                {stock.map(item => (
                                    <SelectItem key={item.id} value={item.id}>{item.brand} - {item.name} ({item.packSize})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="quantity-sale">Quantity Sold</Label>
                        <Input id="quantity-sale" type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value, 10))} min="1" />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" onClick={handleRecordSale}>Record Sale</Button>
                    </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Pack Size</TableHead>
              <TableHead className="text-right">Opening</TableHead>
              <TableHead className="text-right">Received</TableHead>
              <TableHead className="text-right">Sold</TableHead>
              <TableHead className="text-right">Closing</TableHead>
              <TableHead className="text-right">Purchase Rate</TableHead>
              <TableHead className="text-right">Selling Rate (MRP)</TableHead>
              <TableHead className="text-right">Profit Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stock.map((item) => {
              const closingStock = item.getClosingStock();
              const profitMargin = item.getProfitMargin();
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <div className="font-medium">{item.brand}</div>
                    <div className="text-sm text-muted-foreground">{item.name}</div>
                  </TableCell>
                  <TableCell>{item.packSize}</TableCell>
                  <TableCell className="text-right">{item.openingStock}</TableCell>
                  <TableCell className="text-right text-green-500">+{item.received}</TableCell>
                  <TableCell className="text-right text-red-500">-{item.sold}</TableCell>
                  <TableCell className="text-right font-bold">{closingStock}</TableCell>
                  <TableCell className="text-right">₹{item.purchaseRate.toFixed(2)}</TableCell>
                  <TableCell className="text-right">₹{item.mrp.toFixed(2)}</TableCell>
                  <TableCell className={`text-right font-medium ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{profitMargin.toFixed(2)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
