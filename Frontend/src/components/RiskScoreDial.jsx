import { motion } from 'framer-motion';

/**
 * RiskScoreDial — animated circular gauge for fraud/trust score
 * Props:
 *   score: number (0–100)
 *   size: number (SVG width/height, default 200)
 *   label: string (center label, default 'Risk Score')
 *   mode: 'risk' | 'trust'  (affects colour logic)
 */
export default function RiskScoreDial({ score = 0, size = 200, label = 'Risk Score', mode = 'risk' }) {
  const radius = (size / 2) - 12;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * score) / 100;

  // Colour by score + mode
  const getColor = () => {
    if (mode === 'trust') {
      if (score >= 80) return '#10b981'; // emerald
      if (score >= 50) return '#FFCC00'; // amber
      return '#FF2A2A'; // crimson
    }
    // risk mode — high score = bad
    if (score >= 70) return '#FF2A2A';
    if (score >= 31) return '#FFCC00';
    return '#10b981';
  };

  const getLabel = () => {
    if (mode === 'trust') {
      if (score >= 80) return 'TRUSTED';
      if (score >= 50) return 'CAUTION';
      return 'BLOCKED';
    }
    if (score >= 70) return 'HIGH RISK';
    if (score >= 31) return 'REVIEW';
    return 'CLEAR';
  };

  const color = getColor();

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ position: 'absolute' }}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={8}
        />
        {/* Animated progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>

      {/* Center text */}
      <div className="flex flex-col items-center justify-center text-center z-10">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-color-text-dark mb-1">{label}</span>
        <motion.span
          className="font-serif font-bold leading-none"
          style={{ color, fontSize: size * 0.22 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {score}
        </motion.span>
        <motion.span
          className="font-mono text-[8px] uppercase tracking-widest mt-1"
          style={{ color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {getLabel()}
        </motion.span>
      </div>
    </div>
  );
}
