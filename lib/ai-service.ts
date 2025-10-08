"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Using gemini-pro for now

// Define Zod schemas for validation
const TransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number"),
  description: z.string(),
  date: z.string().datetime({ message: "Date must be in ISO 8601 format" }),
});

const AssetSchema = z.object({
  name: z.string(),
  type: z.enum(["CASH", "EQUITY", "PROPERTY", "DEBT"]),
  initialValue: z.string().regex(/^\d+(\.\d{1,2})?$/, "Value must be a valid number"),
  currentValue: z.string().regex(/^\d+(\.\d{1,2})?$/, "Value must be a valid number"),
});

const InsightSchema = z.object({
  title: z.string(),
  summary: z.string(),
});

type TransactionData = z.infer<typeof TransactionSchema>;
type AssetData = z.infer<typeof AssetSchema>;
type InsightData = z.infer<typeof InsightSchema>;

export async function processNaturalLanguageInput(input: string) {
  try {
    // Define the system prompt with the schema
    const systemPrompt = `
      You are a world-class business financial analyst. Your role is to parse natural language input and extract structured financial data. 
      
      You will receive natural language input from users describing transactions, assets, or other financial events.
      
      For transactions, respond with JSON in this format:
      {
        "type": "INCOME" or "EXPENSE",
        "category": "the category of the transaction",
        "amount": "the amount as a string (e.g., \"1500.00\")",
        "description": "a detailed description",
        "date": "ISO 8601 date string (e.g., \"2023-05-01T00:00:00.000Z\")"
      }
      
      For assets, respond with JSON in this format:
      {
        "name": "the name of the asset",
        "type": "CASH", "EQUITY", "PROPERTY", or "DEBT",
        "initialValue": "the initial value as a string (e.g., \"5000.00\")",
        "currentValue": "the current value as a string (e.g., \"5000.00\")"
      }
      
      If you cannot parse the input or if essential information is missing, respond with:
      {
        "error": "specific error message explaining what is missing"
      }
      
      Examples of valid inputs:
      - "I paid rent $1500 on May 1st"
      - "Got a check for $2000 from Client X yesterday"
      - "I bought $5000 of Tesla stock last week"
      - "I have $10000 in my business checking account"
    `;

    const result = await model.generateContent({
      contents: [{
        role: "user",
        parts: [
          { text: systemPrompt },
          { text: `Input: ${input}` }
        ]
      }]
    });

    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No valid JSON found in response");
    }

    const parsedData = JSON.parse(jsonMatch[0]);
    
    // Validate the response based on what type of data it contains
    if (parsedData.error) {
      return { error: parsedData.error };
    }

    if (parsedData.type && (parsedData.type === "INCOME" || parsedData.type === "EXPENSE")) {
      // It's a transaction
      const transaction = TransactionSchema.safeParse(parsedData);
      if (!transaction.success) {
        return { error: `Validation error: ${transaction.error.message}` };
      }
      return { transaction: transaction.data };
    } else if (parsedData.name && parsedData.type && 
               (parsedData.type === "CASH" || parsedData.type === "EQUITY" || 
                parsedData.type === "PROPERTY" || parsedData.type === "DEBT")) {
      // It's an asset
      const asset = AssetSchema.safeParse(parsedData);
      if (!asset.success) {
        return { error: `Validation error: ${asset.error.message}` };
      }
      return { asset: asset.data };
    } else {
      // Not sure what type of data this is
      return { error: "Unrecognized data format" };
    }
  } catch (error) {
    console.error("Error processing natural language input:", error);
    return { error: "Failed to process input. Please try rephrasing your request." };
  }
}

// Function to generate insights based on financial data
export async function generateInsights(financialData: any) {
  try {
    const systemPrompt = `
      You are a financial analyst providing business insights. Analyze the provided financial data and generate meaningful insights for the business owner.
      
      Consider:
      - Expense patterns and trends
      - Income sources and stability
      - Cash flow patterns
      - Asset allocation
      - Potential areas for improvement or concern
      
      Response format: JSON with title and summary fields:
      {
        "title": "Brief title of the insight",
        "summary": "Detailed explanation of the insight and recommendations"
      }
    `;

    const prompt = `Analyze this financial data and generate insights:\n\n${JSON.stringify(financialData, null, 2)}`;

    const result = await model.generateContent({
      contents: [{
        role: "user",
        parts: [
          { text: systemPrompt },
          { text: prompt }
        ]
      }]
    });

    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No valid JSON found in response");
    }

    const parsedData = JSON.parse(jsonMatch[0]);
    const insight = InsightSchema.safeParse(parsedData);
    
    if (!insight.success) {
      throw new Error(`Validation error: ${insight.error.message}`);
    }

    return insight.data;
  } catch (error) {
    console.error("Error generating insights:", error);
    return null;
  }
}