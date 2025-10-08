# **Business Finance Tracker Technical Specification**

## **1\. Overview and Goal**

The goal of the Business Finance Tracker is to provide a single, integrated platform for business owners to manage and monitor their financial health (Income, Expenses, Assets) with minimal manual effort. The core value proposition is the **AI Assistant**, which translates natural language inputs into structured, actionable financial data and generates proactive insights.

**Project Scope:** Single-user (authenticated business owner) focus with robust data logging and visualization.

## **2\. Tech Stack**

| Component | Technology | Rationale |
| ----- | ----- | ----- |
| **Full-Stack Framework** | Next.js 15 (App Router) | High-performance, Server Components for secure data fetching, Server Actions for mutations. |
| **Styling & UI** | Shadcn/ui (Tailwind CSS) | Accessibility-focused, pre-built components, and rapid responsive styling. |
| **Authentication** | Better Auth | Required for secure user isolation and private data management. |
| **Database** | PostgreSQL | Robust, scalable relational database suitable for financial data integrity (ACID compliance). |
| **ORM** | Drizzle ORM | Type-safe, lightweight, and modern ORM that integrates seamlessly with Next.js and TypeScript. |
| **AI Assistant** | LLM API (e.g., Gemini/GPT-4o) | Used for **Function Calling** and **Structured JSON Output** to parse complex, conversational input into defined database records. |

## **3\. Core Features**

### **3.1. AI Assistant (Data Entry & Insights)**

The central feature, accessible via a persistent chat interface.

* **Natural Language Data Entry:** Users input plain text describing a transaction or asset change (e.g., "I paid the rent, $1500, on May 1st" or "I bought $5k of Tesla stock").  
* **LLM Function Calling:** The AI parses the text, extracts key entities (`amount`, `category`, `date`, `type`), and outputs a strictly typed JSON object suitable for Drizzle insertion.  
* **Insight Generation:** On a schedule (e.g., daily/weekly) or on user request, the AI analyzes recent transaction/asset data to generate summary reports or actionable advice (e.g., "Your Marketing spend is up 20% this month," or "You have $5,000 in unallocated income").

### **3.2. Dashboard & Visualization**

The main landing page for the user to view their business health.

* **Key Metrics:** Total Income, Total Expenses, Net Profit (L30D), Asset Valuation, Cash on Hand.  
* **Charts (Shadcn/Recharts):**  
  * Monthly Income vs. Expense Bar Chart.  
  * Expense Category Breakdown (Pie Chart).  
  * Asset Allocation (Doughnut Chart).  
* **AI Insights Feed:** A dedicated section displaying the AI-generated `insights` records, allowing users to dismiss or mark them as addressed.

### **3.3. Transaction Management**

A detailed view and management page for all financial data.

* **View & Filter:** Sortable and filterable tables for Expenses and Income by date, category, and amount.  
* **CRUD Operations:** Ability to manually Add, Edit, or Delete any transaction.  
* **Categorization:** Custom and pre-defined categories (e.g., Marketing, Payroll, Rent, Consulting Income).

## **4\. User Flow**

### **4.1. Authentication and Setup Flow**

1. User signs up/logs in via Better Auth.  
2. Upon first login, user is directed to an onboarding screen to input initial cash assets and starting date.  
3. User lands on the Dashboard.

### **4.2. AI-Driven Data Entry Flow**

1. User types a prompt into the Assistant Chat (e.g., "Got a check for $2,000 from Client X on Tuesday").  
2. Client-side application sends the text prompt to the Next.js Server Action (`/actions/ai_process_transaction`).  
3. Server Action securely calls the LLM API, providing the text and the Drizzle schema for structured output (Function Calling).  
4. LLM returns a validated JSON object (e.g., `{"type": "INCOME", "amount": 2000, "description": "Client X Payment"}`).  
5. The Server Action uses Drizzle ORM to insert the new record into the `transactions` table.  
6. The Assistant confirms the action: "Successfully logged $2,000 as Income (Client Payment)."  
7. The Dashboard automatically updates via optimistic UI and data revalidation.

