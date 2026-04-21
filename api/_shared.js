// Shared utilities for Vercel serverless functions
const admin = require("firebase-admin");
const path = require("path");

// Mock storage for fallback
const mockStorage = {
  transactions: {},
  fraud_scores: {},
  alerts: [],
  beneficiaries: {},
  users: {},
  spending_personas: {},
  merchant_scores: {}
};

// Initialize Firebase Admin (singleton)
let db, auth;
function initFirebase() {
  if (db) return { db, auth };
  
  try {
    if (!admin.apps.length) {
      const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
        ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
        : null;

      if (serviceAccount) {
        admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
      } else {
        admin.initializeApp();
      }
    }
    db = admin.firestore();
    auth = admin.auth();
    console.log("✅ Firebase Admin initialized");
  } catch (e) {
    console.error("❌ Firebase Admin init failed:", e.message);
    db = null;
    auth = null;
  }
  
  return { db, auth };
}

function shouldFallback(err) {
  console.log(`⚠️ Firestore Error: ${err.message}. Using mock storage.`);
  return true;
}

async function safeGet(collection, docId, fallbackData = null) {
  const { db } = initFirebase();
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
  const { db } = initFirebase();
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

// CORS helper
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,Content-Type,Accept,Authorization');
}

function handleCors(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }
  return false;
}

module.exports = {
  initFirebase,
  mockStorage,
  safeGet,
  safeSet,
  handleCors,
  shouldFallback
};
