const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Fraud detection — 3-layer scoring
async function scoreFraud(txData, userHistory) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
You are a banking fraud detection AI. Score this transaction from 0-100.

Transaction:
- Amount: ₹${txData.amount}
- Merchant: ${txData.merchant}
- Category: ${txData.category}
- Location: ${txData.location_city}
- Time: ${txData.timestamp}
- Device: ${txData.device_id}

User 90-day history:
- Average daily spend: ₹${userHistory.avg_daily_spend}
- Typical transaction hours: ${userHistory.typical_hours}
- Common merchants: ${userHistory.common_merchants.join(", ")}
- Home location: ${userHistory.home_city}
- Usual locations: ${userHistory.usual_locations.join(", ")}

Rules:
1. Location anomaly: If location is new AND far from home AND odd hour → +40 points
2. Behavioral mismatch: If amount > 2x usual OR time unusual OR new merchant → +30 points
3. Network signals: Check if similar fraud reports exist for this merchant → +20 points

Respond ONLY as JSON:
{
  "risk_score": number,
  "location_anomaly": number,
  "behavioral_pattern": number,
  "network_signals": number,
  "recommended_action": "APPROVE" | "REVIEW" | "BLOCK",
  "one_line_summary": "string explaining why"
}
`;

  try {
    const result = await model.generateContent(prompt);
    // basic sanitization if model returns markdown ticks
    let rawText = result.response.text();
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(rawText);
  } catch(e) {
    console.error("Gemini Fraud Error parsing", e);
    // Fallback if parsing fails or limit reached
    return {
       risk_score: 50,
       location_anomaly: 15,
       behavioral_pattern: 20,
       network_signals: 15,
       recommended_action: "REVIEW",
       one_line_summary: "Transaction flagged for manual review due to computation error."
    };
  }
}

// Cheque OCR with Gemini Vision
async function extractChequeFields(imageBase64) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
You are a banking cheque scanner AI. Extract the following fields:
1. Amount (in numbers)
2. Payee name
3. Account number (bottom MICR line)
4. IFSC code (bottom MICR line)
5. Signature presence (yes/no)

Respond ONLY as JSON:
{
  "amount": number,
  "payee_name": "string",
  "account_number": "string",
  "ifsc_code": "string",
  "signature_present": boolean,
  "confidence": "HIGH" | "MEDIUM" | "LOW"
}
`;

  const imagePart = {
    inlineData: {
      data: imageBase64,
      mimeType: "image/jpeg",
    },
  };

  try {
      const result = await model.generateContent([prompt, imagePart]);
      let rawText = result.response.text();
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(rawText);
  } catch(e) {
      console.error("Gemini OCR Error", e);
      throw new Error("Failed to process cheque image.");
  }
}

// AI chat explainer
async function explainFraudScore(txData, fraudResult, userContext) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
User is asking: "Why was my transaction flagged?"

Transaction: ₹${txData.amount} at ${txData.merchant} in ${txData.location_city}

Our system flagged it with:
- Risk score: ${fraudResult.risk_score}/100
- Location anomaly: ${fraudResult.location_anomaly}
- Behavioral mismatch: ${fraudResult.behavioral_pattern}
- Network signals: ${fraudResult.network_signals}

User context:
- Usually spends: ₹${userContext.avg_daily_spend}/day
- Usual location: ${userContext.home_city}
- Account age: ${userContext.account_age_days} days

Explain in 1-2 sentences in simple English. Be friendly if score < 50.
`;

  try {
      const result = await model.generateContent(prompt);
      return result.response.text();
  } catch(e) {
      console.error("Gemini Explainer Error", e);
      return "The transaction deviated from your usual spending pattern parameters.";
  }
}

module.exports = { scoreFraud, extractChequeFields, explainFraudScore };
