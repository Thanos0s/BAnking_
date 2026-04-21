const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // In v0.21.0, listModels might be part of the core or requires a different approach.
  // Actually, the SDK uses the google-auth-library under the hood for some things, 
  // but let's try a different approach to find a working model.
  
  console.log("Checking API Key validity...");
  try {
     // Try a very basic call
     const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
     const result = await model.generateContent("Hi");
     console.log("Success with gemini-1.5-flash");
  } catch (e) {
     console.log("Error details:", JSON.stringify(e, null, 2));
  }
}

listModels();
