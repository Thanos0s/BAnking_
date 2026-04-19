// For local development with Firebase Functions emulator or real deployments
const FUNCTIONS_BASE = "http://localhost:5001/banking-guardian/us-central1"; 
// Change to actual URL when deployed, e.g., "https://us-central1-banking-guardian.cloudfunctions.net"

export async function ingestTransaction(uid, txData) {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/ingestTransaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, ...txData }),
    });
    return res.json();
  } catch(e) {
    console.error("Backend offline. Fallback mode.");
    // Fallback response for testing UI when backend is down
    return {
      success: true,
      tx_id: Math.random().toString(36).substr(2, 9),
      risk_score: 15,
      action: "APPROVE",
      summary: "Transaction processed using offline fallback."
    };
  }
}

export async function explainScore(uid, tx_id) {
  try {
      const res = await fetch(`${FUNCTIONS_BASE}/explainScore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, tx_id }),
      });
      return res.json();
  } catch(e) {
      console.error("Backend offline. Fallback mode.");
      return {
          explanation: "This transaction matched typical parameters but the AI backend is currently offline for explanation."
      }
  }
}

export async function scanCheque(uid, imageBase64) {
  try {
      const res = await fetch(`${FUNCTIONS_BASE}/scanCheque`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, imageBase64 }),
      });
      return res.json();
  } catch(e) {
      console.error("Backend offline. Fallback mode.");
      return {
          success: true,
          extracted: { amount: 0, payee_name: "Mock Payee", account_number: "00000000", ifsc_code: "MOCK0001", signature_present: true, confidence: "HIGH" },
          status: "VERIFIED"
      }
  }
}

export async function approveBeneficiary(uid, accountNo, name) {
  try {
      const res = await fetch(`${FUNCTIONS_BASE}/approveBeneficiary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, accountNo, name }),
      });
      return res.json();
  } catch(e) {
      console.error("Backend offline. Fallback mode.");
      return {
          success: true,
          trust_score: 95,
          blockchain_tx_hash: "0xoffsitelocalmockhash...",
          etherscan_url: "#"
      }
  }
}
