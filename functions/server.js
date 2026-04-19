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
let db, auth;
try {
  const serviceAccount = (() => {
    try { return require("./serviceAccountKey.json"); } catch { return null; }
  })();

  if (serviceAccount) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else {
    // Use application default credentials (works if you did `gcloud auth application-default login`)
    admin.initializeApp();
  }
  db = admin.firestore();
  auth = admin.auth();
  console.log("✅ Firebase Admin initialised");
} catch (e) {
  console.error("❌ Firebase Admin init failed:", e.message);
  console.warn("⚠️  Running WITHOUT Firestore — endpoints will return mock data.\n");
  db = null;
  auth = null;
}

// ── Express setup ─────────────────────────────────────────────────────────────
const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "10mb" }));

const PORT = process.env.PORT || 5001;

// ── Helper: mock DB guard ─────────────────────────────────────────────────────
function noDb(res) {
  return res.status(503).json({ error: "Firestore not connected. Add serviceAccountKey.json to use real data." });
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 1: INGEST TRANSACTION + FRAUD SCORE
// POST /ingestTransaction
// ─────────────────────────────────────────────────────────────────────────────
app.post("/ingestTransaction", async (req, res) => {
  const { uid, amount, merchant, category, location_city } = req.body;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  if (!db) return noDb(res);
  try {
    const tx_id = uuidv4();
    const txRef = db.collection("transactions").doc(tx_id);
    await txRef.set({
      tx_id, user_id: uid, amount, merchant, category, location_city,
      device_id: req.body.device_id || "unknown",
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      status: "PENDING",
    });

    const userHistory = {
      avg_daily_spend: 1500, typical_hours: "09:00-18:00",
      common_merchants: ["Amazon", "Zomato", "Starbucks"],
      home_city: "Mumbai", usual_locations: ["Mumbai"],
    };

    const fraudResult = await scoreFraud(
      { amount, merchant, category, location_city, timestamp: new Date().toISOString(), device_id: req.body.device_id },
      userHistory
    );

    await db.collection("fraud_scores").doc(tx_id).set({
      tx_id, user_id: uid,
      risk_score: fraudResult.risk_score,
      recommended_action: fraudResult.recommended_action,
      one_line_summary: fraudResult.one_line_summary,
      layers: {
        location_anomaly: fraudResult.location_anomaly || 0,
        behavioral_pattern: fraudResult.behavioral_pattern || 0,
        network_signals: fraudResult.network_signals || 0,
      },
      scored_at: admin.firestore.FieldValue.serverTimestamp(),
    });

    await txRef.update({
      status: fraudResult.recommended_action === "BLOCK" ? "BLOCKED"
            : fraudResult.recommended_action === "REVIEW" ? "REVIEW" : "APPROVED"
    });

    if (fraudResult.risk_score > 70) {
      await db.collection("alerts").add({
        alert_id: uuidv4(), user_id: uid, type: "FRAUD",
        message: fraudResult.one_line_summary,
        is_dismissed: false,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
      });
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
  if (!db) return noDb(res);
  try {
    const txSnap = await db.collection("transactions").doc(tx_id).get();
    const fraudSnap = await db.collection("fraud_scores").doc(tx_id).get();
    if (!txSnap.exists || !fraudSnap.exists) return res.status(404).json({ error: "Transaction or score not found" });

    const explanation = await explainFraudScore(txSnap.data(), fraudSnap.data(), {
      avg_daily_spend: 5000, home_city: "Mumbai", account_age_days: 30,
    });
    res.json({ tx_id, risk_score: fraudSnap.data().risk_score, explanation });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 3: SCAN CHEQUE
// POST /scanCheque
// ─────────────────────────────────────────────────────────────────────────────
app.post("/scanCheque", async (req, res) => {
  const { uid, imageBase64 } = req.body;
  if (!db) return noDb(res);
  try {
    const extractedData = await extractChequeFields(imageBase64);
    const scan_id = uuidv4();
    await db.collection("cheque_scans").add({
      scan_id, user_id: uid,
      extracted_amount: extractedData.amount || 0,
      extracted_account_no: extractedData.account_number || "",
      extracted_ifsc: extractedData.ifsc_code || "",
      signature_verified: extractedData.signature_present || false,
      confidence: extractedData.confidence || "LOW",
      status: extractedData.confidence === "HIGH" ? "VERIFIED" : "REVIEW",
      scanned_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ success: true, scan_id, extracted: extractedData, status: extractedData.confidence === "HIGH" ? "VERIFIED" : "REVIEW" });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 4: APPROVE BENEFICIARY + BLOCKCHAIN
// POST /approveBeneficiary
// ─────────────────────────────────────────────────────────────────────────────
app.post("/approveBeneficiary", async (req, res) => {
  const { uid, accountNo, name } = req.body;
  if (!db) return noDb(res);
  try {
    const benefSnap = await db.collection("users").doc(uid).collection("beneficiaries")
      .where("account_no", "==", accountNo).limit(1).get();
    const trustScore = benefSnap.empty ? 85 : 95;
    const blockchainResult = await registerBeneficiaryOnChain(accountNo, name, trustScore);

    if (benefSnap.empty) {
      await db.collection("users").doc(uid).collection("beneficiaries").add({
        account_no: accountNo, name, trust_score: trustScore,
        blockchain_tx_hash: blockchainResult.tx_hash,
        etherscan_url: blockchainResult.etherscan_url,
        approved_at: admin.firestore.FieldValue.serverTimestamp(),
      });
    } else {
      await benefSnap.docs[0].ref.update({
        trust_score: trustScore,
        blockchain_tx_hash: blockchainResult.tx_hash,
        etherscan_url: blockchainResult.etherscan_url,
      });
    }
    res.json({ success: true, trust_score: trustScore, blockchain_tx_hash: blockchainResult.tx_hash, etherscan_url: blockchainResult.etherscan_url });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 5: GET USER PROFILE
// GET /getUserProfile?uid=...
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getUserProfile", async (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  if (!db) return noDb(res);
  try {
    const snap = await db.collection("users").doc(uid).get();
    if (!snap.exists) {
      const profile = {
        uid, full_name: "Demo Guardian", email: "demo@guardianai.io",
        account_number: "402012345678", ifsc_code: "SBIN0001234",
        balance_inr: 94500, home_city: "Mumbai", kyc_status: "VERIFIED",
        persona: "Safe Saver", created_at: admin.firestore.FieldValue.serverTimestamp(),
      };
      await db.collection("users").doc(uid).set(profile);
      return res.json({ success: true, profile });
    }
    res.json({ success: true, profile: snap.data() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTION 6: GET TRANSACTION HISTORY
// GET /getTransactionHistory?uid=...&page=0&limit=20
// ─────────────────────────────────────────────────────────────────────────────
app.get("/getTransactionHistory", async (req, res) => {
  const { uid, limit: lim = "20" } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });
  if (!db) return noDb(res);
  try {
    const snap = await db.collection("transactions")
      .where("user_id", "==", uid)
      .orderBy("timestamp", "desc")
      .limit(parseInt(lim))
      .get();
    const transactions = snap.docs.map(d => ({ id: d.id, ...d.data() }));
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
  if (!db) return noDb(res);
  try {
    const snap = await db.collection("alerts")
      .where("user_id", "==", uid)
      .where("is_dismissed", "==", false)
      .orderBy("created_at", "desc")
      .limit(20)
      .get();
    const alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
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
  if (!db) return noDb(res);
  try {
    const snap = await db.collection("users").doc(uid).collection("beneficiaries")
      .orderBy("approved_at", "desc").limit(50).get();
    const beneficiaries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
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
  if (!db) return noDb(res);
  try {
    const userSnap = await db.collection("users").doc(uid).get();
    const balance = userSnap.data()?.balance_inr || 50000;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const histSnap = await db.collection("transactions")
      .where("user_id", "==", uid).where("timestamp", ">", thirtyDaysAgo).get();
    const totalSpent = histSnap.docs.filter(d => d.data().status !== "BLOCKED")
      .reduce((sum, d) => sum + (d.data().amount || 0), 0);
    const avg_daily = totalSpent / 30;
    const days_until_zero = avg_daily > 0 ? Math.floor(balance / avg_daily) : 999;
    const at_risk = days_until_zero < 7;
    if (at_risk) {
      await db.collection("alerts").add({
        alert_id: uuidv4(), user_id: uid, type: "OVERDRAFT",
        message: `Predicted overdraft in ${days_until_zero} days based on your spending rate of ₹${avg_daily.toFixed(0)}/day.`,
        predicted_shortfall: balance - (avg_daily * 7),
        predicted_date: new Date(Date.now() + days_until_zero * 86400000),
        suggested_transfer: Math.ceil(avg_daily * 14),
        is_dismissed: false, is_read: false,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
      });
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
  if (!db) return noDb(res);
  try {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    const snap = await db.collection("transactions")
      .where("user_id", "==", uid).where("timestamp", ">", ninetyDaysAgo).get();
    const categoryTotals = {};
    snap.docs.forEach(d => {
      const cat = d.data().category || "other";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + (d.data().amount || 0);
    });
    const topCategory = Object.keys(categoryTotals).sort((a, b) => categoryTotals[b] - categoryTotals[a])[0] || "shopping";
    const personas = {
      shopping: "Weekend Spender", food: "Foodie Express", finance: "Market Watcher",
      travel: "Globe Trotter", tech: "Digital Native", other: "Balanced Saver"
    };
    const persona = personas[topCategory] || "Balanced Saver";
    const monthly_avg = Object.values(categoryTotals).reduce((a, b) => a + b, 0) / 3;
    await db.collection("spending_personas").doc(uid).set({
      user_id: uid, persona_label: persona, top_category: topCategory,
      monthly_avg_spend: monthly_avg, spending_radar: categoryTotals,
      calculated_at: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    await db.collection("users").doc(uid).update({ persona }, { merge: true });
    res.json({ success: true, persona, top_category: topCategory, monthly_avg_spend: monthly_avg, spending_radar: categoryTotals });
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
