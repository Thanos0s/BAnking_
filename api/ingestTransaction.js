const { v4: uuidv4 } = require("uuid");
const { scoreFraud } = require("../functions/utils/gemini");
const { safeGet, safeSet, handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, amount, merchant, category, location_city } = req.body;
  if (!uid) return res.status(400).json({ error: "Missing uid" });

  try {
    const tx_id = uuidv4();
    const txData = {
      tx_id, user_id: uid, amount, merchant, category, location_city,
      device_id: req.body.device_id || "unknown",
      timestamp: new Date().toISOString(),
      status: "PENDING",
    };
    await safeSet("transactions", tx_id, txData);

    const userHistory = {
      avg_daily_spend: 1500, typical_hours: "09:00-18:00",
      common_merchants: ["Amazon", "Zomato", "Starbucks"],
      home_city: "Mumbai", usual_locations: ["Mumbai"],
    };

    const fraudResult = await scoreFraud(
      { amount, merchant, category, location_city, timestamp: new Date().toISOString(), device_id: req.body.device_id },
      userHistory
    );

    const scoreData = {
      tx_id, user_id: uid,
      risk_score: fraudResult.risk_score,
      recommended_action: fraudResult.recommended_action,
      one_line_summary: fraudResult.one_line_summary,
      layers: {
        location_anomaly: fraudResult.location_anomaly || 0,
        behavioral_pattern: fraudResult.behavioral_pattern || 0,
        network_signals: fraudResult.network_signals || 0,
      },
      scored_at: new Date().toISOString(),
    };
    await safeSet("fraud_scores", tx_id, scoreData);

    const finalStatus = fraudResult.recommended_action === "BLOCK" ? "BLOCKED"
                      : fraudResult.recommended_action === "REVIEW" ? "REVIEW" : "APPROVED";

    await safeSet("transactions", tx_id, { 
      status: finalStatus,
      risk_score: fraudResult.risk_score,
      layers: scoreData.layers
    });

    if (fraudResult.risk_score > 70) {
      const alert = {
        alert_id: uuidv4(), user_id: uid, type: "FRAUD",
        message: fraudResult.one_line_summary,
        is_dismissed: false,
        created_at: new Date().toISOString(),
      };
      const { db } = initFirebase();
      if (db) {
        try { await db.collection("alerts").add(alert); } catch (e) { mockStorage.alerts.push(alert); }
      } else {
        mockStorage.alerts.push(alert);
      }
    }

    res.json({ 
      success: true, 
      tx_id, 
      risk_score: fraudResult.risk_score, 
      action: fraudResult.recommended_action, 
      summary: fraudResult.one_line_summary 
    });
  } catch (e) { 
    console.error(e); 
    res.status(500).json({ error: e.message }); 
  }
};
