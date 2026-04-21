import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, ShieldCheck, Cpu, Globe, ExternalLink, Loader2, Check, Database, Fingerprint, Network, Sparkles, Send } from 'lucide-react';
import { approveBeneficiary } from '../services/api';
import { useNavigate } from 'react-router-dom';

const DEMO_USER_ID = "guardian_demo_user";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 }
  }
};

export default function Beneficiary() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    accountNo: '',
    ifsc: '',
    bankName: '',
    bankAddress: ''
  });
  const [step, setStep] = useState(0); // 0: Input, 1: AI Scoring, 2: Blockchain, 3: Success
  const [result, setResult] = useState(null);

  const fillRandomData = () => {
    const names = ["Aarav Sharma", "Priya Patel", "Vikram Singh", "Ananya Iyer", "Rahul Gupta"];
    const banks = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra"];
    const locations = ["Nariman Point, Mumbai", "Connaught Place, Delhi", "Koramangala, Bangalore", "Hitech City, Hyderabad"];
    
    setFormData({
      name: names[Math.floor(Math.random() * names.length)],
      accountNo: Math.floor(1000000000 + Math.random() * 9000000000).toString(),
      ifsc: "BANK" + Math.floor(1000000 + Math.random() * 9000000),
      bankName: banks[Math.floor(Math.random() * banks.length)],
      bankAddress: locations[Math.floor(Math.random() * locations.length)]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.accountNo) return alert("Please enter at least Name and Account Number");
    
    setStep(1);
    
    try {
      const response = await approveBeneficiary(DEMO_USER_ID, formData);
      
      if (response.success) {
        setResult(response);
        // Visual sequence for the demo
        setTimeout(() => setStep(2), 2000); 
        setTimeout(() => setStep(3), 4500);
      } else {
        setStep(0);
        alert("Trust verification failed.");
      }
    } catch (err) {
      console.error(err);
      setStep(0);
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-12 mt-12 mb-32 relative z-10 w-full max-w-4xl mx-auto"
    >
      <motion.header variants={itemVariants} className="text-center mb-0">
        <h2 className="text-color-text-dark text-xs uppercase tracking-[0.3em] mb-4 font-bold drop-shadow-sm">Trust Engine Protocol</h2>
        <h1 className="font-serif text-6xl font-semibold text-white mb-4 drop-shadow-md">Beneficiary Resolution</h1>
        <p className="font-mono text-sm text-color-text-dark max-w-lg mx-auto">Smart-contract fortified identity verification matrix.</p>
      </motion.header>

      {/* Trust Score Ring */}
      <motion.div variants={itemVariants} className="flex justify-center mb-4 relative scale-90 clay-panel rounded-full p-8 self-center w-fit">
        <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Background SVG */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
              <circle cx="128" cy="128" r="120" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="8" fill="none" />
              <motion.circle 
                cx="128" cy="128" r="120" 
                stroke="currentColor" 
                strokeWidth="8" 
                fill="none" 
                strokeLinecap="round"
                className={step === 3 ? "text-emerald-500 drop-shadow-[0_0_15px_#10b981]" : step > 0 ? "text-color-amber drop-shadow-[0_0_15px_#FFCC00]" : "text-color-text-dark"}
                initial={{ strokeDasharray: "753", strokeDashoffset: "753" }}
                animate={{ 
                  strokeDashoffset: step === 3 ? (753 - (753 * (result?.trust_score / 100 || 0.94))) : step > 0 ? 300 : 753 
                }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </svg>
            
            <div className="flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-color-text-dark mb-2 font-bold">Trust Index</span>
                <motion.span 
                  className={`font-serif text-7xl font-bold ${step === 3 ? 'text-emerald-500 drop-shadow-lg' : 'text-white'}`}
                >
                  {step === 3 ? (result?.trust_score || '94') : step > 0 ? '...' : '--'}
                </motion.span>
            </div>
        </div>

        {step === 3 && (
            <motion.div 
               initial={{ opacity: 0, scale: 0 }}
               animate={{ opacity: 1, scale: 1 }}
               className="absolute top-4 right-4 bg-emerald-500 border border-emerald-400 p-3 text-black rounded-full shadow-[0_0_30px_rgba(16,185,129,0.8)]"
            >
               <Check size={24} />
            </motion.div>
        )}
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-col items-center gap-6">
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full clay-panel p-10">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest pl-2">Account Holder Name</label>
                  <input 
                    placeholder="e.g. John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="bg-color-surface border border-color-text-dark/20 p-4 rounded-xl shadow-inner text-white font-mono text-xs focus:border-color-amber outline-none transition-all focus:shadow-[0_0_10px_rgba(255,204,0,0.1)]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest pl-2">Bank Account Number</label>
                  <input 
                    placeholder="Enter digits only"
                    value={formData.accountNo}
                    onChange={(e) => setFormData({...formData, accountNo: e.target.value})}
                    className="bg-color-surface border border-color-text-dark/20 p-4 rounded-xl shadow-inner text-white font-mono text-xs focus:border-color-amber outline-none transition-all focus:shadow-[0_0_10px_rgba(255,204,0,0.1)]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest pl-2">IFSC Code</label>
                  <input 
                    placeholder="e.g. HDFC0001234"
                    value={formData.ifsc}
                    onChange={(e) => setFormData({...formData, ifsc: e.target.value})}
                    className="bg-color-surface border border-color-text-dark/20 p-4 rounded-xl shadow-inner text-white font-mono text-xs focus:border-color-amber outline-none transition-all focus:shadow-[0_0_10px_rgba(255,204,0,0.1)]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest pl-2">Bank Name</label>
                  <input 
                    placeholder="e.g. HDFC Bank"
                    value={formData.bankName}
                    onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                    className="bg-color-surface border border-color-text-dark/20 p-4 rounded-xl shadow-inner text-white font-mono text-xs focus:border-color-amber outline-none transition-all focus:shadow-[0_0_10px_rgba(255,204,0,0.1)]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest pl-2">Bank Branch Address</label>
                  <textarea 
                    rows="3"
                    placeholder="City, Area, Suite"
                    value={formData.bankAddress}
                    onChange={(e) => setFormData({...formData, bankAddress: e.target.value})}
                    className="bg-color-surface border border-color-text-dark/20 p-4 rounded-xl shadow-inner text-white font-mono text-xs focus:border-color-amber outline-none transition-all focus:shadow-[0_0_10px_rgba(255,204,0,0.1)] resize-none"
                  />
                </div>
                
                <div className="flex gap-4 mt-auto">
                  <button 
                    onClick={fillRandomData}
                    className="flex-1 clay-panel border-color-amber/30 text-color-amber px-4 py-4 text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-color-amber/10 transition-all"
                  >
                    <Sparkles size={16} /> Random Data
                  </button>
                  <button 
                    onClick={handleSubmit}
                    className="flex-1 clay-btn px-4 py-4 text-color-amber uppercase tracking-[0.2em] font-bold transition-all text-xs text-center"
                  >
                    Analyze Target
                  </button>
                </div>
              </div>
            </div>
          )}

          {step > 0 && (
            <div className="w-full flex flex-col gap-4 max-w-2xl mx-auto">
              <ProgressRow 
                icon={<Database />} title="Scanning Account Matrix" active={step === 1} done={step > 1} 
              />
              <ProgressRow 
                icon={<Fingerprint />} title="AI Trust Scoring (Vertex Algo)" active={step === 1} done={step > 1} 
              />
              <ProgressRow 
                icon={<Network />} title="Ethereum Sepolia Securing" active={step === 2} done={step > 2} 
              />
            </div>
          )}

          {step === 3 && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="mt-6 p-10 clay-panel clay-panel-amber w-full max-w-3xl text-center"
            >
               <p className="font-mono text-emerald-500 font-bold text-lg mb-2 uppercase tracking-widest drop-shadow-sm">Identity Authenticated</p>
               <p className="font-mono text-xs text-color-text-dark mb-8 italic">"{result?.analysis}"</p>
               
               <div className="grid grid-cols-2 gap-8 mb-10 text-left">
                  <div className="clay-panel p-4 bg-black/20">
                    <p className="text-[10px] text-color-text-dark uppercase font-bold mb-1">Target Name</p>
                    <p className="text-white font-mono font-bold">{formData.name}</p>
                  </div>
                  <div className="clay-panel p-4 bg-black/20">
                    <p className="text-[10px] text-color-text-dark uppercase font-bold mb-1">Status</p>
                    <p className="text-emerald-500 font-mono font-bold uppercase">Whitelisted</p>
                  </div>
               </div>

               <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-3">
                    <p className="text-[10px] font-mono text-color-text-light/50 uppercase tracking-widest">On-Chain Proof</p>
                    <a 
                      href={result?.etherscan_url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex justify-center items-center gap-2 font-mono text-xs text-color-amber font-bold border-b border-color-amber/40 pb-1 hover:text-white transition-colors w-fit mx-auto"
                    >
                      {result?.blockchain_tx_hash?.substring(0,32)}... <ExternalLink size={14} />
                    </a>
                  </div>
                  
                  <div className="flex gap-6 justify-center mt-6">
                    <button 
                      onClick={() => setStep(0)}
                      className="clay-panel px-8 py-4 font-mono text-[10px] text-color-text-light uppercase font-bold hover:text-color-amber transition-all"
                    >
                      Verify Another
                    </button>
                    <button 
                      onClick={() => navigate('/payment', { state: { beneficiary: result.beneficiary } })}
                      className="clay-btn px-10 py-4 font-mono text-[10px] text-color-amber uppercase font-bold flex items-center gap-3 shadow-[0_0_30px_rgba(255,204,0,0.3)] hover:scale-105 transition-transform"
                    >
                      <Send size={16} /> Proceed to Payment
                    </button>
                  </div>
               </div>
            </motion.div>
          )}
      </motion.div>
    </motion.div>
  );
}

function ProgressRow({ icon, title, active, done }) {
  return (
    <div className={`p-5 clay-panel flex items-center justify-between transition-all duration-500 ${
        done ? 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)] opacity-70' : 
        active ? 'clay-panel-amber scale-105 z-10 opacity-100' : 
        'border-color-text-dark/10 opacity-40'
    }`}>
        <div className="flex items-center gap-4">
           <span className={done ? "text-emerald-500 drop-shadow-[0_0_5px_currentColor]" : active ? "text-color-amber drop-shadow-[0_0_5px_currentColor]" : "text-color-text-dark"}>
             {icon}
           </span>
           <span className={`font-mono text-sm tracking-widest uppercase font-bold ${done ? "text-emerald-500" : active ? "text-white drop-shadow-sm" : "text-color-text-dark"}`}>
             {title}
           </span>
        </div>
        <div>
           {done ? (
             <Check size={20} className="text-emerald-500 drop-shadow-[0_0_5px_currentColor]" />
           ) : active ? (
             <div className="w-2 h-2 bg-color-amber rounded-full animate-ping shadow-[0_0_10px_currentColor]" />
           ) : null}
        </div>
    </div>
  )
}
