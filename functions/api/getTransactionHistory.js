const { handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, limit: lim = "20" } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });

  try {
    let transactions = [];
    const { db } = initFirebase();
    
    if (db) {
      try {
        const snap = await db.collection("transactions")
          .where("user_id", "==", uid)
          .limit(parseInt(lim))
          .get();
        transactions = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        console.log("Firestore query failed, using mock");
      }
    }
    
    if (transactions.length === 0) {
      transactions = Object.values(mockStorage.transactions)
        .filter(t => t.user_id === uid)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, parseInt(lim));
    }

    res.json({ success: true, transactions, count: transactions.length });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
