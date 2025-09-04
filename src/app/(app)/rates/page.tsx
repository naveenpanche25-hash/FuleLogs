
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRates } from "@/context/rates-context";
import { useToast } from "@/hooks/use-toast";
import { IndianRupee } from "lucide-react";

export default function RatesPage() {
  const { rates, setRates } = useRates();
  const { toast } = useToast();
  const [localRates, setLocalRates] = React.useState(rates);

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLocalRates((prev) => ({ ...prev, [id]: parseFloat(value) || 0 }));
  };

  const handleSave = () => {
    setRates(localRates);
    toast({
      title: "Rates Updated",
      description: "The fuel rates have been successfully saved.",
    });
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Manage Fuel Rates</CardTitle>
        <CardDescription>
          Set the current selling price for each fuel type. These rates will be
          used automatically in all new shift entries.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="petrol" className="text-lg font-medium">
            Petrol Rate
          </Label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="petrol"
              type="number"
              className="pl-10 text-lg"
              placeholder="0.00"
              value={localRates.petrol}
              onChange={handleRateChange}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="diesel" className="text-lg font-medium">
            Diesel Rate
          </Label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="diesel"
              type="number"
              className="pl-10 text-lg"
              placeholder="0.00"
              value={localRates.diesel}
              onChange={handleRateChange}
            />
          </div>
        </div>
        <Button size="lg" className="w-full" onClick={handleSave}>
          Save Rates
        </Button>
      </CardContent>
    </Card>
  );
}
