const { handleCors, initFirebase } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { db } = initFirebase();
  res.json({ 
    status: "ok", 
    firestore: db ? "connected" : "disconnected", 
    timestamp: new Date().toISOString() 
  });
};
