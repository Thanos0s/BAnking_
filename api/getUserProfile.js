const { safeGet, safeSet, handleCors } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: "Missing uid" });

  try {
    let profile = await safeGet("users", uid);

    if (!profile) {
      profile = {
        uid, 
        full_name: "Demo Guardian", 
        email: "demo@guardianai.io",
        account_number: "402012345678", 
        ifsc_code: "SBIN0001234",
        balance_inr: 94500, 
        home_city: "Mumbai", 
        kyc_status: "VERIFIED",
        persona: "Safe Saver", 
        created_at: new Date().toISOString(),
      };
      await safeSet("users", uid, profile);
    }
    res.json({ success: true, profile });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};
