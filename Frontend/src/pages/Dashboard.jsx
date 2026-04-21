import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TransactionCard from '../components/TransactionCard';
import AIChatDrawer from '../components/AIChatDrawer';
import { Activity, Zap, ShieldAlert, AlertTriangle } from 'lucide-react';
import { ingestTransaction, getTransactionHistory } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

// Animated container variants (21st.dev style spring staggered)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 }
  }
};

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchLatest() {
      try {
        const data = await getTransactionHistory(DEMO_USER_ID, 10);
        if (isMounted && data.success) {
          const txs = (data.transactions || []).map(tx => ({
            ...tx,
            time: tx.timestamp ? new Date(tx.timestamp).toLocaleTimeString('en-US', { hour12: false }) : 'Just now'
          }));
          setTransactions(txs);
        }
      } catch (err) { console.error(err); }
    }

    fetchLatest();
    const interval = setInterval(fetchLatest, 5000);
    return () => { isMounted = false; clearInterval(interval); };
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
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex flex-col gap-12 mt-12 relative"
    >
      <motion.header variants={itemVariants} className="flex justify-between items-end pb-8 relative z-10 border-b border-color-text-dark/10">
        <div>
          <motion.div 
            whileHover={{ x: 5 }}
            className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2 cursor-default"
          >
            Global Liquidity
          </motion.div>
          <motion.h1 
            initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="font-serif text-6xl md:text-7xl font-bold tracking-tight text-white m-0 leading-none drop-shadow-2xl"
          >
            ₹24,091<span className="text-color-text-dark text-4xl hidden md:inline-block">.50</span>
          </motion.h1>
        </div>
        <div className="flex gap-4">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSimulate}
            disabled={isSimulating}
            className="clay-btn px-6 py-3 flex items-center gap-3 group disabled:opacity-50"
          >
             <Zap size={16} className={`${isSimulating ? 'animate-pulse' : 'group-hover:rotate-12 transition-transform'} text-color-amber`} />
             <span className="text-xs font-mono tracking-widest text-color-amber uppercase">
               {isSimulating ? 'Processing...' : 'Simulate Ingest'}
             </span>
          </motion.button>
          <div className="clay-panel px-6 py-3 flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-color-amber animate-pulse shadow-[0_0_8px_var(--color-amber)]"></div>
             <span className="text-xs font-mono tracking-widest text-color-amber uppercase">Connected</span>
          </div>
        </div>
      </motion.header>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Column: Transactions */}
        <motion.div variants={itemVariants} className="col-span-12 md:col-span-8 flex flex-col gap-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} className="text-color-amber" /> Live Telemetry
            </h3>
            <span className="text-[10px] uppercase font-mono text-color-amber/80 bg-color-amber/10 px-2 py-1 rounded-full">Auto-refresh Active</span>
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
        </motion.div>
        
        {/* Right Column: Alerts & Insights */}
        <motion.div variants={itemVariants} className="col-span-12 md:col-span-4 flex flex-col gap-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest">
              Active Alerts
            </h3>
          </div>

          <motion.div 
            whileHover={{ y: -5, scale: 1.02 }}
            className="clay-panel clay-panel-crimson p-6 relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-color-crimson rounded-full blur-[50px] opacity-20 group-hover:opacity-40 transition-opacity" />
            <h4 className="text-color-crimson font-mono uppercase tracking-widest text-sm mb-3 flex items-center gap-2 font-bold">
              <ShieldAlert size={16} /> Breach Attempt
            </h4>
            <p className="text-sm font-mono text-color-text-light/80 mb-6 leading-relaxed">
              Anomaly detected in recent geolocation data points targeting account vector alpha.
            </p>
            <button className="clay-btn w-full py-3 text-color-crimson text-xs uppercase font-mono tracking-widest font-bold">
              Lock Vector
            </button>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5, scale: 1.02 }}
            className="clay-panel clay-panel-amber p-6 mt-2 relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-color-amber rounded-full blur-[40px] opacity-10 group-hover:opacity-30 transition-opacity" />
            <h4 className="text-color-amber font-mono uppercase tracking-widest text-sm mb-3 flex items-center gap-2 font-bold">
              <AlertTriangle size={16} /> Liquidity Drain
            </h4>
            <h1 className="font-serif text-4xl text-white mb-2 drop-shadow-md">-₹4,200</h1>
            <p className="text-[11px] font-mono text-color-text-dark leading-relaxed">
              Predicted shortfall across registered wallets by 0400 HRS. Action required.
            </p>
          </motion.div>
        </motion.div>
      </div>

      <AIChatDrawer 
        transaction={selectedTx} 
        isOpen={!!selectedTx} 
        onClose={() => setSelectedTx(null)} 
      />
    </motion.div>
  )
}
