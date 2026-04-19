import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ShieldCheck, Fingerprint, Lock, Loader2, AlertCircle } from 'lucide-react';
import { scanCheque } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function ChequeScan() {
  const [step, setStep] = useState(0); // 0: Idle, 1: Scanning, 2: Analyzing, 3: Success, 4: Error
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async () => {
    setStep(1);
    setError(null);
    
    const mockImageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

    try {
      const result = await scanCheque(DEMO_USER_ID, mockImageBase64);
      if (result.success) {
        setScanResult(result.extracted);
        setStep(2);
        setTimeout(() => setStep(3), 1500);
      } else {
        setError("AI Extraction failed.");
        setStep(4);
      }
    } catch (err) {
      setError("Connection to AI Node failed.");
      setStep(4);
    }
  };

  return (
    <div className="flex flex-col h-[80vh] relative mt-12">
      <header className="flex justify-between items-end border-b border-color-text-dark/20 pb-8 flex-shrink-0">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            Optical Intake
          </h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0">
            Document Scanner
          </h1>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-6 py-3 rounded-lg flex items-center gap-3 border-emerald-500/30">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-xs font-mono tracking-widest text-emerald-500 uppercase">Vision API Online</span>
          </div>
        </div>
      </header>

      <div className="flex-1 relative mt-12 glass-panel rounded-2xl overflow-hidden flex flex-col items-center justify-center border-color-text-dark/10">
        
        {/* Animated Viewfinder Brackets */}
        <div className="absolute inset-12 pointer-events-none z-10 flex flex-col justify-between">
            <div className="flex justify-between h-8">
                <div className="w-8 border-t-2 border-l-2 border-color-amber opacity-50"></div>
                <div className="w-8 border-t-2 border-r-2 border-color-amber opacity-50"></div>
            </div>
            <div className="flex justify-between h-8">
                <div className="w-8 border-b-2 border-l-2 border-color-amber opacity-50"></div>
                <div className="w-8 border-b-2 border-r-2 border-color-amber opacity-50"></div>
            </div>
        </div>

        {/* Scanning Laser */}
        <AnimatePresence>
          {step === 1 && (
            <motion.div 
              initial={{ top: '10%' }}
              animate={{ top: '90%' }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', ease: "linear" }}
              className="absolute left-1/4 right-1/4 h-[2px] bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.8)] z-20"
            />
          )}
        </AnimatePresence>

        {/* Dynamic Content based on Steps */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step-0"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-6 z-20"
            >
              <div className="w-24 h-24 rounded-full border border-color-text-dark/30 flex items-center justify-center">
                <Scan size={40} className="text-color-text-dark" />
              </div>
              <p className="font-mono text-color-text-light/70 uppercase tracking-widest text-sm">Align document within the frame</p>
              <button 
                onClick={handleScan}
                className="mt-6 px-12 py-4 bg-color-surface-hover border border-color-amber/40 text-color-amber hover:bg-color-amber hover:text-black uppercase tracking-[0.2em] font-bold transition-all"
              >
                Initiate Capture
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div 
              key="step-1"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="z-20 text-center"
            >
              <h2 className="text-xl font-mono text-emerald-500 tracking-widest uppercase mb-4 animate-pulse">Scanning Grid</h2>
              <p className="font-mono text-xs text-color-text-dark uppercase">Processing image matrix...</p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step-2"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="z-20 w-full max-w-lg px-8 flex flex-col gap-6"
            >
              <div className="flex items-center gap-4 text-emerald-500 border-b border-color-text-dark/20 pb-4">
                 <ShieldCheck size={24} />
                 <span className="font-mono uppercase tracking-widest text-sm">Validating Endorsements</span>
              </div>
              <ul className="flex flex-col gap-4 font-mono text-sm">
                 <ExtractRow label="PAYEE" value={scanResult?.payee_name || "NOT DETECTED"} />
                 <ExtractRow label="AMOUNT" value={`₹${scanResult?.amount || "0"}`} />
                 <ExtractRow label="ACC_NO" value={scanResult?.account_number || "PENDING"} />
                 <ExtractRow label="SIG" value={scanResult?.signature_present ? "MATCH (100%)" : "MISSING"} isSig={true} />
              </ul>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step-3"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="z-20 text-center flex flex-col items-center gap-6"
            >
              <div className="w-24 h-24 rounded-full border border-emerald-500/50 flex items-center justify-center glow-emerald bg-emerald-500/10">
                <Lock size={40} className="text-emerald-500" />
              </div>
              <div className="flex flex-col gap-2">
                 <h2 className="text-2xl font-serif text-white">Clearance Authorized</h2>
                 <p className="font-mono text-xs text-color-text-dark uppercase tracking-widest">Transaction secured on-chain.</p>
              </div>
              <button 
                onClick={() => setStep(0)}
                className="mt-6 px-12 py-4 bg-color-surface border border-color-text-dark/40 text-color-text-light hover:border-white uppercase tracking-[0.2em] font-bold transition-all text-xs"
              >
                Scan Next
              </button>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step-4"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="z-20 text-center flex flex-col items-center gap-6"
            >
              <div className="w-24 h-24 rounded-full border border-color-crimson/50 flex items-center justify-center bg-color-crimson/10">
                <AlertCircle size={40} className="text-color-crimson" />
              </div>
              <div className="flex flex-col gap-2">
                 <h2 className="text-2xl font-serif text-white uppercase tracking-tighter">Capture Error</h2>
                 <p className="font-mono text-xs text-color-crimson uppercase tracking-widest">{error}</p>
              </div>
              <button 
                onClick={() => setStep(0)}
                className="mt-6 px-12 py-4 bg-color-surface border border-color-text-dark/40 text-color-text-light hover:border-white uppercase tracking-[0.2em] font-bold transition-all text-xs"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function ExtractRow({ label, value, isSig }) {
  return (
    <li className="flex justify-between items-center group">
       <span className="text-color-text-dark">[{label}]</span>
       <div className="relative overflow-hidden w-48 text-right flex justify-end items-center gap-2">
         {isSig && <Fingerprint size={14} className="text-emerald-500" />}
         <motion.span 
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           className={`text-white ${isSig ? 'text-emerald-500' : ''}`}
         >
           {value}
         </motion.span>
       </div>
    </li>
  )
}
