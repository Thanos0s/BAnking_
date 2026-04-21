const { registerBeneficiaryOnChain } = require("../functions/utils/blockchain");
const { handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, accountNo, name, ifsc, bankName, bankAddress } = req.body;
  if (!uid || !accountNo || !name) return res.status(400).json({ error: "Missing required fields" });

  try {
    const { scoreBeneficiaryTrust } = require("../functions/utils/gemini");
    const aiResult = await scoreBeneficiaryTrust({ name, accountNo, ifsc, bankName, bankAddress });
    
    const trustScore = aiResult.trust_score || 90;
    const blockchainResult = await registerBeneficiaryOnChain(accountNo, name, trustScore);
    
    const beneData = {
      account_no: accountNo, 
      name, 
      ifsc: ifsc || "",
      bank_name: bankName || "",
      bank_address: bankAddress || "",
      trust_score: trustScore,
      analysis: aiResult.analysis || "Standard verification successful.",
      blockchain_tx_hash: blockchainResult.tx_hash,
      etherscan_url: blockchainResult.etherscan_url,
      approved_at: new Date().toISOString(),
    };
    
    const { db } = initFirebase();
    if (db) {
      try {
        await db.collection("users").doc(uid).collection("beneficiaries").doc(accountNo).set(beneData, { merge: true });
      } catch (e) { console.log("Firestore write failed"); }
    }
    
    if (!mockStorage.beneficiaries[uid]) mockStorage.beneficiaries[uid] = {};
    mockStorage.beneficiaries[uid][accountNo] = beneData;

    res.json({ 
      success: true, 
      trust_score: trustScore, 
      analysis: beneData.analysis,
      blockchain_tx_hash: blockchainResult.tx_hash, 
      etherscan_url: blockchainResult.etherscan_url,
      beneficiary: beneData
    });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
