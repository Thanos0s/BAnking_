const { handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });

  try {
    let beneficiaries = [];
    const { db } = initFirebase();
    
    if (db) {
      try {
        const snap = await db.collection("users").doc(uid).collection("beneficiaries")
          .orderBy("approved_at", "desc").limit(50).get();
        beneficiaries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        console.log("Firestore query failed, using mock");
      }
    }
    
    if (beneficiaries.length === 0) {
      beneficiaries = Object.values(mockStorage.beneficiaries[uid] || {});
    }

    res.json({ success: true, beneficiaries });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
