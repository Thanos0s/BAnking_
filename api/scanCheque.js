const { v4: uuidv4 } = require("uuid");
const { extractChequeFields } = require("../functions/utils/gemini");
const { handleCors, initFirebase } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, imageBase64 } = req.body;
  if (!uid || !imageBase64) return res.status(400).json({ error: "Missing uid or image" });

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
    
    const { db } = initFirebase();
    if (db) {
      try { await db.collection("cheque_scans").add(scanData); } catch (e) { console.log("Firestore write failed"); }
    }
    
    res.json({ success: true, scan_id, extracted: extractedData, status: scanData.status });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
