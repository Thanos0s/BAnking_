const { handleCors, initFirebase, mockStorage } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });

  try {
    let alerts = [];
    const { db } = initFirebase();
    
    if (db) {
      try {
        const snap = await db.collection("alerts")
          .where("user_id", "==", uid)
          .where("is_dismissed", "==", false)
          .orderBy("created_at", "desc")
          .limit(20).get();
        alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (e) {
        console.log("Firestore query failed, using mock");
      }
    }
    
    if (alerts.length === 0) {
      alerts = mockStorage.alerts
        .filter(a => a.user_id === uid && !a.is_dismissed)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    res.json({ success: true, alerts, count: alerts.length });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
