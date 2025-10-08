"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Trash } from "lucide-react";
import { format } from "date-fns";

// Mock function to get asset by ID - in a real app, this would be a server action
async function getAssetById(id: number) {
  // This is just a placeholder - in real implementation, fetch from database
  return {
    id,
    name: "Sample Asset",
    type: "CASH",
    initialValue: "10000.00",
    currentValue: "12000.00",
    lastUpdated: new Date()
  };
}

export default function EditAssetForm({ params }: { params: { id: string } }) {
  const [id] = useState<number>(parseInt(params.id));
  const [asset, setAsset] = useState<any>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<"CASH" | "EQUITY" | "PROPERTY" | "DEBT">("CASH");
  const [initialValue, setInitialValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAsset = async () => {
      setLoading(true);
      // Simulate API call
      const mockAsset = await getAssetById(id);
      setAsset(mockAsset);
      setName(mockAsset.name);
      setType(mockAsset.type as "CASH" | "EQUITY" | "PROPERTY" | "DEBT");
      setInitialValue(mockAsset.initialValue);
      setCurrentValue(mockAsset.currentValue);
      setLastUpdated(new Date(mockAsset.lastUpdated));
      setLoading(false);
    };

    fetchAsset();
  }, [id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would call a server action to update the asset
    console.log({
      id,
      name,
      type,
      initialValue,
      currentValue,
      lastUpdated
    });
  };

  const handleDelete = () => {
    // In a real app, this would call a server action to delete the asset
    console.log(`Deleting asset with ID: ${id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center">
        <div className="text-lg">Loading asset...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Edit Asset</h1>
        <Button variant="destructive" onClick={handleDelete}>
          <Trash className="mr-2 h-4 w-4" /> Delete
        </Button>
      </div>
      
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Asset Details</CardTitle>
            <CardDescription>Update the details for this asset</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Asset Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Business Checking Account, Tesla Stock"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="type">Asset Type</Label>
                <Select value={type} onValueChange={(v: any) => setType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="EQUITY">Equity</SelectItem>
                    <SelectItem value="PROPERTY">Property</SelectItem>
                    <SelectItem value="DEBT">Debt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="initialValue">Initial Value</Label>
                  <Input
                    id="initialValue"
                    type="number"
                    step="0.01"
                    value={initialValue}
                    onChange={(e) => setInitialValue(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="currentValue">Current Value</Label>
                  <Input
                    id="currentValue"
                    type="number"
                    step="0.01"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastUpdated">Last Updated</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {lastUpdated ? format(lastUpdated, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={lastUpdated}
                      onSelect={setLastUpdated}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="flex space-x-4">
                <Button type="submit" className="flex-1">
                  Update Asset
                </Button>
                <Button variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}