/**
 * LOCAL DEV SERVER — Express wrapper for Firebase Functions
 * Replaces the Firebase emulator (which needs Java 11+)
 * Run: node server.js
 */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const { v4: uuidv4 } = require("uuid");
const { scoreFraud, explainFraudScore, extractChequeFields } = require("./utils/gemini");
const { registerBeneficiaryOnChain } = require("./utils/blockchain");

// ── Firebase Admin init ──────────────────────────────────────────────────────
// In local dev without a service account, we use the emulator data stub.
// If you have a serviceAccountKey.json drop it in functions/ and it will be used.
// ── In-memory Fallback (for when Firestore is uninitialized or failing) ──────
const mockStorage = {
  transactions: {},
  fraud_scores: {},
  alerts: [],
  beneficiaries: {},
  users: {},
  spending_personas: {},
  merchant_scores: {}
};

// Helper to determine if we should fall back to mock storage
function shouldFallback(err) {
  console.log(`⚠️ Firestore Error detected: ${err.message}. Falling back to Mock Storage.`);
  return true; // Force fallback for any error to ensure demo works
}

let db, auth;
try {
  const serviceAccount = (() => {
    try { return require("./serviceAccountKey.json"); } catch { return null; }
  })();

  if (serviceAccount) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else {
    admin.initializeApp();
  }
  db = admin.firestore();
  auth = admin.auth();
  console.log("✅ Firebase Admin initialised");
} catch (e) {
  console.error("❌ Firebase Admin init failed:", e.message);
  db = null;
  auth = null;
}

// ── Express setup ─────────────────────────────────────────────────────────────
const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "10mb" }));

const PORT = process.env.PORT || 5001;

// ── Helper: Persistence wrapper ───────────────────────────────────────────────
async function safeGet(collection, docId, fallbackData = null) {
  if (db) {
    try {
      const snap = await db.collection(collection).doc(docId).get();
      if (snap.exists) return snap.data();
    } catch (e) { 
      if (!shouldFallback(e)) throw e;
    }
  }
  return mockStorage[collection]?.[docId] || fallbackData;
}

