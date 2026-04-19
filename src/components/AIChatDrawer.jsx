import { motion, AnimatePresence } from 'framer-motion';
import { X, Bot, ShieldAlert, FileText, MapPin, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { explainScore } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function AIChatDrawer({ transaction, isOpen, onClose }) {
  const [typedReasoning, setTypedReasoning] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if (isOpen && transaction) {
      setTypedReasoning('');
      setIsLoading(true);

      const fetchExplanation = async () => {
        try {
          const res = await explainScore(DEMO_USER_ID, transaction.tx_id || transaction.id);
          const fullText = res.explanation;
          
          let i = 0;
          const interval = setInterval(() => {
            setTypedReasoning(fullText.slice(0, i));
            i++;
            if (i > fullText.length) {
              clearInterval(interval);
              setIsLoading(false);
            }
          }, 15);
          return () => clearInterval(interval);
        } catch (e) {
          setTypedReasoning("Analysis node reported a connection timeout. Retrying link...");
          setIsLoading(false);
        }
      };

      fetchExplanation();
    }
  }, [isOpen, transaction]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-color-surface/95 backdrop-blur-2xl border-l border-color-text-dark/20 z-50 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.8)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-color-text-dark/20">
              <div className="flex items-center gap-3">
                <Bot className="text-color-amber" size={24} />
                <h3 className="font-mono tracking-widest uppercase text-sm">AI Analysis</h3>
              </div>
              <button 
                onClick={onClose}
                className="text-color-text-dark hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-8">
              
              <div className="glass-panel p-5 rounded-lg border-color-amber/20 shadow-[0_0_15px_rgba(255,204,0,0.05)] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-color-amber" />
                <span className="text-[10px] uppercase tracking-widest text-color-text-dark mb-2 block">Sentinel Output</span>
                <p className="font-mono text-sm leading-relaxed text-color-text-light/90">
                  {typedReasoning}
                  <span className="inline-block w-2 h-4 bg-color-amber ml-1 animate-pulse align-middle" />
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <h4 className="text-[10px] uppercase tracking-widest text-color-text-dark border-b border-color-text-dark/20 pb-2">Risk Vectors</h4>
                
                <div className="flex flex-col gap-3">
                  <VectorRow icon={<MapPin size={14} />} label="Location Mismatch" score={98} />
                  <VectorRow icon={<FileText size={14} />} label="Volume Anomaly" score={85} />
                  <VectorRow icon={<ShieldAlert size={14} />} label="Merchant History" score={72} />
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-auto">
                <h4 className="text-[10px] uppercase tracking-widest text-color-text-dark border-b border-color-text-dark/20 pb-2">Manual Override</h4>
                <div className="flex gap-3">
                   <button className="flex-1 bg-color-crimson/10 border border-color-crimson/50 text-color-crimson uppercase tracking-wider text-[10px] font-bold py-3 hover:bg-color-crimson/20 transition-colors">
                     Confirm Fraud
                   </button>
                   <button className="flex-1 bg-color-surface-hover border border-color-text-dark/30 text-white uppercase tracking-wider text-[10px] py-3 hover:bg-color-surface-hover/80 transition-colors">
                     Dismiss (Safe)
                   </button>
                </div>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function VectorRow({ icon, label, score }) {
  return (
    <div className="flex items-center justify-between text-sm font-mono group">
      <div className="flex items-center gap-3 text-color-text-light/70 group-hover:text-white transition-colors">
        <span className="text-color-text-dark">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-24 h-1 bg-color-surface-hover rounded-full overflow-hidden">
           <motion.div 
             initial={{ width: 0 }}
             animate={{ width: `${score}%` }}
             transition={{ delay: 0.5, duration: 1, type: 'spring' }}
             className={`h-full ${score > 90 ? 'bg-color-crimson' : 'bg-color-amber'}`}
           />
        </div>
        <span className={`w-6 text-right ${score > 90 ? 'text-color-crimson' : 'text-color-amber'}`}>{score}</span>
      </div>
    </div>
  )
}
