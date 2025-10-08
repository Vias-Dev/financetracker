import { auth } from "@/lib/auth";
import { getTransactionsByUserId } from "@/lib/finance-service";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlusCircle, DollarSign, TrendingUp, TrendingDown } from "lucide-react";

async function TransactionsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const transactions = await getTransactionsByUserId(session.user.id);

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Transactions</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Transaction
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    {new Date(transaction.date!).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell>
                    {transaction.type === "INCOME" ? (
                      <span className="flex items-center">
                        <TrendingUp className="mr-2 h-4 w-4 text-green-500" /> Income
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <TrendingDown className="mr-2 h-4 w-4 text-red-500" /> Expense
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {transaction.type === "INCOME" ? "+" : "-"}${parseFloat(transaction.amount || "0").toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default TransactionsPage;