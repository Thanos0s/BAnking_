import { motion } from 'framer-motion';
import { Check, Loader2, Lock, Cpu, Globe, ExternalLink } from 'lucide-react';

const STEPS = [
  { id: 'scanning',   icon: Cpu,   label: 'Scanning Identity' },
  { id: 'scoring',    icon: Cpu,   label: 'AI Trust Scoring' },
  { id: 'contract',   icon: Lock,  label: 'Smart Contract Write' },
  { id: 'confirmed',  icon: Globe, label: 'On-Chain Confirmed' },
];

/**
 * BlockchainStatus — animated step-by-step progress stepper
 * Props:
 *   currentStep: 'idle' | 'scanning' | 'scoring' | 'contract' | 'confirmed'
 *   etherscanUrl: string (shown at confirmed step)
 *   txHash: string
 */
export default function BlockchainStatus({ currentStep = 'idle', etherscanUrl, txHash }) {
  const getStepState = (stepId) => {
    const order = ['scanning', 'scoring', 'contract', 'confirmed'];
    const currentIdx = order.indexOf(currentStep);
    const stepIdx = order.indexOf(stepId);
    if (stepIdx < currentIdx) return 'done';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  };

  if (currentStep === 'idle') return null;

  return (
    <div className="flex flex-col gap-3 w-full">
      {STEPS.map((step, idx) => {
        const state = getStepState(step.id);
        const Icon = step.icon;

        return (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.15 }}
            className={`
              flex items-center justify-between p-4 rounded-lg border glass-panel transition-all duration-500
              ${state === 'done'    ? 'border-emerald-500/30 opacity-60' : ''}
              ${state === 'active' ? 'border-color-amber/50 shadow-[0_0_15px_rgba(255,204,0,0.1)] scale-[1.02]' : ''}
              ${state === 'pending'? 'border-color-text-dark/10 opacity-30' : ''}
            `}
          >
            <div className="flex items-center gap-3">
              <Icon
                size={16}
                className={
                  state === 'done'    ? 'text-emerald-500' :
                  state === 'active' ? 'text-color-amber'  :
                  'text-color-text-dark'
                }
              />
              <span className={`font-mono text-xs uppercase tracking-widest ${
                state === 'done'    ? 'text-emerald-500' :
                state === 'active' ? 'text-color-amber'  :
                'text-color-text-dark'
              }`}>
                {step.label}
              </span>
            </div>

            <div>
              {state === 'done'   && <Check size={14} className="text-emerald-500" />}
              {state === 'active' && (
                <div className="w-1.5 h-1.5 rounded-full bg-color-amber animate-ping" />
              )}
            </div>
          </motion.div>
        );
      })}

      {/* Etherscan Link */}
      {currentStep === 'confirmed' && etherscanUrl && (
        <motion.a
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          href={etherscanUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 mt-2 py-3 border border-emerald-500/30 text-emerald-500 font-mono text-[10px] uppercase tracking-widest hover:bg-emerald-500/10 transition-all rounded-lg"
        >
          <ExternalLink size={12} />
          View on Sepolia Explorer
        </motion.a>
      )}

      {currentStep === 'confirmed' && txHash && (
        <p className="text-center text-[9px] font-mono text-color-text-dark break-all px-2">
          {txHash}
        </p>
      )}
    </div>
  );
}
