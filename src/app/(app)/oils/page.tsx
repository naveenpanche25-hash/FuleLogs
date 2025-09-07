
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
import { oilData as initialOilData, OilStock, oilDataMethods, addOilPurchase, OilPurchase } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { CirclePlus, PlusCircle } from "lucide-react";

type NewProductState = {
    brand: string;
    name: string;
    packSize: string;
    openingStock: number;
    purchaseRate: number;
    mrp: number;
}

const initialNewProductState: NewProductState = {
    brand: "",
    name: "",
    packSize: "",
    openingStock: 0,
    purchaseRate: 0,
    mrp: 0
};


export default function OilsPage() {
  const { toast } = useToast();
  const [stock, setStock] = React.useState<OilStock[]>(initialOilData);
  const [newProduct, setNewProduct] = React.useState<NewProductState>(initialNewProductState);
  
  // State for the "Add Stock" dialog
  const [selectedProduct, setSelectedProduct] = React.useState<OilStock | null>(null);
  const [quantityToAdd, setQuantityToAdd] = React.useState(1);
  const [purchaseRate, setPurchaseRate] = React.useState(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const isNumber = ['openingStock', 'purchaseRate', 'mrp'].includes(id);
    setNewProduct(prev => ({ ...prev, [id]: isNumber ? parseFloat(value) || 0 : value }));
  }

  const handleAddNewProduct = () => {
    if (newProduct.name && newProduct.brand && newProduct.packSize && newProduct.mrp > 0) {
        const newEntry: OilStock = {
            id: `oil${stock.length + 1}`,
            ...newProduct,
            received: 0,
            sold: 0,
            ...oilDataMethods
        };
        setStock(prev => [...prev, newEntry]);
        setNewProduct(initialNewProductState); // Reset form
        toast({
            title: "Product Added",
            description: `${newEntry.brand} ${newEntry.name} has been added to the inventory.`,
        });
        return true; // To close dialog
    } else {
        toast({
            title: "Missing Information",
            description: "Please fill out all required product details.",
            variant: "destructive",
        });
        return false;
    }
  }

   const handleAddStock = () => {
    if (selectedProduct && quantityToAdd > 0 && purchaseRate > 0) {
      setStock(
        stock.map((item) =>
          item.id === selectedProduct.id
            ? { ...item, received: item.received + quantityToAdd }
            : item
        )
      );

      const purchaseRecord: OilPurchase = {
          id: `op-${Date.now()}`,
          date: new Date(),
          productId: selectedProduct.id,
          productName: `${selectedProduct.brand} ${selectedProduct.name}`,
          quantity: quantityToAdd,
          rate: purchaseRate,
          amount: quantityToAdd * purchaseRate
      }
      addOilPurchase(purchaseRecord);

      toast({
        title: "Stock Added",
        description: `${quantityToAdd} unit(s) of ${selectedProduct.name} have been added to the inventory.`,
      });
      setSelectedProduct(null);
      setQuantityToAdd(1);
      setPurchaseRate(0);
      return true; // to close dialog
    }
    return false;
  };

  const openAddStockDialog = (product: OilStock) => {
    setSelectedProduct(product);
    setPurchaseRate(product.purchaseRate); // Pre-fill with the default purchase rate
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
            {/* Add New Product Dialog */}
            <Dialog onOpenChange={(isOpen) => !isOpen && setNewProduct(initialNewProductState)}>
              <DialogTrigger asChild>
                <Button><CirclePlus className="mr-2 h-4 w-4" /> Add New Product</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Oil/Lubricant Product</DialogTitle>
                  <DialogDescription>Enter the details for a new product to add it to your inventory.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="brand">Brand</Label>
                            <Input id="brand" placeholder="e.g., Castrol" value={newProduct.brand} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="name">Product Name</Label>
                            <Input id="name" placeholder="e.g., Active 4T" value={newProduct.name} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="packSize">Pack Size</Label>
                            <Input id="packSize" placeholder="e.g., 1L" value={newProduct.packSize} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="openingStock">Opening Stock (Qty)</Label>
                            <Input id="openingStock" type="number" placeholder="0" value={newProduct.openingStock || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="purchaseRate">Default Purchase Rate</Label>
                            <Input id="purchaseRate" type="number" placeholder="0.00" value={newProduct.purchaseRate || ''} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="mrp">Selling Rate (MRP)</Label>
                            <Input id="mrp" type="number" placeholder="0.00" value={newProduct.mrp || ''} onChange={handleInputChange} />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" onClick={handleAddNewProduct}>Add Product</Button>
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
              <TableHead className="text-center">Actions</TableHead>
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
                   <TableCell className="text-center">
                        <Dialog onOpenChange={(isOpen) => { if(!isOpen) { setSelectedProduct(null); setQuantityToAdd(1) }}}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => openAddStockDialog(item)}>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Stock
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                <DialogTitle>Add Stock for {selectedProduct?.name}</DialogTitle>
                                <DialogDescription>Enter the quantity and purchase rate for this delivery.</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="quantity-add">Quantity Received</Label>
                                        <Input id="quantity-add" type="number" value={quantityToAdd} onChange={(e) => setQuantityToAdd(parseInt(e.target.value, 10))} min="1" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="purchase-rate-add">Purchase Rate (per unit)</Label>
                                        <Input id="purchase-rate-add" type="number" value={purchaseRate} onChange={(e) => setPurchaseRate(parseFloat(e.target.value))} />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" onClick={handleAddStock}>Add Stock</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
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
