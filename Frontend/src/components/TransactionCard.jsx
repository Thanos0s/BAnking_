import { motion } from 'framer-motion';
import { Eye, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';

export default function TransactionCard({ transaction, onWhy }) {
  const isFraud = transaction.riskScore < 50;
  const isSuspicious = transaction.riskScore >= 50 && transaction.riskScore < 80;
  const isSafe = transaction.riskScore >= 80;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`relative p-5 glass-panel rounded-xl flex flex-col gap-4 overflow-hidden group ${
        isFraud ? 'glow-crimson border-color-crimson/50' : 
        isSuspicious ? 'border-color-amber/40 shadow-[0_0_15px_rgba(255,204,0,0.05)]' : 
        'border-emerald-500/20'
      }`}
    >
      {/* Background ambient glow based on risk */}
      <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none ${
        isFraud ? 'bg-color-crimson' : isSuspicious ? 'bg-color-amber' : 'bg-emerald-500'
      }`} />

      <div className="flex justify-between items-start z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-color-surface-hover/80 backdrop-blur-md border ${
            isFraud ? 'border-color-crimson/30 text-color-crimson' : 
            isSuspicious ? 'border-color-amber/30 text-color-amber' : 
            'border-emerald-500/30 text-emerald-400'
          }`}>
            {isFraud ? <ShieldAlert size={20} /> : 
             isSuspicious ? <Eye size={20} /> : 
             <CheckCircle2 size={20} />}
          </div>
          <div>
            <h4 className="font-mono text-white text-sm tracking-wide">{transaction.merchant}</h4>
            <span className="text-color-text-dark text-xs tracking-widest">{transaction.time}</span>
          </div>
        </div>
        <div className="text-right">
          <h5 className="font-serif text-2xl text-white">-₹{transaction.amount}</h5>
        </div>
      </div>

      <div className="flex items-end justify-between mt-2 z-10 border-t border-color-text-dark/10 pt-4">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-color-text-dark mb-1">AI Risk Assessment</span>
          <div className="flex items-center gap-2">
            <span className={`text-lg font-bold font-mono tracking-tighter ${
              isFraud ? 'text-color-crimson' : isSuspicious ? 'text-color-amber' : 'text-emerald-400'
            }`}>
              {transaction.riskScore}
            </span>
            <span className="text-xs uppercase tracking-widest text-color-text-light/60">
              / 100
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          {(!isSafe) && (
            <button className="px-4 py-1.5 uppercase tracking-widest text-[10px] font-bold border border-color-crimson/50 text-color-crimson rounded hover:bg-color-crimson/10 transition-colors">
              Block
            </button>
          )}
          <button 
            onClick={() => onWhy(transaction)}
            className="px-4 py-1.5 uppercase tracking-widest text-[10px] bg-color-surface-hover text-color-text-light border border-color-text-dark/30 rounded flex items-center gap-1 hover:border-color-text-light/50 transition-colors"
          >
            Explain <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
