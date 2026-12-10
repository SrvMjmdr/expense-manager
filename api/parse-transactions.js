import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    transactions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          date: { type: "string", description: "YYYY-MM-DD format" },
          transaction_type: {
            type: "string",
            enum: ["income", "expense", "transfer"],
          },
          amount: { type: "number" },
          category: { type: "string" },
          transaction_name: { type: "string" },
          from_account: { type: "string" },
          to_account: { type: "string" },
          transaction_description: { type: "string" },
        },
        required: [
          "date",
          "transaction_type",
          "amount",
          "category",
          "transaction_name",
          "from_account",
          "to_account",
          "transaction_description",
        ],
      },
    },
  },
  required: ["transactions"],
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res
      .status(500)
      .json({ error: "GEMINI_API_KEY is missing in environment variables." });
  }

  try {
    const {
      date,
      expensePhonePe = "",
      expenseWallet = "",
      incomePhonePe = "",
      incomeWallet = "",
      transfers = "",
    } = req.body || {};

    const hasInput = [
      expensePhonePe,
      expenseWallet,
      incomePhonePe,
      incomeWallet,
      transfers,
    ].some((text) => text && text.trim().length > 0);

    if (!hasInput) {
      return res.status(400).json({ error: "Please enter at least one line." });
    }

    const prompt = `
You are a personal finance parser for an Indian user's expense tracker.
Parse EVERY non-empty line across the 5 input boxes below into structured transaction records.

Default Date: ${date} (use this YYYY-MM-DD date unless a line explicitly states another date).

STRICT RULES:
1. Accounts must ONLY be "PhonePe", "Wallet", or "Cash" (or "" when unused).
2. EXPENSE boxes:
   - Format per line: "<amount> <short description>"
   - transaction_type MUST be "expense".
   - PhonePe Expense box -> from_account = "PhonePe", to_account = "".
   - Wallet Expense box -> from_account = "Wallet", to_account = "".
   - Choose the best Category from: Food, Travel, Personal Care, Household, Recharge, Medicine, Groceries, Clothing, Furniture, Entertainment, Gift, Other.
   - Create a concise, clean Title-Case transaction_name (e.g., "500 mobile recharge" -> "Mobile Recharge"; "150 sensodyne" -> "Sensodyne"; "30 rail" -> "Rail"; "80 maggie" -> "Maggie").
   - Write a clear, natural transaction_description (e.g., "Bought Sensodyne toothpaste via PhonePe", "Train travel fare").
3. INCOME boxes:
   - Format per line: "<amount> <short description>"
   - transaction_type MUST be "income".
   - PhonePe Income box -> from_account = "", to_account = "PhonePe".
   - Wallet Income box -> from_account = "", to_account = "Wallet".
   - Choose the best Category from: Allowance, Freelance, Bonus, Income.
   - Create a clean transaction_name (e.g., "Allowance", "Freelance", "Bonus") and clear transaction_description.
4. TRANSFER box:
   - Format per line: "<amount> <2-letter account code> <short description>"
   - Account codes: p = PhonePe, w = Wallet, c = Cash.
     Examples: "pw" -> from_account: "PhonePe", to_account: "Wallet"
               "wc" -> from_account: "Wallet", to_account: "Cash"
               "cw" -> from_account: "Cash", to_account: "Wallet"
               "wp" -> from_account: "Wallet", to_account: "PhonePe"
               "pc" -> from_account: "PhonePe", to_account: "Cash"
               "cp" -> from_account: "Cash", to_account: "PhonePe"
   - transaction_type MUST be "transfer".
   - category MUST be "Transfer".
   - transaction_name should summarize the purpose (e.g., "Travel Kolkata", "Shopping").
   - transaction_description should be a clean sentence (e.g., "Transfer from PhonePe to Wallet for travel kolkata").
5. Ignore completely blank lines. Never invent transactions that are not in the inputs.

INPUT BOXES:
--- EXPENSE: PhonePe ---
${expensePhonePe.trim() || "(empty)"}

--- EXPENSE: Wallet ---
${expenseWallet.trim() || "(empty)"}

--- INCOME: PhonePe ---
${incomePhonePe.trim() || "(empty)"}

--- INCOME: Wallet ---
${incomeWallet.trim() || "(empty)"}

--- TRANSFER ---
${transfers.trim() || "(empty)"}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_SCHEMA,
        temperature: 0.1,
      },
    });

    const parsed = JSON.parse(response.text);
    const cleaned = (parsed.transactions || []).map((tx) => ({
      date: tx.date || date,
      transaction_type: String(tx.transaction_type || "expense").toLowerCase(),
      amount: Math.abs(Number(tx.amount) || 0),
      category: String(tx.category || "Other").trim(),
      transaction_name: String(tx.transaction_name || "Transaction").trim(),
      from_account: String(tx.from_account || "").trim(),
      to_account: String(tx.to_account || "").trim(),
      transaction_description: String(tx.transaction_description || "").trim(),
    }));

    return res.status(200).json({ transactions: cleaned });
  } catch (err) {
    console.error("Gemini parse error:", err);
    return res.status(500).json({
      error: err.message || "Failed to parse transactions with Gemini AI.",
    });
  }
}