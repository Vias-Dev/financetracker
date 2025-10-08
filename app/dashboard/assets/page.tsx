import { auth } from "@/lib/auth";
import { getAssetsByUserId } from "@/lib/finance-service";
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
import { PlusCircle, DollarSign, Wallet, Building, PieChart } from "lucide-react";

async function AssetsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const assets = await getAssetsByUserId(session.user.id);

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Assets</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Asset
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Asset Portfolio</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Initial Value</TableHead>
                <TableHead>Current Value</TableHead>
                <TableHead className="text-right">Gain/Loss</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map((asset) => {
                const initialValue = parseFloat(asset.initialValue || "0");
                const currentValue = parseFloat(asset.currentValue || "0");
                const gainLoss = currentValue - initialValue;
                const gainLossPercent = initialValue !== 0 ? (gainLoss / initialValue) * 100 : 0;
                
                return (
                  <TableRow key={asset.id}>
                    <TableCell className="font-medium">{asset.name}</TableCell>
                    <TableCell>
                      {asset.type === "CASH" && <span className="flex items-center"><Wallet className="mr-2 h-4 w-4" /> Cash</span>}
                      {asset.type === "EQUITY" && <span className="flex items-center"><PieChart className="mr-2 h-4 w-4" /> Equity</span>}
                      {asset.type === "PROPERTY" && <span className="flex items-center"><Building className="mr-2 h-4 w-4" /> Property</span>}
                      {asset.type === "DEBT" && <span className="flex items-center"><DollarSign className="mr-2 h-4 w-4" /> Debt</span>}
                    </TableCell>
                    <TableCell>${initialValue.toFixed(2)}</TableCell>
                    <TableCell>${currentValue.toFixed(2)}</TableCell>
                    <TableCell className={`text-right ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {gainLoss >= 0 ? '+' : ''}{gainLoss.toFixed(2)} ({gainLossPercent.toFixed(2)}%)
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default AssetsPage;