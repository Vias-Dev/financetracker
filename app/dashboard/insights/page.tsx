import { auth } from "@/lib/auth";
import { getInsightsByUserId } from "@/lib/finance-service";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, TrendingUp, AlertTriangle } from "lucide-react";

async function InsightsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const insights = await getInsightsByUserId(session.user.id);

  // If no insights exist, show sample insights
  const sampleInsights = [
    {
      id: 0,
      title: "High Marketing Spend Alert",
      summary: "Your marketing spend increased by 25% this month compared to last month. Consider reviewing your marketing channels for better ROI.",
      dateGenerated: new Date(),
      userId: session.user.id,
      relatedTransactionIds: [],
    },
    {
      id: 1,
      title: "Positive Cash Flow",
      summary: "Congratulations! Your business has maintained positive cash flow for 3 consecutive months. Consider reinvesting excess funds into growth opportunities.",
      dateGenerated: new Date(Date.now() - 86400000),
      userId: session.user.id,
      relatedTransactionIds: [],
    },
    {
      id: 2,
      title: "Seasonal Trend Identified",
      summary: "Analysis shows a recurring pattern where sales peak in Q4. Consider preparing inventory and staffing accordingly for the upcoming seasonal period.",
      dateGenerated: new Date(Date.now() - 172800000),
      userId: session.user.id,
      relatedTransactionIds: [],
    }
  ];

  const insightsToShow = insights.length > 0 ? insights : sampleInsights;

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">AI Insights</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
        {insightsToShow.map((insight) => (
          <Card key={insight.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  {insight.title}
                </CardTitle>
                <Badge variant="secondary">
                  {new Date(insight.dateGenerated).toLocaleDateString()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{insight.summary}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center text-sm text-muted-foreground">
                  {insight.title.includes("Alert") ? (
                    <AlertTriangle className="h-4 w-4 mr-1 text-red-500" />
                  ) : (
                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                  )}
                  AI Generated
                </div>
                <div className="flex space-x-2">
                  <button className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded">
                    View Details
                  </button>
                  <button className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-800 px-2 py-1 rounded">
                    Dismiss
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default InsightsPage;