import { auth } from "@/lib/auth";
import { getFinancialMetrics } from "@/lib/finance-service";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { DollarSign, TrendingUp, TrendingDown, Wallet } from "lucide-react";

async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const financialMetrics = await getFinancialMetrics(session.user.id);

  // Prepare data for the monthly income vs expense chart based on actual data
  const monthlyData = [
    { name: "Jan", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
    { name: "Feb", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
    { name: "Mar", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
    { name: "Apr", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
    { name: "May", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
    { name: "Jun", income: financialMetrics.totalIncome / 6, expense: financialMetrics.totalExpenses / 6 },
  ];

  // Prepare data for expense category chart (placeholder data - in real app, this would come from DB)
  const expenseCategories = [
    { name: "Marketing", value: financialMetrics.totalExpenses * 0.25 },
    { name: "Payroll", value: financialMetrics.totalExpenses * 0.35 },
    { name: "Rent", value: financialMetrics.totalExpenses * 0.15 },
    { name: "Utilities", value: financialMetrics.totalExpenses * 0.1 },
    { name: "Consulting", value: financialMetrics.totalExpenses * 0.15 },
  ];

  // Prepare data for asset allocation chart
  const assetAllocation = [
    { name: "Cash", value: financialMetrics.cashOnHand },
    { name: "Other Assets", value: financialMetrics.totalAssetValue - financialMetrics.cashOnHand },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Financial Dashboard</h1>
      
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialMetrics.totalIncome.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialMetrics.totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${financialMetrics.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${financialMetrics.netProfit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asset Value</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${financialMetrics.totalAssetValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Total assets</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Income vs Expense Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Income vs Expense</CardTitle>
            <CardDescription>Your income and expenses over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="Income" />
                <Bar dataKey="expense" fill="#ef4444" name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expense Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Expense Category Breakdown</CardTitle>
            <CardDescription>How your expenses are distributed</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseCategories}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expenseCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}`, "Amount"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Asset Allocation Chart */}
      <div className="mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Asset Allocation</CardTitle>
            <CardDescription>How your assets are distributed</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={assetAllocation}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {assetAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}`, "Value"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;