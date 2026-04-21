const { v4: uuidv4 } = require("uuid");
const { safeGet, safeSet, handleCors } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, beneficiary, amount, note } = req.body;
  if (!uid || !beneficiary || !amount) return res.status(400).json({ error: "Missing required fields" });

  try {
    const tx_id = uuidv4();
    const txData = {
      tx_id,
      user_id: uid,
      amount: parseFloat(amount),
      merchant: beneficiary.name,
      category: "TRANSFER",
      location_city: "Online / Verified Node",
      timestamp: new Date().toISOString(),
      status: "APPROVED",
      risk_score: 5, 
      note: note || "Transfer to verified beneficiary"
    };

    await safeSet("transactions", tx_id, txData);

    const user = await safeGet("users", uid, { balance_inr: 100000 });
    const newBalance = (user.balance_inr || 100000) - parseFloat(amount);
    await safeSet("users", uid, { balance_inr: newBalance });

    res.json({ success: true, tx_id, amount, balance: newBalance });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
