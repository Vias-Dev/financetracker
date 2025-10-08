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

// Mock function to get transaction by ID - in a real app, this would be a server action
async function getTransactionById(id: number) {
  // This is just a placeholder - in real implementation, fetch from database
  return {
    id,
    type: "EXPENSE",
    category: "Marketing",
    amount: "1500.00",
    description: "Google Ads payment",
    date: new Date(),
    linkedAssetId: null
  };
}

export default function EditTransactionForm({ params }: { params: { id: string } }) {
  const [id] = useState<number>(parseInt(params.id));
  const [transaction, setTransaction] = useState<any>(null);
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [linkedAssetId, setLinkedAssetId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransaction = async () => {
      setLoading(true);
      // Simulate API call
      const mockTransaction = await getTransactionById(id);
      setTransaction(mockTransaction);
      setType(mockTransaction.type as "INCOME" | "EXPENSE");
      setCategory(mockTransaction.category);
      setAmount(mockTransaction.amount);
      setDescription(mockTransaction.description);
      setDate(new Date(mockTransaction.date));
      setLinkedAssetId(mockTransaction.linkedAssetId?.toString() || undefined);
      setLoading(false);
    };

    fetchTransaction();
  }, [id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would call a server action to update the transaction
    console.log({
      id,
      type,
      category,
      amount,
      description,
      date,
      linkedAssetId: linkedAssetId || null
    });
  };

  const handleDelete = () => {
    // In a real app, this would call a server action to delete the transaction
    console.log(`Deleting transaction with ID: ${id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center">
        <div className="text-lg">Loading transaction...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Edit Transaction</h1>
        <Button variant="destructive" onClick={handleDelete}>
          <Trash className="mr-2 h-4 w-4" /> Delete
        </Button>
      </div>
      
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Transaction Details</CardTitle>
            <CardDescription>Update the details for this transaction</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select value={type} onValueChange={(v: any) => setType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INCOME">Income</SelectItem>
                      <SelectItem value="EXPENSE">Expense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Rent, Marketing, Consulting"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details about this transaction"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="linkedAssetId">Linked Asset (Optional)</Label>
                <Input
                  id="linkedAssetId"
                  type="number"
                  value={linkedAssetId || ""}
                  onChange={(e) => setLinkedAssetId(e.target.value || undefined)}
                  placeholder="Asset ID to link (e.g., for withdrawals)"
                />
              </div>
              
              <div className="flex space-x-4">
                <Button type="submit" className="flex-1">
                  Update Transaction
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