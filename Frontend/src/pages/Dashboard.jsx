import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TransactionCard from '../components/TransactionCard';
import AIChatDrawer from '../components/AIChatDrawer';
import { Activity, Zap } from 'lucide-react';
import { db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { ingestTransaction } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Real-time Firestore Listener
  useEffect(() => {
    const q = query(
      collection(db, "transactions"),
      orderBy("timestamp", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore timestamp to readable time string
        time: doc.data().timestamp?.toDate().toLocaleTimeString('en-US', { hour12: false }) || 'Just now'
      }));
      setTransactions(txs);
    });

    return () => unsubscribe();
  }, []);

  const handleSimulate = async () => {
    setIsSimulating(true);
    const merchants = ['AMAZON', 'ZOMATO', 'APPLE_STORE', 'BINANCE', 'UNKNOWN_ATM_RU'];
    const categs = ['shopping', 'food', 'tech', 'finance', 'withdrawal'];
    const cities = ['New York', 'Mumbai', 'London', 'Dubai'];
    
    const mockTx = {
      amount: (Math.random() * 50000).toFixed(0),
      merchant: merchants[Math.floor(Math.random() * merchants.length)],
      category: categs[Math.floor(Math.random() * categs.length)],
      location_city: cities[Math.floor(Math.random() * cities.length)],
      device_id: "iphone_v12_active"
    };

    try {
      await ingestTransaction(DEMO_USER_ID, mockTx);
    } catch (e) {
      console.error("Simulation failed", e);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="flex flex-col gap-12 mt-12 relative">
      <header className="flex justify-between items-end border-b border-color-text-dark/20 pb-8 relative z-10">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            Global Liquidity
          </h2>
          <h1 className="font-serif text-7xl font-semibold tracking-tight text-white m-0 leading-none">
            ₹24,091<span className="text-color-text-dark">.50</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSimulate}
            disabled={isSimulating}
            className="glass-panel px-6 py-3 rounded-lg flex items-center gap-3 border-color-amber/30 hover:border-color-amber/80 transition group disabled:opacity-50"
          >
             <Zap size={16} className={`${isSimulating ? 'animate-pulse' : ''} text-color-amber`} />
             <span className="text-xs font-mono tracking-widest text-color-amber uppercase">
               {isSimulating ? 'Processing...' : 'Simulate Ingest'}
             </span>
          </button>
          <div className="glass-panel px-6 py-3 rounded-lg flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-color-amber animate-pulse border border-color-amber/50"></div>
             <span className="text-xs font-mono tracking-widest text-color-amber uppercase">Node Connected</span>
          </div>
        </div>
      </header>
      
      <div className="grid grid-cols-12 gap-12 relative z-10">
        <div className="col-span-8 flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-color-text-dark/20 pb-2">
            <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} /> Live Telemetry
            </h3>
            <span className="text-[10px] uppercase font-mono text-color-text-dark">Auto-refresh: ON</span>
          </div>
          
          <div className="flex flex-col gap-4">
            <AnimatePresence initial={false}>
              {transactions.map((tx) => (
                <TransactionCard 
                  key={tx.id} 
                  transaction={tx} 
                  onWhy={(transaction) => setSelectedTx(transaction)} 
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="col-span-4 flex flex-col gap-6">
          <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest border-b border-color-text-dark/20 pb-2">
            Active Alerts
          </h3>
          <div className="glass-panel glow-crimson p-6 rounded-xl border-color-crimson/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-color-crimson blur-3xl opacity-20 pointer-events-none" />
            <h4 className="text-color-crimson font-mono uppercase tracking-widest text-sm mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-color-crimson rounded-full animate-ping" />
              Breach Attempt
            </h4>
            <p className="text-sm font-mono text-color-text-light/80 mb-4">
              Anomaly detected in recent geolocation data points targeting account vector alpha.
            </p>
            <button className="w-full py-2 border border-color-crimson text-color-crimson text-xs uppercase font-mono hover:bg-color-crimson/10 transition">
              Lock Vector
            </button>
          </div>

          <div className="glass-panel p-6 rounded-xl border-color-amber/30 mt-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-color-amber blur-3xl opacity-10 pointer-events-none" />
            <h4 className="text-color-amber font-mono uppercase tracking-widest text-sm mb-3">
              Liquidity Drain Alert
            </h4>
            <h1 className="font-serif text-3xl text-white mb-2">-₹4,200</h1>
            <p className="text-[10px] font-mono text-color-text-dark">
              Predicted shortfall across registered wallets by 0400 HRS.
            </p>
          </div>
        </div>
      </div>

      <AIChatDrawer 
        transaction={selectedTx} 
        isOpen={!!selectedTx} 
        onClose={() => setSelectedTx(null)} 
      />
    </div>
  )
}
