"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Sparkles, RotateCcw } from "lucide-react";
import { generateAndSaveInsights } from "@/actions/ai-process";

export default function InsightGeneratorPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");

  const handleGenerateInsights = async () => {
    setIsGenerating(true);
    setMessage("");
    
    try {
      const result = await generateAndSaveInsights();
      
      if (result.error) {
        setMessage(`Error: ${result.error}`);
      } else {
        setMessage(result.message || "Insights generated successfully!");
      }
    } catch (error) {
      setMessage("An error occurred while generating insights.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Insight Generator</h1>
      
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Generate AI Insights
            </CardTitle>
            <CardDescription>
              Analyze your financial data to get personalized insights and recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-800 mb-2">How it works</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-blue-700">
                  <li>Our AI analyzes your income, expenses, and assets</li>
                  <li>Identifies trends and patterns in your financial data</li>
                  <li>Provides actionable insights and recommendations</li>
                  <li>Highlights potential areas for improvement</li>
                </ul>
              </div>
              
              <div className="flex flex-col items-center">
                <Button 
                  onClick={handleGenerateInsights} 
                  disabled={isGenerating}
                  className="w-full max-w-sm"
                >
                  {isGenerating ? (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                      Generating Insights...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Insights Now
                    </>
                  )}
                </Button>
                
                {message && (
                  <div className={`mt-4 p-3 rounded-lg w-full max-w-sm text-center ${
                    message.includes("Error") 
                      ? "bg-red-50 text-red-800 border border-red-200" 
                      : "bg-green-50 text-green-800 border border-green-200"
                  }`}>
                    {message}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Insights</CardTitle>
            <CardDescription>
              Your latest AI-generated financial insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium">Expense Pattern Identified</h3>
                  <Badge variant="secondary">Today</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Your marketing spend increased by 25% this month compared to last month. Consider reviewing your marketing channels for better ROI.
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium">Positive Cash Flow</h3>
                  <Badge variant="secondary">2 days ago</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Congratulations! Your business has maintained positive cash flow for 3 consecutive months. Consider reinvesting excess funds into growth opportunities.
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium">Seasonal Trend Alert</h3>
                  <Badge variant="secondary">1 week ago</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Analysis shows a recurring pattern where sales peak in Q4. Consider preparing inventory and staffing accordingly for the upcoming seasonal period.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}