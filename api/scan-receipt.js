import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SCAN_SCHEMA = {
  type: "object",
  properties: {
    target_box: {
      type: "string",
      enum: [
        "expensePhonePe",
        "expenseWallet",
        "incomePhonePe",
        "incomeWallet",
        "transfers",
      ],
    },
    detected_date: {
      type: "string",
      description: "YYYY-MM-DD if clearly visible on the receipt, else empty string",
    },
    platform_or_store: {
      type: "string",
      description: "Store or app name if visible (Blinkit, Zepto, Flipkart, Amazon, PhonePe, etc.), else empty string",
    },
    is_online_order: {
      type: "boolean",
      description: "True for online orders (Blinkit, Zepto, Flipkart, Amazon, Swiggy, Zomato, etc.), false for offline paper receipts or UPI transfers",
    },
    items: {
      type: "array",
      description: "Purchased products ONLY (exclude delivery, handling, small cart, platform, packaging, or tax fee rows). For plain UPI screenshots with no items, include 1 entry for the payment.",
      items: {
        type: "object",
        properties: {
          amount: {
            type: "number",
            description: "Final price paid for this item line (plain number, no currency symbol)",
          },
          unit_qty: {
            type: "string",
            description: "Pack size/weight and quantity formatted compactly like '350g x 1', '78.9g x 1', '42g x 2', '500ml x 2', or 'x 2' if only quantity is shown. Empty string if not shown.",
          },
          name: {
            type: "string",
            description: "Exact full product name with proper capitalization, or short transaction description for UPI receipts",
          },
          transfer_code: {
            type: "string",
            description: "Only for transfers: 2-letter code ('pw', 'wc', 'cw', 'wp', 'pc', 'cp'). Empty string otherwise.",
          },
        },
        required: ["amount", "unit_qty", "name", "transfer_code"],
      },
    },
    bill_grand_total: {
      type: "number",
      description: "Final Grand Total / Bill Total / Amount Paid shown at the bottom of the bill. Set to 0 if no grand total is visible in the image.",
    },
    extra_charges_label: {
      type: "string",
      description: "Short label for extra charges if bill_grand_total > sum of items (e.g. 'online handling/delivery charges', 'delivery & packaging charges', 'GST/service charges'). Empty string if none.",
    },
    summary: {
      type: "string",
      description: "Short 5-12 word status message describing what was scanned",
    },
  },
  required: [
    "target_box",
    "detected_date",
    "platform_or_store",
    "is_online_order",
    "items",
    "bill_grand_total",
    "extra_charges_label",
    "summary",
  ],
};

