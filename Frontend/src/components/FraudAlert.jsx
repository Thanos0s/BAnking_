import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, MapPin, Clock, Zap } from 'lucide-react';

export default function FraudAlert({ alert, onDismiss }) {
  if (!alert) return null;

  const severityConfig = {
    CRITICAL: { border: 'border-color-crimson/60', glow: 'shadow-[0_0_30px_rgba(255,42,42,0.2)]', text: 'text-color-crimson', bg: 'bg-color-crimson/10', dot: 'bg-color-crimson' },
    HIGH:     { border: 'border-orange-500/60',    glow: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]', text: 'text-orange-400',    bg: 'bg-orange-500/10',    dot: 'bg-orange-400' },
    MEDIUM:   { border: 'border-color-amber/50',   glow: 'shadow-[0_0_15px_rgba(255,204,0,0.1)]',   text: 'text-color-amber',   bg: 'bg-color-amber/10',   dot: 'bg-color-amber' },
    LOW:      { border: 'border-color-text-dark/30',glow: '',                                         text: 'text-color-text-dark',bg: 'bg-color-surface',    dot: 'bg-gray-500' },
  };

  const cfg = severityConfig[alert.severity] || severityConfig.MEDIUM;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,   scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.97 }}
        transition={{ type: 'spring', damping: 20 }}
        className={`
          glass-panel rounded-xl p-5 border ${cfg.border} ${cfg.glow}
          flex items-start gap-4 relative overflow-hidden
        `}
      >
        {/* Left accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.dot}`} />

        {/* Icon */}
        <div className={`p-2 rounded-lg ${cfg.bg} flex-shrink-0 ml-2`}>
          <ShieldAlert size={20} className={cfg.text} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
            <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${cfg.text}`}>
              {alert.type || 'FRAUD'} · {alert.severity || 'MEDIUM'}
            </span>
          </div>
          <p className="text-sm text-color-text-light leading-relaxed font-mono">
            {alert.message}
          </p>
          <div className="flex items-center gap-4 mt-3">
            {alert.location && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-color-text-dark">
                <MapPin size={10} /> {alert.location}
              </span>
            )}
            <span className="flex items-center gap-1 text-[10px] font-mono text-color-text-dark">
              <Clock size={10} /> {alert.time || 'Just now'}
            </span>
            {alert.related_tx_id && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-color-text-dark">
                <Zap size={10} /> TX#{alert.related_tx_id.substring(0, 8)}
              </span>
            )}
          </div>
        </div>

        {/* Dismiss */}
        {onDismiss && (
          <button
            onClick={() => onDismiss(alert.alert_id)}
            className="text-color-text-dark hover:text-white transition-colors flex-shrink-0"
          >
            <X size={16} />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
