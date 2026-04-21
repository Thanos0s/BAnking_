const { explainFraudScore } = require("../functions/utils/gemini");
const { safeGet, handleCors } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, tx_id } = req.body;
  if (!uid || !tx_id) return res.status(400).json({ error: "Missing uid or tx_id" });

  try {
    const txData = await safeGet("transactions", tx_id);
    const fraudData = await safeGet("fraud_scores", tx_id);
    
    if (!txData || !fraudData) {
      return res.status(404).json({ error: "Transaction or score not found" });
    }

    const explanation = await explainFraudScore(txData, fraudData, {
      avg_daily_spend: 5000,
      home_city: "Mumbai",
      account_age_days: 30,
    });

    res.json({ 
      tx_id, 
      risk_score: fraudData.risk_score, 
      explanation 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
