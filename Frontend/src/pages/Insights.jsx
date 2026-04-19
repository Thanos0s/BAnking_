import { RadialLinearScale, Chart as ChartJS, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';
import { User, TrendingDown, Target } from 'lucide-react';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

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
    <div className="flex flex-col gap-12 mt-12 relative z-10">
      <header className="flex justify-between items-end border-b border-color-text-dark/20 pb-8">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            Behavioral Metrics
          </h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0">
            System Insights
          </h1>
        </div>
      </header>
      
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-8 flex flex-col gap-6">
           <div className="glass-panel p-8 rounded-xl border-color-text-dark/10">
              <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest border-b border-color-text-dark/20 pb-2 mb-6">Threat Trajectory Matrix</h3>
              <div className="h-[400px] flex items-center justify-center">
                 <Radar data={radarData} options={radarOptions} />
              </div>
           </div>
           
           <div className="glass-panel p-8 rounded-xl border-color-text-dark/10">
              <h3 className="text-color-text-dark text-xs font-mono uppercase tracking-widest border-b border-color-text-dark/20 pb-2 mb-6">Historical Action Log</h3>
              <div className="h-[250px] w-full">
                 <Bar data={barData} options={barOptions} />
              </div>
           </div>
        </div>

        <div className="col-span-4 flex flex-col gap-6">
           {/* Persona Badge */}
           <div className="glass-panel p-6 rounded-xl border-color-amber/30 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-color-amber blur-3xl opacity-10 pointer-events-none" />
               <div className="flex items-center gap-4 mb-4 pb-4 border-b border-color-amber/20">
                   <div className="p-3 bg-color-surface border border-color-amber/40 rounded shadow-[0_0_15px_rgba(255,204,0,0.1)]">
                      <User className="text-color-amber" />
                   </div>
                   <div>
                       <span className="text-[10px] text-color-text-dark font-mono uppercase tracking-widest block">AI Target Persona</span>
                       <span className="font-mono text-sm text-color-amber uppercase tracking-widest font-bold block">Aggressive Liquidator</span>
                   </div>
               </div>
               <p className="font-mono text-xs text-color-text-light/80 leading-relaxed">
                   Analysis indicates user primarily operates in high-risk zones between 00:00 - 05:00 UTC. Anomaly threshold reduced automatically by 15% to compensate.
               </p>
           </div>

           <div className="glass-panel text-center p-6 rounded-xl border-color-text-dark/20">
               <TrendingDown size={32} className="mx-auto text-emerald-500 mb-2" />
               <h4 className="font-mono uppercase tracking-[0.2em] text-xs text-color-text-dark mb-1">Total Prevented Loss</h4>
               <span className="font-serif text-3xl text-white">
                 ₹142,500
               </span>
           </div>

           <div className="glass-panel text-center p-6 rounded-xl border-color-crimson/30 glow-crimson">
               <Target size={32} className="mx-auto text-color-crimson mb-2" />
               <h4 className="font-mono uppercase tracking-[0.2em] text-xs text-color-text-dark mb-1">Target Locks</h4>
               <span className="font-sans font-bold text-3xl text-color-crimson">
                 14 Nodes
               </span>
           </div>
        </div>
      </div>
    </div>
  )
}
