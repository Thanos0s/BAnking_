const DEMO_USER_ID = "guardian_demo_user";
const BASE_URL = "http://localhost:5001";

async function seedData() {
  console.log("Seeding data...");
  const merchants = ['AMAZON', 'ZOMATO', 'APPLE_STORE', 'BINANCE', 'UNKNOWN_ATM_RU', 'STARBUCKS', 'STEAM_GAMES', 'OFFSHORE_CASINO', 'LOCAL_GROCERY'];
  const categs = ['shopping', 'food', 'tech', 'finance', 'withdrawal', 'entertainment', 'gaming', 'high_risk'];
  const cities = ['New York', 'Mumbai', 'London', 'Dubai', 'Moscow', 'Beijing'];

  for (let i = 0; i < 15; i++) {
    const mockTx = {
      uid: DEMO_USER_ID,
      amount: (Math.random() * 50000).toFixed(0),
      merchant: merchants[Math.floor(Math.random() * merchants.length)],
      category: categs[Math.floor(Math.random() * categs.length)],
      location_city: cities[Math.floor(Math.random() * cities.length)],
      device_id: Math.random() > 0.8 ? "new_device_win10" : "iphone_v12_active"
    };

    try {
      console.log(`Ingesting tx ${i + 1}/15... -> ${mockTx.merchant} (${mockTx.location_city})`);
      const res = await fetch(`${BASE_URL}/ingestTransaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mockTx)
      });
      const data = await res.json();
      console.log(`  -> Action: ${data.action}, Score: ${data.risk_score}`);
    } catch (e) {
      console.error(`  -> Failed:`, e.message);
    }
    
    // Add small delay
    await new Promise(r => setTimeout(r, 500));
  }
  console.log("Seeding complete!");
}

seedData();
