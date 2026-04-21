import { motion } from 'framer-motion';
import { ShieldAlert, Activity, Cpu, Network, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 100, damping: 12 }
  }
};

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-24 mt-12 overflow-hidden px-4 md:px-12 pb-24">
      {/* Navigation (Marketing Header) */}
      <motion.nav 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className="flex justify-between items-center z-50"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-color-amber/20 flex items-center justify-center text-color-amber clay-panel-amber">
            <ShieldAlert size={24} />
          </div>
          <span className="font-bold tracking-widest text-lg uppercase text-white">Guardian AI</span>
        </div>
        <button 
          onClick={() => navigate('/dashboard')}
          className="clay-btn px-6 py-2 text-color-amber text-xs uppercase tracking-widest flex items-center gap-2 font-bold"
        >
          Access Terminal
        </button>
      </motion.nav>

      {/* Hero Section */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex justify-center items-center flex-col text-center mt-12 relative z-10"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-color-amber/5 rounded-full blur-3xl pointer-events-none" />
        
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 clay-panel px-6 py-2 mb-8 text-xs font-mono tracking-widest text-color-amber">
          <span className="w-2 h-2 rounded-full bg-color-amber animate-pulse shadow-[0_0_8px_var(--color-amber)]" />
          SYSTEM ONLINE • v2.0.4
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="font-serif text-6xl md:text-8xl font-bold tracking-tight text-white mb-6 leading-[1.1] drop-shadow-2xl">
          Smart Security for<br />
          <span className="text-color-text-dark">Your Money.</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="font-mono text-lg text-color-text-light/70 max-w-2xl mb-12">
          Our AI checks your transactions in real-time to block fraud before it happens. Keeping your money totally safe.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-6">
          <button 
            onClick={() => navigate('/dashboard')}
            className="clay-btn px-10 py-5 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-color-amber/10 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out" />
            <span className="relative z-10 text-color-amber font-mono text-sm uppercase tracking-widest font-bold flex items-center gap-3">
              Go to Dashboard
              <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </span>
          </button>
          <button className="clay-panel px-10 py-5 text-color-text-light font-mono text-sm uppercase tracking-widest font-bold hover:bg-color-surface-hover transition-colors">
            Read Guide
          </button>
        </motion.div>
      </motion.section>

      {/* Feature Grid */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 relative z-10"
      >
        <motion.div variants={itemVariants} className="clay-panel p-8 group">
          <div className="w-14 h-14 rounded-2xl bg-color-surface flex items-center justify-center text-color-amber mb-6 clay-panel-amber group-hover:scale-110 transition-transform">
            <Activity size={24} />
          </div>
          <h3 className="text-white font-mono uppercase tracking-widest text-lg mb-3">Live Monitoring</h3>
          <p className="text-color-text-dark font-mono text-sm leading-relaxed">
            Watch your transactions happen instantly. See a live feed of your money moving safely without any delay.
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="clay-panel clay-panel-crimson p-8 group relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-color-crimson rounded-full blur-[40px] opacity-10 group-hover:opacity-20 transition-opacity" />
          <div className="w-14 h-14 rounded-2xl bg-color-surface flex items-center justify-center text-color-crimson mb-6 shadow-[0_0_15px_rgba(255,42,42,0.3)] group-hover:scale-110 transition-transform">
            <Cpu size={24} />
          </div>
          <h3 className="text-white font-mono uppercase tracking-widest text-lg mb-3 block">Smart Protection</h3>
          <p className="text-color-crimson/80 font-mono text-sm leading-relaxed">
            Our system learns how you usually spend. If a hacker tries something weird, we block them immediately.
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="clay-panel p-8 group">
          <div className="w-14 h-14 rounded-2xl bg-color-surface flex items-center justify-center text-emerald-500 mb-6 group-hover:scale-110 transition-transform">
            <Network size={24} />
          </div>
          <h3 className="text-white font-mono uppercase tracking-widest text-lg mb-3">Clear Explanations</h3>
          <p className="text-color-text-dark font-mono text-sm leading-relaxed">
            We don't just block things and hide why. Our AI explains exactly what happened in plain English so you are never left guessing.
          </p>
        </motion.div>
      </motion.section>
    </div>
  );
}
