import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, ArrowDownLeft, ArrowUpRight, ShieldAlert, ShieldCheck, Clock, Map } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import RiskScoreDial from '../components/RiskScoreDial';
import MapOverlay from '../components/MapOverlay';

const STATUS_FILTERS = ['ALL', 'APPROVED', 'REVIEW', 'BLOCKED'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 }
  }
};

export default function Transactions() {
  const { transactions, loading } = useTransactions(50);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [mapTx, setMapTx] = useState(null);
  const [selectedTx, setSelectedTx] = useState(null);

  const filtered = transactions.filter((tx) => {
    const matchFilter = filter === 'ALL' || tx.status === filter;
    const matchSearch = !search || tx.merchant?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const riskColor = (score) => {
    if (!score && score !== 0) return 'text-color-text-dark';
    if (score >= 70) return 'text-color-crimson';
    if (score >= 31) return 'text-color-amber';
    return 'text-emerald-400';
  };

  const statusBadge = (status) => {
    const map = {
      APPROVED: 'border-emerald-500/40 text-emerald-400',
      REVIEW:   'border-color-amber/40 text-color-amber',
      BLOCKED:  'border-color-crimson/40 text-color-crimson',
      PENDING:  'border-color-text-dark/40 text-color-text-dark',
    };
    return map[status] || map.PENDING;
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-8 mt-12 mb-32 z-10 relative"
    >
      <motion.header variants={itemVariants} className="flex justify-between items-end border-b border-color-text-dark/10 pb-8">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 drop-shadow-sm">Audit Trail</h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0 leading-none drop-shadow-lg">
            Transactions
          </h1>
        </div>
        <div className="clay-panel px-4 py-2 font-mono text-color-amber text-xs uppercase font-bold">
          {filtered.length} records
        </div>
      </motion.header>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex items-center gap-4 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-color-text-dark" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchant..."
            className="w-full clay-panel border-none pl-11 pr-4 py-3 text-xs font-mono text-white placeholder-color-text-dark outline-none transition-all rounded-xl focus:shadow-[0_0_15px_rgba(255,204,0,0.2)]"
          />
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-2 clay-panel px-4 py-2 rounded-xl">
          <Filter size={12} className="text-color-text-dark mr-2" />
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest rounded-lg transition-all ${
                filter === f
                  ? 'clay-btn text-color-amber border-color-amber scale-105'
                  : 'text-color-text-dark hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={itemVariants} className="clay-panel border-color-text-dark/10 overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-4 px-6 py-4 border-b border-color-text-dark/10 font-mono text-[9px] uppercase tracking-[0.2em] text-color-text-dark font-bold bg-color-surface-hover/30">
          <span>Merchant</span>
          <span>Category</span>
          <span>Amount</span>
          <span>Status</span>
          <span>Risk</span>
          <span>Actions</span>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-32 text-color-text-dark font-mono text-xs animate-pulse">
            Loading records...
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex items-center justify-center py-32 text-color-text-dark font-mono text-xs">
            No transactions found. Click "Simulate Ingest" on the Dashboard to create one.
          </div>
        )}

        <div className="flex flex-col divide-y divide-color-text-dark/5">
          <AnimatePresence>
            {filtered.map((tx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-4 px-6 py-5 items-center hover:bg-white/[0.03] transition-colors cursor-pointer group"
                onClick={() => setSelectedTx(selectedTx?.id === tx.id ? null : tx)}
              >
                {/* Merchant */}
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shadow-inner ${
                    tx.type === 'CREDIT' ? 'border-emerald-500/20 bg-emerald-500/10' : 'border-color-crimson/20 bg-color-crimson/10'
                  }`}>
                    {tx.type === 'CREDIT'
                      ? <ArrowDownLeft size={14} className="text-emerald-400 drop-shadow-md" />
                      : <ArrowUpRight size={14} className="text-color-crimson drop-shadow-md" />}
                  </div>
                  <div>
                    <div className="font-mono text-xs text-white font-bold tracking-wide">{tx.merchant || '—'}</div>
                    <div className="font-mono text-[9px] text-color-text-dark uppercase mt-0.5">{tx.date}</div>
                  </div>
                </div>

                {/* Category */}
                <span className="font-mono text-[10px] text-color-text-dark uppercase font-bold">{tx.category || '—'}</span>

                {/* Amount */}
                <span className={`font-mono text-sm font-black tracking-tight drop-shadow-sm ${tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-white'}`}>
                  {tx.type === 'CREDIT' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                </span>

                {/* Status */}
                <span className={`border rounded-lg px-3 py-1 font-mono text-[9px] uppercase font-bold shadow-inner ${statusBadge(tx.status)}`}>
                  {tx.status || 'PENDING'}
                </span>

                {/* Risk */}
                <span className={`font-mono text-base font-black drop-shadow-sm ${riskColor(tx.risk_score)}`}>
                  {tx.risk_score ?? '—'}
                </span>

                {/* Actions */}
                <button
                  onClick={(e) => { e.stopPropagation(); setMapTx(tx); }}
                  className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-color-text-dark hover:text-color-amber hover:bg-color-amber/10 rounded-lg"
                  title="View location anomaly"
                >
                  <Map size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Inline detail panel */}
      <AnimatePresence>
        {selectedTx && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className={`clay-panel overflow-hidden ${selectedTx.risk_score < 50 ? 'clay-panel-crimson' : 'clay-panel-amber'}`}
          >
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="font-mono text-[9px] text-color-text-dark uppercase tracking-widest mb-4 font-bold">Transaction Detail</p>
                <dl className="flex flex-col gap-3">
                  {[
                    ['ID', selectedTx.id?.substring(0, 14) + '...'],
                    ['Merchant', selectedTx.merchant],
                    ['Amount', `₹${Number(selectedTx.amount).toLocaleString('en-IN')}`],
                    ['City', selectedTx.location_city],
                    ['Device', selectedTx.device_id],
                    ['Time', selectedTx.time],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs font-mono gap-4 items-center">
                      <span className="text-color-text-dark uppercase tracking-wider text-[10px]">{k}</span>
                      <span className="text-white truncate font-bold">{v || '—'}</span>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex items-center justify-center bg-color-surface/50 rounded-2xl shadow-inner border border-color-text-dark/5 p-4">
                <RiskScoreDial score={selectedTx.risk_score || 0} size={160} label="Risk Score" mode="risk" />
              </div>

              <div className="flex flex-col gap-4 justify-center">
                <p className="font-mono text-[9px] text-color-text-dark uppercase tracking-widest font-bold">Fraud Layers</p>
                {selectedTx.layers ? (
                  <div className="flex flex-col gap-3">
                    <Layer label="Location Anomaly" val={selectedTx.layers.location_anomaly} max={40} />
                    <Layer label="Behavioral" val={selectedTx.layers.behavioral_pattern} max={30} />
                    <Layer label="Network Signals" val={selectedTx.layers.network_signals} max={30} />
                  </div>
                ) : (
                  <p className="text-color-text-dark font-mono text-xs leading-relaxed bg-color-surface p-4 rounded-xl shadow-inner border border-color-text-dark/10">No layer data recorded. Simulate a transaction to generate real-time AI context.</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map overlay */}
      <MapOverlay
        isOpen={!!mapTx}
        onClose={() => setMapTx(null)}
        homeCity="Mumbai"
        txCity={mapTx?.location_city || 'Unknown'}
        riskScore={mapTx?.risk_score || 50}
      />
    </motion.div>
  );
}

function Layer({ label, val = 0, max }) {
  const pct = Math.min((val / max) * 100, 100);
  const color = pct > 70 ? '#FF2A2A' : pct > 40 ? '#FFCC00' : '#10b981';
  return (
    <div className="flex flex-col gap-1.5 p-2 rounded-lg hover:bg-color-surface-hover transition-colors">
      <div className="flex justify-between font-mono text-[9px] text-color-text-dark uppercase font-bold tracking-widest">
        <span>{label}</span>
        <span style={{ color }} className="drop-shadow-sm">{val}/{max}</span>
      </div>
      <div className="h-1.5 bg-color-surface shadow-inner rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.1, type: "spring", bounce: 0.2 }}
          className="h-full rounded-full drop-shadow-[0_0_2px_currentColor]"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
