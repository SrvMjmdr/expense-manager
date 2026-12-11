import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VALID_BOXES = [
  "expensePhonePe",
  "expenseWallet",
  "incomePhonePe",
  "incomeWallet",
  "transfers",
];

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    target_box: {
      type: "string",
      enum: VALID_BOXES,
    },
    detected_date: {
      type: "string",
      description: "YYYY-MM-DD if clearly visible on the receipt/screenshot, otherwise empty string",
    },
    lines: {
      type: "array",
      items: { type: "string" },
      description: "Short entry lines formatted for the target box",
    },
    summary: {
      type: "string",
      description: "Short 4-8 word summary of what was scanned",
    },
  },
  required: ["target_box", "detected_date", "lines", "summary"],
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
      imageBase64 = "",
      mimeType = "image/jpeg",
      targetBox = "auto",
    } = req.body || {};

    if (!imageBase64) {
      return res.status(400).json({ error: "No image data provided." });
    }

    const isAuto = targetBox === "auto" || !VALID_BOXES.includes(targetBox);

    const boxGuidance = isAuto
      ? `Decide the best target_box automatically:
- "expensePhonePe": PhonePe/GPay/Paytm/UPI "Paid to..." screenshots, online shopping orders (Blinkit, Zepto, Flipkart, Amazon, Swiggy, Zomato, BigBasket, Myntra), mobile recharges, or online utility bills.
- "incomePhonePe": PhonePe/GPay/UPI "Received from...", bank credit alerts, cashback, refunds, or freelance payouts.
- "expenseWallet": Physical paper shop receipts, grocery/pharmacy cash memos, handwritten bills, or train/metro/bus tickets with no UPI/online indicator.
- "incomeWallet": Cash received notes or pocket-money receipts.
- "transfers": Self-transfer screenshots moving money between PhonePe, Wallet, and Cash.`
      : `The user explicitly chose target_box = "${targetBox}". You MUST return target_box = "${targetBox}" and format the lines strictly for that box.`;

    const prompt = `
You are a receipt and payment screenshot scanner for an Indian personal expense tracker.
Inspect the attached image (receipt, PhonePe/UPI payment screenshot, Blinkit/Zepto/Flipkart/Amazon order bill, or transaction list) and convert it into clean shorthand lines.

${boxGuidance}

LINE FORMAT RULES:
1. For "expensePhonePe" or "expenseWallet":
   - Format: "<amount> <short description>"
   - Example: "245 blinkit milk, bread, eggs"
   - Example: "190 sensodyne toothpaste"
   - Example: "500 jio mobile recharge"
2. For "incomePhonePe" or "incomeWallet":
   - Format: "<amount> <short source/reason>"
   - Example: "1500 freelance payment from client"
   - Example: "500 allowance received"
3. For "transfers":
   - Format: "<amount> <2-letter code> <short reason>"
   - Codes: p = PhonePe, w = Wallet, c = Cash (e.g., "pw" = PhonePe to Wallet, "wc" = Wallet to Cash).
   - Example: "500 pw wallet top-up"

IMPORTANT EXTRACTION RULES:
- Use plain numbers only (no ₹ symbol, no commas, e.g. 1250 or 45.50).
- For a SINGLE bill/invoice/order (Blinkit, Zepto, Flipkart, restaurant, shop receipt): output ONE single line using the FINAL PAID GRAND TOTAL (after discounts, GST, and delivery/handling fees) and mention the store + top 2-4 items in the description. Do NOT split a single invoice into separate item lines that fail to match the paid total.
- ONLY output multiple lines if the screenshot is a transaction history screen showing multiple independent payments.
- Extract detected_date in YYYY-MM-DD format if a clear date appears on the receipt/screenshot; otherwise return "".
- If the image is NOT a receipt, bill, or payment screenshot, return an empty lines array and explain briefly in summary.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_SCHEMA,
        temperature: 0.1,
      },
    });

    const parsed = JSON.parse(response.text);
    const finalBox = isAuto
      ? VALID_BOXES.includes(parsed.target_box)
        ? parsed.target_box
        : "expensePhonePe"
      : targetBox;

    const lines = (parsed.lines || [])
      .map((line) => String(line).trim())
      .filter(Boolean);

    return res.status(200).json({
      targetBox: finalBox,
      detectedDate: String(parsed.detected_date || "").trim(),
      lines,
      summary: String(parsed.summary || "").trim(),
    });
  } catch (err) {
    console.error("Gemini vision scan error:", err);
    return res.status(500).json({
      error: err.message || "Failed to scan receipt with Gemini AI.",
    });
  }
}