const { handleCors } = require("./_shared");

module.exports = async (req, res) => {
  if (handleCors(req, res)) return;

  const { uid, message, history } = req.body;
  if (!uid || !message) return res.status(400).json({ error: "Missing required fields" });

  try {
    const { parseTransferIntent } = require("../functions/utils/gemini");
    const { getFXRate, getFeeBreakdown, checkCompliance } = require("../functions/utils/transfer");

    const intent = await parseTransferIntent(message, history);
    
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
};
