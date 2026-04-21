const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: "functions/.env" });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    // There is no direct listModels in the genAI instance in some versions, 
    // but we can try to fetch a known model's info or use the discovery API if available.
    // However, the easiest way to find out what works is to try a few.
    
    const candidates = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-1.5-pro-latest",
        "gemini-pro"
    ];

    for (const modelName of candidates) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("test");
            console.log(`✅ Model "${modelName}" is WORKING.`);
            return modelName;
        } catch (e) {
            console.log(`❌ Model "${modelName}" FAILED: ${e.message}`);
        }
    }
  } catch (e) {
    console.error("General Error:", e);
  }
}

listModels();
