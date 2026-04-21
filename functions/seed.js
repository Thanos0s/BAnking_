import fetch from 'node-fetch';

const UID = "guardian_demo_user";
const BASE_URL = "http://localhost:5001";

const transactions = [
  { amount: 1250, merchant: "STARBUCKS", category: "food", location_city: "Mumbai" },
  { amount: 45000, merchant: "APPLE_STORE", category: "shopping", location_city: "London" },
  { amount: 800, merchant: "ZOMATO", category: "food", location_city: "Mumbai" },
  { amount: 15000, merchant: "AMAZON", category: "shopping", location_city: "Dubai" },
  { amount: 3200, merchant: "STEAM_GAMES", category: "entertainment", location_city: "Moscow" },
  { amount: 85000, merchant: "OFFSHORE_CASINO", category: "entertainment", location_city: "Beijing" },
  { amount: 1200, merchant: "LOCAL_GROCERY", category: "food", location_city: "Mumbai" },
  { amount: 25000, merchant: "BINANCE", category: "finance", location_city: "New York" },
  { amount: 600, merchant: "UBER", category: "travel", location_city: "Mumbai" },
  { amount: 5000, merchant: "UNKNOWN_ATM_RU", category: "finance", location_city: "Moscow" },
];

async function seed() {
  console.log("🚀 Starting data ingestion for AI Banking Guardian...");
  
  for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    console.log(`Ingesting [${i+1}/${transactions.length}]: ${tx.merchant} (${tx.amount} INR)...`);
    
    try {
      const res = await fetch(`${BASE_URL}/ingestTransaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: UID, ...tx })
      });
      
      const data = await res.json();
      if (data.success) {
        console.log(`  -> ✅ SUCCESS | Risk Score: ${data.risk_score} | Status: ${data.status}`);
      } else {
        console.error(`  -> ❌ FAILED: ${data.error}`);
      }
    } catch (e) {
      console.error(`  -> ❌ ERROR: ${e.message}`);
    }
    
    // Tiny delay to ensure server processing sequences correctly
    await new Promise(r => setTimeout(r, 200));
  }
  
  console.log("\n✅ Seeding complete! AI Guardian is now populated.");
}

seed();