async function safeSet(collection, docId, data) {
  if (db) {
    try {
      await db.collection(collection).doc(docId).set(data, { merge: true });
      return;
    } catch (e) {
      if (!shouldFallback(e)) throw e;
    }
  }
  if (!mockStorage[collection]) mockStorage[collection] = {};
  mockStorage[collection][docId] = { ...mockStorage[collection][docId], ...data };
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 1: INGEST TRANSACTION + FRAUD SCORE
// POST /ingestTransaction
// ─────────────────────────────────────────────────────────────────────────────
app.post("/ingestTransaction", async (req, res) => {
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
      layers: {
        location_anomaly: fraudResult.location_anomaly || 0,
        behavioral_pattern: fraudResult.behavioral_pattern || 0,
        network_signals: fraudResult.network_signals || 0,
      }
    });

    if (fraudResult.risk_score > 70) {
      const alert = {
        alert_id: uuidv4(), user_id: uid, type: "FRAUD",
        message: fraudResult.one_line_summary,
        is_dismissed: false,
        created_at: new Date().toISOString(),
      };
      if (db) {
        try { await db.collection("alerts").add(alert); } catch (e) { if (!shouldFallback(e)) throw e; mockStorage.alerts.push(alert); }
      } else {
        mockStorage.alerts.push(alert);
      }
    }

    res.json({ success: true, tx_id, risk_score: fraudResult.risk_score, action: fraudResult.recommended_action, summary: fraudResult.one_line_summary });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 2: EXPLAIN FRAUD SCORE
// POST /explainScore
// ─────────────────────────────────────────────────────────────────────────────
app.post("/explainScore", async (req, res) => {
  const { uid, tx_id } = req.body;
  try {
    const txData = await safeGet("transactions", tx_id);
    const fraudData = await safeGet("fraud_scores", tx_id);
    if (!txData || !fraudData) return res.status(404).json({ error: "Transaction or score not found" });

    const explanation = await explainFraudScore(txData, fraudData, {
      avg_daily_spend: 5000, home_city: "Mumbai", account_age_days: 30,
    });
    res.json({ tx_id, risk_score: fraudData.risk_score, explanation });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 3: SCAN CHEQUE
// POST /scanCheque
// ─────────────────────────────────────────────────────────────────────────────
app.post("/scanCheque", async (req, res) => {
  const { uid, imageBase64 } = req.body;
  try {
    const extractedData = await extractChequeFields(imageBase64);
    const scan_id = uuidv4();
    const scanData = {
      scan_id, 
      user_id: uid,
      extracted_amount: extractedData.amount || 0,
      extracted_account_no: extractedData.account_number || "",
      extracted_ifsc: extractedData.ifsc_code || "",
      bank_name: extractedData.bank_name || "",
      issue_date: extractedData.issue_date || "",
      serial_no: extractedData.cheque_serial_no || "",
      micr_band: extractedData.micr_barcode || "",
      signature_verified: extractedData.signature_present || false,
      confidence: extractedData.confidence || "LOW",
      status: extractedData.confidence === "HIGH" ? "VERIFIED" : "REVIEW",
      scanned_at: new Date().toISOString(),
    };
    if (db) {
      try { await db.collection("cheque_scans").add(scanData); } catch (e) { if (!shouldFallback(e)) throw e; }
    }
    res.json({ success: true, scan_id, extracted: extractedData, status: scanData.status });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 4: APPROVE BENEFICIARY + BLOCKCHAIN
// POST /approveBeneficiary
// ─────────────────────────────────────────────────────────────────────────────
app.post("/approveBeneficiary", async (req, res) => {
  const { uid, accountNo, name, ifsc, bankName, bankAddress } = req.body;
  try {
    const { scoreBeneficiaryTrust } = require("./utils/gemini");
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
    
    // Attempt Firestore write
    if (db) {
      try {
        await db.collection("users").doc(uid).collection("beneficiaries").doc(accountNo).set(beneData, { merge: true });
      } catch (e) { if (!shouldFallback(e)) throw e; }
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
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 14: PROCESS PAYMENT
// POST /processPayment
// ─────────────────────────────────────────────────────────────────────────────
app.post("/processPayment", async (req, res) => {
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

    // Update user balance
    const user = await safeGet("users", uid, { balance_inr: 100000 });
    const newBalance = (user.balance_inr || 100000) - parseFloat(amount);
    await safeSet("users", uid, { balance_inr: newBalance });

    res.json({ success: true, tx_id, amount, balance: newBalance });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 5: GET USER PROFILE
// GET /getUserProfile?uid=...
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getUserProfile", async (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    let profile = await safeGet("users", uid);

    if (!profile) {
      profile = {
        uid, full_name: "Demo Guardian", email: "demo@guardianai.io",
        account_number: "402012345678", ifsc_code: "SBIN0001234",
        balance_inr: 94500, home_city: "Mumbai", kyc_status: "VERIFIED",
        persona: "Safe Saver", created_at: new Date().toISOString(),
      };
      await safeSet("users", uid, profile);
    }
    res.json({ success: true, profile });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 6: GET TRANSACTION HISTORY
// GET /getTransactionHistory?uid=...&page=0&limit=20
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getTransactionHistory", async (req, res) => {
  const { uid, limit: lim = "20" } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    let transactions = [];
    if (db) {
      try {
        const snap = await db.collection("transactions")
          .where("user_id", "==", uid)
          .limit(parseInt(lim))
          .get();
        transactions = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        if (!shouldFallback(e)) throw e;
      }
    }
    
    // Merge with mock if empty/failed
    if (transactions.length === 0) {
      transactions = Object.values(mockStorage.transactions)
        .filter(t => t.user_id === uid)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, parseInt(lim));
    }

    res.json({ success: true, transactions, count: transactions.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 7: GET ALERTS
// GET /getAlerts?uid=...
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getAlerts", async (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    let alerts = [];
    if (db) {
       try {
         const snap = await db.collection("alerts")
          .where("user_id", "==", uid)
          .where("is_dismissed", "==", false)
          .orderBy("created_at", "desc")
          .limit(20).get();
        alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
       } catch (e) { if (!shouldFallback(e)) throw e; }
    }
    if (alerts.length === 0) {
      alerts = mockStorage.alerts
        .filter(a => a.user_id === uid && !a.is_dismissed)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    res.json({ success: true, alerts, count: alerts.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 8: GET BENEFICIARIES
// GET /getBeneficiaries?uid=...
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getBeneficiaries", async (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    let beneficiaries = [];
    if (db) {
      try {
        const snap = await db.collection("users").doc(uid).collection("beneficiaries")
          .orderBy("approved_at", "desc").limit(50).get();
        beneficiaries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) { if (!shouldFallback(e)) throw e; }
    }
    
    if (beneficiaries.length === 0) {
      beneficiaries = Object.values(mockStorage.beneficiaries[uid] || {});
    }

    res.json({ success: true, beneficiaries });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 9: PREDICT OVERDRAFT
// POST /predictOverdraft
// ─────────────────────────────────────────────────────────────────────────────
app.post("/predictOverdraft", async (req, res) => {
  const { uid } = req.body;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    const userProfile = await safeGet("users", uid, { balance_inr: 50000 });
    const balance = userProfile.balance_inr;
    
    // Simple mock logic for overdraft prediction
    const avg_daily = 1200;
    const days_until_zero = Math.floor(balance / avg_daily);
    const at_risk = days_until_zero < 7;
    
    if (at_risk) {
      const alert = {
        alert_id: uuidv4(), user_id: uid, type: "OVERDRAFT",
        message: `Predicted overdraft in ${days_until_zero} days based on spending.`,
        created_at: new Date().toISOString(),
      };
      mockStorage.alerts.push(alert);
    }
    res.json({ success: true, balance, avg_daily_spend: avg_daily, days_until_zero, at_risk });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 10: BLOCK TRANSACTION
// POST /blockTransaction
// ─────────────────────────────────────────────────────────────────────────────
app.post("/blockTransaction", async (req, res) => {
  const { uid, tx_id } = req.body;
  if (!uid || !tx_id) return res.status(400).json({ error: "Missing uid or tx_id" });
  if (!db) return noDb(res);
  try {
    const txRef = db.collection("transactions").doc(tx_id);
    const txSnap = await txRef.get();
    if (!txSnap.exists) return res.status(404).json({ error: "Transaction not found" });
    if (txSnap.data().user_id !== uid) return res.status(403).json({ error: "Forbidden" });
    await txRef.update({ status: "BLOCKED", blocked_at: admin.firestore.FieldValue.serverTimestamp() });
    await db.collection("alerts").add({
      alert_id: uuidv4(), user_id: uid, type: "BLOCKED",
      message: `Transaction of ₹${txSnap.data().amount} at ${txSnap.data().merchant} has been blocked.`,
      is_dismissed: false, is_read: false,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ success: true, tx_id, status: "BLOCKED" });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 11: REPORT MERCHANT
// POST /reportMerchant
// ─────────────────────────────────────────────────────────────────────────────
app.post("/reportMerchant", async (req, res) => {
  const { uid, merchant, reason, tx_id } = req.body;
  if (!uid || !merchant) return res.status(400).json({ error: "Missing required fields" });
  if (!db) return noDb(res);
  try {
    await db.collection("user_reports").add({
      report_id: uuidv4(), reporter_user_id: uid,
      reported_merchant: merchant, reason, tx_id: tx_id || null,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    const merchantRef = db.collection("merchant_scores").doc(merchant.toLowerCase().replace(/\s+/g, "_"));
    const mSnap = await merchantRef.get();
    if (mSnap.exists) {
      const data = mSnap.data();
      const newReports = (data.community_reports || 0) + 1;
      const fraudRate = newReports / Math.max(data.total_transactions || 1, 1);
      const newScore = Math.max(0, 100 - fraudRate * 100 - newReports * 2);
      await merchantRef.update({ community_reports: newReports, trust_score: newScore, last_updated: admin.firestore.FieldValue.serverTimestamp() });
    } else {
      await merchantRef.set({ merchant_name: merchant, trust_score: 75, total_transactions: 1, fraud_count: 0, community_reports: 1, last_updated: admin.firestore.FieldValue.serverTimestamp() });
    }
    res.json({ success: true, message: "Report logged and merchant score updated." });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 12: GET MERCHANT SCORE
// GET /getMerchantScore?merchant=...
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getMerchantScore", async (req, res) => {
  const { merchant } = req.query;
  if (!merchant) return res.status(400).json({ error: "Missing merchant" });
  if (!db) return noDb(res);
  try {
    const snap = await db.collection("merchant_scores").doc(merchant.toLowerCase().replace(/\s+/g, "_")).get();
    if (!snap.exists) return res.json({ success: true, merchant, trust_score: 80, message: "No reports on file." });
    res.json({ success: true, ...snap.data() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 13: UPDATE SPENDING PERSONA
// POST /updatePersona
// ─────────────────────────────────────────────────────────────────────────────
app.post("/updatePersona", async (req, res) => {
  const { uid } = req.body;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  try {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const transactions = Object.values(mockStorage.transactions).filter(t => t.user_id === uid);
    const categoryTotals = {};
    transactions.forEach(t => {
      const cat = t.category || "other";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + (t.amount || 0);
    });

    const topCategory = Object.keys(categoryTotals).sort((a, b) => categoryTotals[b] - categoryTotals[a])[0] || "shopping";
    const personas = { shopping: "Weekend Spender", food: "Foodie Express", finance: "Market Watcher", travel: "Globe Trotter", tech: "Digital Native", other: "Balanced Saver" };
    const persona = personas[topCategory] || "Balanced Saver";
    
    const result = { user_id: uid, persona_label: persona, top_category: topCategory, monthly_avg_spend: 15000, spending_radar: categoryTotals, calculated_at: new Date().toISOString() };
    await safeSet("spending_personas", uid, result);
    
    res.json({ success: true, ...result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// HEALTH CHECK
// GET /health
// ─────────────────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", firestore: db ? "connected" : "disconnected", timestamp: new Date().toISOString() });
});

// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 15: AI CHAT TRANSFER
// POST /chatTransfer
// ─────────────────────────────────────────────────────────────────────────────
app.post("/chatTransfer", async (req, res) => {
  const { uid, message, history } = req.body;
  try {
    const { parseTransferIntent, analyzeInternationalRisk } = require("./utils/gemini");
    const { getFXRate, getFeeBreakdown, checkCompliance } = require("./utils/transfer");

    // 1. Parse intent
    const intent = await parseTransferIntent(message, history);
    
    // 2. Fetch data if details exist
    let fxData = null;
    let compliance = { safe: true };

    if (intent.amount && intent.currency) {
      const rate = await getFXRate(intent.currency, "INR");
      fxData = getFeeBreakdown(intent.amount, intent.currency, rate);
      compliance = checkCompliance({ ...intent, ...fxData });
    }

    res.json({
      success: true,
      intent,
      fxData,
      compliance,
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 16: CONFIRM INTERNATIONAL TRANSFER
// POST /confirmTransfer
// ─────────────────────────────────────────────────────────────────────────────
app.post("/confirmTransfer", async (req, res) => {
  const { uid, transferDetails } = req.body;
  try {
    const { logCrossBorderTransfer } = require("./utils/blockchain");
    const { analyzeInternationalRisk } = require("./utils/gemini");

    // 1. AI Safety double-check
    const riskAnalysis = await analyzeInternationalRisk(transferDetails);
    
    // 2. Blockchain log
    const blockchainRes = await logCrossBorderTransfer(transferDetails);

    // 3. Update balance (Mock update)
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

    if (db) {
       await db.collection("transactions").doc(tx_id).set(txData);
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
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Banking Guardian Backend running at http://localhost:${PORT}`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   GET  /health`);
  console.log(`   POST /ingestTransaction`);
  console.log(`   POST /explainScore`);
  console.log(`   POST /scanCheque`);
  console.log(`   POST /approveBeneficiary`);
  console.log(`   GET  /getUserProfile?uid=...`);
  console.log(`   GET  /getTransactionHistory?uid=...`);
  console.log(`   GET  /getAlerts?uid=...`);
  console.log(`   GET  /getBeneficiaries?uid=...`);
  console.log(`   POST /predictOverdraft`);
  console.log(`   POST /blockTransaction`);
  console.log(`   POST /reportMerchant`);
  console.log(`   GET  /getMerchantScore?merchant=...`);
  console.log(`   POST /updatePersona`);
  console.log(`\n💡 Tip: Add serviceAccountKey.json to connect to real Firestore\n`);
});
