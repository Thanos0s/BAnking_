import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, ShieldCheck, Cpu, Globe, ExternalLink, Loader2, Check, Database, Fingerprint, Network } from 'lucide-react';
import { approveBeneficiary } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function Beneficiary() {
  const [formData, setFormData] = useState({
    name: 'Target Account 01',
    account: '4020129844',
    bank: 'INTERNAL_VAULT_NODE'
  });
  const [step, setStep] = useState(0); // 0: Input, 1: AI Scoring, 2: Blockchain, 3: Success
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStep(1);
    
    try {
      // Step 1: Trigger AI Trust Score & Blockchain Registry
      const response = await approveBeneficiary(DEMO_USER_ID, formData.account, formData.name);
      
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
    <div className="flex flex-col gap-12 mt-12 relative z-10 w-full max-w-4xl mx-auto">
      <header className="text-center mb-0">
        <h2 className="text-color-text-dark text-xs uppercase tracking-[0.3em] mb-4">Trust Engine Protocol</h2>
        <h1 className="font-serif text-5xl font-semibold text-white mb-2">Beneficiary Resolution</h1>
        <p className="font-mono text-sm text-color-text-dark max-w-lg mx-auto">Smart-contract fortified identity verification matrix.</p>
      </header>

      {/* Trust Score Ring */}
      <div className="flex justify-center mb-4 relative scale-90">
        <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Background SVG */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="128" cy="128" r="120" stroke="rgba(102, 102, 102, 0.1)" strokeWidth="4" fill="none" />
              <motion.circle 
                cx="128" cy="128" r="120" 
                stroke="currentColor" 
                strokeWidth="6" 
                fill="none" 
                strokeLinecap="round"
                className={step === 3 ? "text-emerald-500" : step > 0 ? "text-color-amber" : "text-color-text-dark"}
                initial={{ strokeDasharray: "753", strokeDashoffset: "753" }}
                animate={{ 
                  strokeDashoffset: step === 3 ? (753 - (753 * (result?.trust_score / 100 || 0.94))) : step > 0 ? 300 : 753 
                }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </svg>
            
            <div className="flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-color-text-dark mb-2">Trust Index</span>
                <motion.span 
                  className={`font-serif text-7xl font-bold ${step === 3 ? 'text-emerald-500' : 'text-white'}`}
                >
                  {step === 3 ? (result?.trust_score || '94') : step > 0 ? '...' : '--'}
                </motion.span>
            </div>
        </div>

        {step === 3 && (
            <motion.div 
               initial={{ opacity: 0, scale: 0 }}
               animate={{ opacity: 1, scale: 1 }}
               className="absolute top-4 right-4 bg-emerald-500 border border-emerald-400 p-2 text-black rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)]"
            >
               <Check size={20} />
            </motion.div>
        )}
      </div>

      <div className="flex flex-col items-center gap-6">
          {step === 0 && (
            <div className="flex flex-col gap-4 w-64">
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[10px] text-color-text-dark uppercase">Entity Name</label>
                <input 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-color-surface border border-color-text-dark/40 p-3 text-white font-mono text-xs focus:border-color-amber outline-none transition-all"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[10px] text-color-text-dark uppercase">Account Number</label>
                <input 
                  value={formData.account}
                  onChange={(e) => setFormData({...formData, account: e.target.value})}
                  className="bg-color-surface border border-color-text-dark/40 p-3 text-white font-mono text-xs focus:border-color-amber outline-none transition-all"
                />
              </div>
              <button 
                onClick={handleSubmit}
                className="mt-4 px-12 py-4 glass-panel border-color-text-dark/40 text-white hover:border-color-amber/50 hover:text-color-amber uppercase tracking-[0.2em] font-bold transition-all text-xs text-center"
              >
                Analyze Target
              </button>
            </div>
          )}

          {step > 0 && (
            <div className="w-full flex flex-col gap-4">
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-6 glass-panel border-emerald-500/20 w-full text-center"
            >
               <p className="font-mono text-emerald-500 text-sm mb-2">Account Linked & Authorized</p>
               <div className="flex flex-col gap-2">
                  <p className="text-[10px] font-mono text-color-text-dark uppercase">Hash: {result?.blockchain_tx_hash?.substring(0,24)}...</p>
                  <a 
                    href={result?.etherscan_url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex justify-center items-center gap-2 font-mono text-xs text-color-text-dark border-b border-color-text-dark/40 pb-1 hover:text-white transition-colors w-fit mx-auto"
                  >
                    View on Sepolia Explorer <ExternalLink size={12} />
                  </a>
               </div>
               <button 
                onClick={() => setStep(0)}
                className="mt-6 font-mono text-[10px] text-color-text-dark uppercase hover:text-white"
               >
                 Register New Identity
               </button>
            </motion.div>
          )}
      </div>
    </div>
  );
}

function ProgressRow({ icon, title, active, done }) {
  return (
    <div className={`p-4 glass-panel rounded-lg flex items-center justify-between transition-all duration-500 ${
        done ? 'border-emerald-500/30 glow-emerald opacity-50' : 
        active ? 'border-color-amber/50 glow-amber scale-105 z-10 opacity-100' : 
        'border-color-text-dark/10 opacity-30'
    }`}>
        <div className="flex items-center gap-4">
           <span className={done ? "text-emerald-500" : active ? "text-color-amber" : "text-color-text-dark"}>
             {icon}
           </span>
           <span className={`font-mono text-sm tracking-widest uppercase ${done ? "text-emerald-500" : active ? "text-color-amber" : "text-color-text-dark"}`}>
             {title}
           </span>
        </div>
        <div>
           {done ? (
             <Check size={18} className="text-emerald-500" />
           ) : active ? (
             <div className="w-1.5 h-1.5 bg-color-amber rounded-full animate-ping" />
           ) : null}
        </div>
    </div>
  )
}
