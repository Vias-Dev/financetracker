"use server";

import { db } from "@/db";
import { transactions, assets, insights } from "@/db/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";

// Transaction Services
export async function getTransactionsByUserId(userId: string) {
  return await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.date));
}

export async function createTransaction(data: {
  userId: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  amount: string;
  description: string;
  date: Date;
  linkedAssetId?: number;
}) {
  return await db.insert(transactions).values(data).returning();
}

export async function updateTransaction(id: number, data: Partial<typeof transactions.$inferInsert>) {
  return await db
    .update(transactions)
    .set(data)
    .where(eq(transactions.id, id))
    .returning();
}

export async function deleteTransaction(id: number) {
  return await db.delete(transactions).where(eq(transactions.id, id)).returning();
}

// Asset Services
export async function getAssetsByUserId(userId: string) {
  return await db
    .select()
    .from(assets)
    .where(eq(assets.userId, userId));
}

export async function createAsset(data: {
  userId: string;
  name: string;
  type: "CASH" | "EQUITY" | "PROPERTY" | "DEBT";
  initialValue: string;
  currentValue: string;
  lastUpdated: Date;
}) {
  return await db.insert(assets).values(data).returning();
}

export async function updateAsset(id: number, data: Partial<typeof assets.$inferInsert>) {
  return await db
    .update(assets)
    .set(data)
    .where(eq(assets.id, id))
    .returning();
}

export async function deleteAsset(id: number) {
  return await db.delete(assets).where(eq(assets.id, id)).returning();
}

// Insight Services
export async function getInsightsByUserId(userId: string) {
  return await db
    .select()
    .from(insights)
    .where(eq(insights.userId, userId))
    .orderBy(desc(insights.dateGenerated));
}

export async function createInsight(data: {
  userId: string;
  title: string;
  summary: string;
  dateGenerated: Date;
  relatedTransactionIds: any;
}) {
  return await db.insert(insights).values(data).returning();
}

export async function updateInsight(id: number, data: Partial<typeof insights.$inferInsert>) {
  return await db
    .update(insights)
    .set(data)
    .where(eq(insights.id, id))
    .returning();
}

export async function deleteInsight(id: number) {
  return await db.delete(insights).where(eq(insights.id, id)).returning();
}

// Financial Metrics Helper Functions
export async function getFinancialMetrics(userId: string) {
  // Get transactions for the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const allTransactions = await db
    .select()
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      gte(transactions.date, thirtyDaysAgo)
    ));

  const income = allTransactions
    .filter(t => t.type === "INCOME")
    .reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

  const expenses = allTransactions
    .filter(t => t.type === "EXPENSE")
    .reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

  // Get assets
  const userAssets = await db
    .select()
    .from(assets)
    .where(eq(assets.userId, userId));

  const totalAssetValue = userAssets.reduce(
    (sum, asset) => sum + parseFloat(asset.currentValue || "0"),
    0
  );

  // Calculate cash on hand (CASH type assets)
  const cashAssets = userAssets
    .filter(a => a.type === "CASH")
    .reduce((sum, asset) => sum + parseFloat(asset.currentValue || "0"), 0);

  return {
    totalIncome: income,
    totalExpenses: expenses,
    netProfit: income - expenses,
    totalAssetValue,
    cashOnHand: cashAssets,
    financialData: allTransactions,
    assets: userAssets
  };
}