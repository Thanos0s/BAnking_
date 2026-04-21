import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ChequeScan from './pages/ChequeScan';
import Beneficiary from './pages/Beneficiary';
import Insights from './pages/Insights';
import Transactions from './pages/Transactions';
import Payment from './pages/Payment';
import InternationalTransfer from './pages/InternationalTransfer';

function NavLinks() {
  const location = useLocation();
  const getStyle = (path) => location.pathname === path ? 'text-color-amber' : 'text-color-text-light hover:text-color-amber';

  // Hide internal navigation on the marketing landing page
  if (location.pathname === '/' || location.pathname === '/payment') return null;

  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 clay-panel rounded-full px-8 py-4 flex flex-row items-center gap-8 z-50 overflow-x-auto max-w-[90vw]">
      <Link to="/" className="text-color-text-dark hover:text-color-amber transition-colors flex items-center gap-2">
        <ShieldAlert size={20} className="text-color-amber" />
        <span className="font-bold tracking-widest text-sm uppercase">Guardian</span>
      </Link>
      <div className="w-px h-6 bg-color-text-dark/30 flex-shrink-0"></div>
      <Link to="/dashboard" className={`${getStyle('/dashboard')} transition-colors uppercase text-[10px] tracking-widest`}>Feed</Link>
      <Link to="/transactions" className={`${getStyle('/transactions')} transition-colors uppercase text-[10px] tracking-widest`}>History</Link>
      <Link to="/cheque" className={`${getStyle('/cheque')} transition-colors uppercase text-[10px] tracking-widest`}>Cheque</Link>
      <Link to="/transfer" className={`${getStyle('/transfer')} transition-colors uppercase text-[10px] tracking-widest`}>Global</Link>
      <Link to="/beneficiary" className={`${getStyle('/beneficiary')} transition-colors uppercase text-[10px] tracking-widest`}>Trust</Link>
      <Link to="/insights" className={`${getStyle('/insights')} transition-colors uppercase text-[10px] tracking-widest`}>Insights</Link>
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen flex text-color-text-light font-mono relative z-10 p-6">
        <NavLinks />

        {/* Main Content Area */}
        <main className="flex-1 max-w-[1400px] mx-auto w-full pb-32">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/cheque" element={<ChequeScan />} />
            <Route path="/transfer" element={<InternationalTransfer />} />
            <Route path="/beneficiary" element={<Beneficiary />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/payment" element={<Payment />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function DashboardPlaceHolder() {
  return (
    <div className="flex flex-col gap-12 mt-12">
      <header className="flex justify-between items-end border-b border-color-text-dark/20 pb-8">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2">Global Liquidity</h2>
          <h1 className="font-serif text-7xl font-semibold tracking-tight text-white m-0 leading-none">
            ₹24,091<span className="text-color-text-dark">.50</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-6 py-3 rounded-lg flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-color-amber animate-pulse"></div>
            <span className="text-sm tracking-widest uppercase">System Nominal</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-8 flex flex-col gap-6">
          <h3 className="text-color-text-dark text-xs uppercase tracking-widest border-b border-color-text-dark/20 pb-2">Real-time Telemetry</h3>
          <div className="glass-panel p-8 rounded-xl min-h-[400px] flex items-center justify-center">
            <span className="text-color-text-dark">Transaction Feed Ready</span>
          </div>
        </div>
        <div className="col-span-4 flex flex-col gap-6">
          <h3 className="text-color-text-dark text-xs uppercase tracking-widest border-b border-color-text-dark/20 pb-2">Active Alerts</h3>
          <div className="glass-panel glow-crimson p-6 rounded-xl border-color-crimson/30">
            <h4 className="text-color-crimson font-bold uppercase tracking-widest text-sm mb-2">Breach Attempt</h4>
            <p className="text-sm text-color-text-light/80">Anomaly detected in recent geolocation data points.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Placeholder({ title }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="font-serif text-5xl text-white mb-4">{title}</h1>
      <p className="text-color-text-dark">Module loading...</p>
    </div>
  )
}

export default App;