function formatAmt(num) {
  const rounded = Number((Number(num) || 0).toFixed(2));
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

// Turns "350 g x 1" -> "350g x 1" and "42 g × 2" -> "42g x 2"
function normalizeUnitQty(raw) {
  return String(raw || "")
    .trim()
    .replace(/×/g, "x")
    .replace(
      /(\d+(?:\.\d+)?)\s+(g|gm|gms|kg|ml|l|ltr|pcs|pc|pack|packs|unit|units|tab|tabs|caps)\b/gi,
      "$1$2"
    )
    .replace(/\s*x\s*/gi, " x ")
    .replace(/\s+/g, " ")
    .trim();
}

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
      imageBase64,
      mimeType = "image/jpeg",
      targetBox = "auto",
      splitItems = true,
    } = req.body || {};

    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided." });
    }

    const boxInstruction =
      targetBox === "auto"
        ? `Automatically choose the best target_box:
- "expensePhonePe": Online orders (Blinkit, Zepto, Flipkart, Amazon, Swiggy, Zomato, BigBasket, Instamart, mobile recharge) or PhonePe / UPI payment sent (unless explicitly marked Cash).
- "expenseWallet": Physical paper shop receipts, local store bills, train/metro tickets, or Cash on Delivery receipts.
- "incomePhonePe": PhonePe / UPI "Received from", credited payment, refund, cashback, freelance payout.
- "incomeWallet": Cash allowance or cash bonus notes.
- "transfers": Self-transfer between PhonePe, Wallet, and Cash.`
        : `You MUST set target_box to "${targetBox}".`;

    const prompt = `
You are an expert Indian receipt and order-bill extractor for a personal expense tracker.
Examine the attached image (Blinkit, Zepto, Flipkart, Amazon, Swiggy, Zomato order screenshot, PhonePe UPI screen, or offline physical store receipt).

${boxInstruction}

EXTRACTION RULES:
1. Extract EVERY visible purchased product into the "items" array in the exact order shown.
   - "amount": the final paid price for that product line (if both MRP crossed-out price and discounted price appear, ALWAYS use the discounted/paid price).
   - "unit_qty": extract pack size/weight/volume and quantity compactly, removing space before units:
     Examples:
       "350 g x 1" -> "350g x 1"
       "78.9 g x 1" -> "78.9g x 1"
       "42 g x 2" -> "42g x 2"
       "Qty: 2, 500 ml" -> "500ml x 2"
       "Qty: 3" -> "x 3"
       If no weight or quantity is shown -> ""
   - "name": preserve the FULL exact product name with clean Title Case (e.g. "Pintola Dark Chocolate Creamy Peanut Butter", "Kurkure Schezwan Chutney Crisps", "Bingo Cheese Nachos with Free Dip").
2. DO NOT include fee rows (Handling charge, Delivery charge, Small cart fee, Rain surge, Platform fee, Packaging charge, GST/CGST/SGST, Tip) inside the "items" array.
   - Instead, put the final paid total shown at the bottom of the bill in "bill_grand_total" (e.g., Grand Total / Total Paid / To Pay).
   - If the screenshot is cropped and NO grand total is visible, set "bill_grand_total" to 0.
   - Put a concise label in "extra_charges_label" describing the fees seen on the bill:
     * For online orders (Blinkit/Zepto/Flipkart/etc.): use "online handling/delivery charges" (or mention specific extra fees if unusual, like "online delivery/surge charges").
     * For offline receipts with tax/extra fees: use "GST/extra charges" or "packaging/tax charges".
3. For plain UPI / PhonePe transfer or payment screenshots with no itemized products:
   - Put 1 entry in "items" with amount, unit_qty: "", and clear name (e.g., "Jio Mobile Recharge" or "Freelance Payment from Client").
   - Set "bill_grand_total" to 0 so no extra charge line is added.
4. For transfers: set "transfer_code" to a 2-letter code (p=PhonePe, w=Wallet, c=Cash, e.g. "pw" or "wc").
5. Extract "detected_date" in YYYY-MM-DD format ONLY if a clear date appears on the bill; otherwise "".
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: SCAN_SCHEMA,
        temperature: 0.1,
      },
    });

    const parsed = JSON.parse(response.text);
    const chosenBox = targetBox === "auto" ? parsed.target_box : targetBox;

    const validItems = (parsed.items || []).filter(
      (item) => Number(item.amount) > 0 && String(item.name || "").trim()
    );

    const itemsTotal = Number(
      validItems
        .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
        .toFixed(2)
    );
    const grandTotal = Number((Number(parsed.bill_grand_total) || 0).toFixed(2));
    const extraAmt =
      grandTotal > 0 ? Number((grandTotal - itemsTotal).toFixed(2)) : 0;

    let lines = [];

    if (splitItems) {
      // One detailed line per item: "<amount> <unit_qty> <Full Product Name>"
      lines = validItems.map((item) => {
        const amtStr = formatAmt(item.amount);
        const name = String(item.name).trim();

        if (chosenBox === "transfers" && item.transfer_code) {
          return `${amtStr} ${String(item.transfer_code).trim().toLowerCase()} ${name}`;
        }

        const unitQty = normalizeUnitQty(item.unit_qty);
        return [amtStr, unitQty, name].filter(Boolean).join(" ");
      });

      // Automatically append extra charges if Grand Total > sum of all product prices
      if (validItems.length > 0 && extraAmt >= 0.5) {
        const feeLabel =
          String(parsed.extra_charges_label || "").trim() ||
          (parsed.is_online_order
            ? "online handling/delivery charges"
            : "tax/extra charges");
        lines.push(`${formatAmt(extraAmt)} ${feeLabel}`);
      }
    } else if (validItems.length > 0) {
      // Single combined total line when user unchecks splitItems
      const finalAmt = grandTotal > 0 ? grandTotal : itemsTotal;
      const store = String(parsed.platform_or_store || "").trim();
      const previewNames = validItems
        .slice(0, 3)
        .map((i) => i.name)
        .join(", ");
      const more = validItems.length > 3 ? ` +${validItems.length - 3} more` : "";
      const desc = store ? `${store} - ${previewNames}${more}` : `${previewNames}${more}`;
      lines = [`${formatAmt(finalAmt)} ${desc}`];
    }

    return res.status(200).json({
      targetBox: chosenBox,
      detectedDate: parsed.detected_date || "",
      lines,
      summary:
        parsed.summary ||
        `Extracted ${validItems.length} item(s)${
          extraAmt >= 0.5 ? ` + ₹${formatAmt(extraAmt)} extra charges` : ""
        }.`,
    });
  } catch (err) {
    console.error("Receipt scan error:", err);
    return res.status(500).json({
      error: err.message || "Failed to scan receipt with Gemini AI.",
    });
  }
}