## **5\. Database Schema (Drizzle ORM / PostgreSQL)**

The schema is defined in `db/schema.ts` using Drizzle's PostgreSQL syntax.

| Table Name | Column Name (Drizzle Type) | Constraints & Description |
| ----- | ----- | ----- |
| **users** | `id` (text) | **PK**. Linked to Better Auth user ID. |
|  | `email` (text) |  |
|  | `createdAt` (timestamp) |  |
| **transactions** | `id` (serial) | **PK**. Auto-incrementing unique ID. |
|  | `userId` (text) | **FK** to `users.id`. Enforces data ownership. |
|  | `type` (text) | Enum: `'INCOME'`, `'EXPENSE'`. |
|  | `category` (text) | E.g., `'Rent'`, `'Marketing'`, `'Consulting'`. |
|  | `amount` (numeric) | Transaction amount, stored with high precision. |
|  | `description` (text) | Detailed note for the transaction. |
|  | `date` (timestamp) | **Required**. Date of the transaction, parsed by AI. |
|  | `linkedAssetId` (integer) | **FK** to `assets.id`. Optional (e.g., for withdrawals). |
| **assets** | `id` (serial) | **PK**. Unique asset ID. |
|  | `userId` (text) | **FK** to `users.id`. |
|  | `name` (text) | E.g., `'Business Checking Account'`, `'TSLA Stock'`. |
|  | `type` (text) | Enum: `'CASH'`, `'EQUITY'`, `'PROPERTY'`, `'DEBT'`. |
|  | `initialValue` (numeric) | Acquisition cost or starting balance. |
|  | `currentValue` (numeric) | Latest tracked value. |
|  | `lastUpdated` (timestamp) | Last time the value was changed (manual or API update). |
| **insights** | `id` (serial) | **PK**. |
|  | `userId` (text) | **FK** to `users.id`. |
|  | `title` (text) | AI-generated title (e.g., "High Spend Alert"). |
|  | `summary` (text) | The detailed insight/advice generated by the LLM. |
|  | `dateGenerated` (timestamp) | When the insight was created. |
|  | `relatedTransactionIds` (jsonb) | A list of transaction/asset IDs relevant to the insight, stored as a JSON array for flexible linking. |

## **6\. Technical Implementation Details**

### **6.1. Next.js 15 & Data Flow**

* **Server Components:** The Dashboard and Transaction Tables will be built using Server Components to securely fetch data directly from Drizzle ORM on the server, minimizing client-side bundles.  
* **Server Actions:** All data mutations (AI input, manual CRUD) will use Server Actions, providing built-in authentication and security checks before database access.

### **6.2. LLM API Integration**

The LLM is implemented using a **structured generation** pattern:

1. **System Prompt:** The LLM is instructed to act as a "World-Class Business Financial Analyst" and is provided with the full, current Drizzle schema (Transaction and Asset tables) for context.  
2. **User Input:** The user's natural language request is passed.  
3. **Function/Tool Definition:** A function/tool, `logTransaction(type, amount, category, date, description)`, is defined and passed to the LLM.  
4. **Output:** The LLM's primary task is to respond by **calling this function** with the extracted arguments in a guaranteed JSON format, ensuring type-safe data that can be immediately validated (using Zod) and inserted into the Postgres database via Drizzle.  
5. **Error Handling:** If the LLM cannot parse the input, it will be instructed to return a specific JSON response `{ "error": "Incomplete data provided." }`, which the Server Action can use to prompt the user for clarification.

The integration video below shows how to set up Drizzle ORM and Postgres in a modern Next.js project structure, which is the necessary foundation for this specification.

This guide on [Drizzle ORM Setup in Next.js 15 – Complete Beginner's Guide](https://www.youtube.com/watch?v=Z3JxYAxQ1VY) will give you a great start on setting up the Drizzle and Next.js foundation for this project.

