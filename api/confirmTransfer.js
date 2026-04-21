const { handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, transferDetails } = req.body;
  if (!uid || !transferDetails) return res.status(400).json({ error: "Missing required fields" });

  try {
    const { logCrossBorderTransfer } = require("../functions/utils/blockchain");
    const { analyzeInternationalRisk } = require("../functions/utils/gemini");

    // AI Safety check
    const riskAnalysis = await analyzeInternationalRisk(transferDetails);
    
    // Blockchain log
    const blockchainRes = await logCrossBorderTransfer(transferDetails);

    // Create transaction record
    const tx_id = "itx_" + Math.random().toString(36).substring(7);
    const txData = {
      id: tx_id,
      user_id: uid,
      amount: -transferDetails.amount,
      currency: transferDetails.currency,
      recipient: transferDetails.recipient,
      type: "INTERNATIONAL_DEBIT",
      status: "COMPLETED",
      blockchain_hash: blockchainRes.tx_hash,
      etherscan_url: blockchainRes.etherscan_url,
      timestamp: new Date().toISOString()
    };

    const { db } = initFirebase();
    if (db) {
      try {
        await db.collection("transactions").doc(tx_id).set(txData);
      } catch (e) {
        console.log("Firestore write failed, using mock");
      }
    }
    mockStorage.transactions[tx_id] = txData;

    res.json({
      success: true,
      transaction: txData,
      analysis: riskAnalysis.assessment
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
