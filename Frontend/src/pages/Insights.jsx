import { RadialLinearScale, Chart as ChartJS, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';
import { User, TrendingDown, Target } from 'lucide-react';
import { motion } from 'framer-motion';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 }
  }
};

export default function Insights() {
  const radarData = {
    labels: ['High-Risk Geo', 'Night Transfers', 'Crypto Venues', 'New Devices', 'Velocity Alerts', 'Override Ratio'],
    datasets: [
      {
        label: 'Current Anomaly Vector',
        data: [65, 90, 81, 56, 55, 40],
        backgroundColor: 'rgba(255, 204, 0, 0.1)',
        borderColor: '#FFCC00',
        borderWidth: 1,
        pointBackgroundColor: '#FFCC00',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#FFCC00',
      },
      {
        label: 'Global Baseline',
        data: [28, 48, 40, 19, 36, 12],
        backgroundColor: 'rgba(102, 102, 102, 0.1)',
        borderColor: '#666',
        borderWidth: 1,
        borderDash: [5, 5],
        pointBackgroundColor: '#666',
        pointBorderColor: '#fff',
      },
    ],
  };

  const radarOptions = {
    color: '#666',
    scales: {
      r: {
        angleLines: { color: 'rgba(102,102,102,0.2)' },
        grid: { color: 'rgba(102,102,102,0.2)' },
        pointLabels: { color: '#e0e0e0', font: { family: 'Space Mono', size: 10 } },
        ticks: { display: false }
      }
    },
    plugins: { legend: { position: 'bottom', labels: { color: '#e0e0e0', font: { family: 'Space Mono', size: 10 } } } }
  };

  const barData = {
    labels: ['SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB'],
    datasets: [
      {
        label: 'Blocked Entities',
        data: [12, 19, 15, 25, 22, 30],
        backgroundColor: 'rgba(255, 42, 42, 0.2)',
        borderColor: '#FF2A2A',
        borderWidth: 1,
      },
      {
        label: 'Flagged Warnings',
        data: [42, 59, 45, 65, 52, 70],
        backgroundColor: 'rgba(255, 204, 0, 0.2)',
        borderColor: '#FFCC00',
        borderWidth: 1,
      }
    ],
  };

  const barOptions = {
    responsive: true,
    scales: {
        x: { grid: { display: false, color: 'rgba(102,102,102,0.1)' }, ticks: { color: '#666', font: { family: 'Space Mono', size: 10 } } },
        y: { grid: { color: 'rgba(102,102,102,0.1)' }, ticks: { color: '#666', font: { family: 'Space Mono', size: 10 } } }
    },
    plugins: { legend: { position: 'top', labels: { color: '#e0e0e0', font: { family: 'Space Mono', size: 10 } } } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex flex-col gap-12 mt-12 relative z-10"
    >
      <motion.header variants={itemVariants} className="flex justify-between items-end border-b border-color-text-dark/10 pb-8">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            Behavioral Metrics
          </h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0 drop-shadow-lg">
            System Insights
          </h1>
        </div>
      </motion.header>
      
      <div className="grid grid-cols-12 gap-8">
        <motion.div variants={itemVariants} className="col-span-8 flex flex-col gap-6">
           <motion.div whileHover={{ y: -2 }} className="clay-panel p-8 border-color-text-dark/10 transition-transform">
              <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest border-b border-color-text-dark/10 pb-2 mb-6">Threat Trajectory Matrix</h3>
              <div className="h-[400px] flex items-center justify-center">
                 <Radar data={radarData} options={radarOptions} />
              </div>
           </motion.div>
           
           <motion.div whileHover={{ y: -2 }} className="clay-panel p-8 border-color-text-dark/10 transition-transform">
              <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest border-b border-color-text-dark/10 pb-2 mb-6">Historical Action Log</h3>
              <div className="h-[250px] w-full">
                 <Bar data={barData} options={barOptions} />
              </div>
           </motion.div>
        </motion.div>

        <motion.div variants={itemVariants} className="col-span-4 flex flex-col gap-6">
           {/* Persona Badge */}
           <motion.div whileHover={{ scale: 1.02 }} className="clay-panel clay-panel-amber p-6 relative overflow-hidden group cursor-default shadow-lg">
               <div className="absolute top-0 right-0 w-32 h-32 bg-color-amber blur-3xl opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity" />
               <div className="flex items-center gap-4 mb-4 pb-4 border-b border-color-amber/20">
                   <div className="p-3 bg-color-surface border border-color-text-dark/10 rounded-xl shadow-inner">
                      <User className="text-color-amber" />
                   </div>
                   <div>
                       <span className="text-[10px] text-color-text-dark font-mono uppercase tracking-widest block">AI Target Persona</span>
                       <span className="font-mono text-sm text-color-amber uppercase tracking-widest font-bold block drop-shadow-sm">Aggressive Liquidator</span>
                   </div>
               </div>
               <p className="font-mono text-xs text-color-text-light/80 leading-relaxed">
                   Analysis indicates user primarily operates in high-risk zones between 00:00 - 05:00 UTC. Anomaly threshold reduced automatically by 15% to compensate.
               </p>
           </motion.div>

           <motion.div whileHover={{ scale: 1.02 }} className="clay-panel text-center p-6 border-color-text-dark/10">
               <TrendingDown size={32} className="mx-auto text-emerald-500 mb-2 drop-shadow-md" />
               <h4 className="font-mono uppercase tracking-[0.2em] text-[10px] text-color-text-dark mb-1 font-bold">Total Prevented Loss</h4>
               <span className="font-serif text-4xl text-white drop-shadow-md">
                 ₹142,500
               </span>
           </motion.div>

           <motion.div whileHover={{ scale: 1.02 }} className="clay-panel clay-panel-crimson text-center p-6">
               <Target size={32} className="mx-auto text-color-crimson mb-2 drop-shadow-md" />
               <h4 className="font-mono uppercase tracking-[0.2em] text-[10px] text-color-crimson/80 mb-1 font-bold">Target Locks</h4>
               <span className="font-sans font-black text-4xl text-color-crimson drop-shadow-lg tracking-tight">
                 14 Nodes
               </span>
           </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}
