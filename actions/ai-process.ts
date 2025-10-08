"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { 
  createTransaction as createTransactionInDB,
  createAsset as createAssetInDB,
  getFinancialMetrics
} from "@/lib/finance-service";
import { processNaturalLanguageInput } from "@/lib/ai-service";

export async function processTransactionWithAI(input: string) {
  try {
    // Verify user is authenticated
    const session = await auth();
    if (!session?.user) {
      throw new Error("User not authenticated");
    }

    // Process the natural language input
    const result = await processNaturalLanguageInput(input);
    
    if (result.error) {
      return { error: result.error };
    }

    // If it's a transaction, save it to the DB
    if (result.transaction) {
      const transactionData = {
        ...result.transaction,
        userId: session.user.id,
        amount: result.transaction.amount,
        date: new Date(result.transaction.date)
      };

      const [newTransaction] = await createTransactionInDB(transactionData);
      
      // Revalidate dashboard data
      revalidatePath("/dashboard");
      
      return { 
        success: true, 
        message: `Successfully logged ${result.transaction.type.toLowerCase()} of $${result.transaction.amount}`, 
        transaction: newTransaction 
      };
    }
    
    // If it's an asset, save it to the DB
    if (result.asset) {
      const assetData = {
        ...result.asset,
        userId: session.user.id,
        initialValue: result.asset.initialValue,
        currentValue: result.asset.currentValue,
        lastUpdated: new Date()
      };

      const [newAsset] = await createAssetInDB(assetData);
      
      // Revalidate dashboard data
      revalidatePath("/dashboard");
      
      return { 
        success: true, 
        message: `Successfully logged asset: ${result.asset.name}`, 
        asset: newAsset 
      };
    }

    return { error: "Unexpected response from AI service" };
  } catch (error) {
    console.error("Error processing transaction with AI:", error);
    return { error: "Failed to process transaction with AI" };
  }
}

import { createInsight } from "@/lib/finance-service";
import { generateInsights } from "@/lib/ai-service";

// Server action to generate insights
export async function generateAndSaveInsights() {
  try {
    // Verify user is authenticated
    const session = await auth();
    if (!session?.user) {
      throw new Error("User not authenticated");
    }

    // Get user's financial data
    const financialMetrics = await getFinancialMetrics(session.user.id);
    
    // Generate insights using AI
    const insightData = await generateInsights(financialMetrics);
    
    if (insightData) {
      // Save the insight to the database
      await createInsight({
        userId: session.user.id,
        title: insightData.title,
        summary: insightData.summary,
        dateGenerated: new Date(),
        relatedTransactionIds: [] // For now, we're not linking to specific transactions
      });
      
      return { 
        success: true, 
        message: "Insights generated and saved successfully" 
      };
    } else {
      return { 
        success: false, 
        message: "Could not generate insights at this time" 
      };
    }
  } catch (error) {
    console.error("Error generating insights:", error);
    return { error: "Failed to generate insights" };
  }
}