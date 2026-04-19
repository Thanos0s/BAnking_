import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, AlertTriangle } from 'lucide-react';

/**
 * MapOverlay — Shows a visual fraud location anomaly overlay.
 * Uses a stylized SVG "map" since Maps JS API requires a billing account.
 * For a real integration, swap the inner div with a <GoogleMap> component.
 *
 * Props:
 *   isOpen: bool
 *   onClose: fn
 *   homeCity: string
 *   txCity: string
 *   riskScore: number
 */
export default function MapOverlay({ isOpen, onClose, homeCity = 'Mumbai', txCity = 'New York', riskScore = 85 }) {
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
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 22 }}
            className="fixed inset-x-4 top-[10%] bottom-[10%] max-w-2xl mx-auto z-50 glass-panel rounded-2xl border border-color-crimson/30 shadow-[0_0_60px_rgba(255,42,42,0.2)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-color-text-dark/20 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-color-crimson/10 rounded-lg">
                  <AlertTriangle size={18} className="text-color-crimson" />
                </div>
                <div>
                  <h3 className="font-mono text-sm uppercase tracking-widest text-color-crimson">Location Anomaly Detected</h3>
                  <p className="font-mono text-[10px] text-color-text-dark mt-0.5">Risk Score: {riskScore}/100</p>
                </div>
              </div>
              <button onClick={onClose} className="text-color-text-dark hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Map Visual (stylized SVG — replace with Google Maps for production) */}
            <div className="flex-1 relative bg-[#080d1a] overflow-hidden">
              {/* Grid lines */}
              <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFCC00" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Animated connection line */}
              <svg className="absolute inset-0 w-full h-full">
                <motion.line
                  x1="25%" y1="55%"
                  x2="75%" y2="40%"
                  stroke="#FF2A2A"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.4 }}
                />
                {/* Glow effect on line */}
                <motion.line
                  x1="25%" y1="55%"
                  x2="75%" y2="40%"
                  stroke="#FF2A2A"
                  strokeWidth="6"
                  opacity="0.15"
                  strokeDasharray="6 4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.4 }}
                />
              </svg>

              {/* Home City Pin */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="absolute"
                style={{ left: '22%', top: '48%', transform: 'translate(-50%, -100%)' }}
              >
                <div className="flex flex-col items-center">
                  <div className="bg-emerald-500 text-black px-2 py-1 rounded text-[9px] font-mono uppercase mb-1 whitespace-nowrap shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                    📍 {homeCity} (HOME)
                  </div>
                  <MapPin size={24} className="text-emerald-500" />
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping mt-0.5" />
                </div>
              </motion.div>

              {/* Transaction City Pin */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: 'spring' }}
                className="absolute"
                style={{ left: '75%', top: '33%', transform: 'translate(-50%, -100%)' }}
              >
                <div className="flex flex-col items-center">
                  <div className="bg-color-crimson text-white px-2 py-1 rounded text-[9px] font-mono uppercase mb-1 whitespace-nowrap shadow-[0_0_10px_rgba(255,42,42,0.5)]">
                    ⚠ {txCity} (FLAGGED)
                  </div>
                  <MapPin size={24} className="text-color-crimson" />
                  <div className="w-1.5 h-1.5 bg-color-crimson rounded-full animate-ping mt-0.5" />
                </div>
              </motion.div>

              {/* Risk badge in corner */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="absolute bottom-4 right-4 glass-panel border-color-crimson/40 rounded-lg px-4 py-3 flex items-center gap-3"
              >
                <div className="w-2 h-2 bg-color-crimson rounded-full animate-pulse" />
                <div>
                  <div className="font-mono text-[9px] text-color-text-dark uppercase tracking-widest">Distance anomaly</div>
                  <div className="font-mono text-color-crimson text-sm font-bold">~12,000 km</div>
                </div>
              </motion.div>
            </div>

            {/* Footer actions */}
            <div className="flex gap-3 p-5 border-t border-color-text-dark/20 flex-shrink-0">
              <button className="flex-1 bg-color-crimson/10 border border-color-crimson/50 text-color-crimson uppercase tracking-widest text-[10px] font-bold py-3 hover:bg-color-crimson/20 transition-colors rounded-lg">
                Block Transaction
              </button>
              <button onClick={onClose} className="flex-1 bg-color-surface-hover border border-color-text-dark/30 text-white uppercase tracking-widest text-[10px] py-3 hover:border-white transition-colors rounded-lg">
                Mark Safe
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
