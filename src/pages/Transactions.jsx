import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, ArrowDownLeft, ArrowUpRight, ShieldAlert, ShieldCheck, Clock, Map } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import RiskScoreDial from '../components/RiskScoreDial';
import MapOverlay from '../components/MapOverlay';

const STATUS_FILTERS = ['ALL', 'APPROVED', 'REVIEW', 'BLOCKED'];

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
    <div className="flex flex-col gap-8 mt-12">
      <header className="flex justify-between items-end border-b border-color-text-dark/20 pb-8">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2">Audit Trail</h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0 leading-none">
            Transactions
          </h1>
        </div>
        <div className="font-mono text-color-text-dark text-xs uppercase">
          {filtered.length} records
        </div>
      </header>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-color-text-dark" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchant..."
            className="w-full bg-color-surface border border-color-text-dark/30 pl-9 pr-4 py-2.5 text-xs font-mono text-white placeholder-color-text-dark focus:border-color-amber outline-none transition-all rounded-lg"
          />
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-2">
          <Filter size={12} className="text-color-text-dark" />
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest rounded border transition-all ${
                filter === f
                  ? 'border-color-amber text-color-amber bg-color-amber/10'
                  : 'border-color-text-dark/30 text-color-text-dark hover:border-color-text-dark'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-xl border-color-text-dark/10 overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-4 px-6 py-3 border-b border-color-text-dark/20 font-mono text-[9px] uppercase tracking-[0.2em] text-color-text-dark">
          <span>Merchant</span>
          <span>Category</span>
          <span>Amount</span>
          <span>Status</span>
          <span>Risk</span>
          <span>Actions</span>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20 text-color-text-dark font-mono text-xs">
            Loading records...
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex items-center justify-center py-20 text-color-text-dark font-mono text-xs">
            No transactions found. Click "Simulate Ingest" on the Dashboard to create one.
          </div>
        )}

        <div className="flex flex-col divide-y divide-color-text-dark/10">
          <AnimatePresence>
            {filtered.map((tx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-4 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors cursor-pointer group"
                onClick={() => setSelectedTx(selectedTx?.id === tx.id ? null : tx)}
              >
                {/* Merchant */}
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded flex items-center justify-center border ${
                    tx.type === 'CREDIT' ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-color-crimson/30 bg-color-crimson/10'
                  }`}>
                    {tx.type === 'CREDIT'
                      ? <ArrowDownLeft size={10} className="text-emerald-400" />
                      : <ArrowUpRight size={10} className="text-color-crimson" />}
                  </div>
                  <div>
                    <div className="font-mono text-xs text-white">{tx.merchant || '—'}</div>
                    <div className="font-mono text-[9px] text-color-text-dark">{tx.date}</div>
                  </div>
                </div>

                {/* Category */}
                <span className="font-mono text-[10px] text-color-text-dark uppercase">{tx.category || '—'}</span>

                {/* Amount */}
                <span className={`font-mono text-sm font-bold ${tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-white'}`}>
                  {tx.type === 'CREDIT' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                </span>

                {/* Status */}
                <span className={`border rounded px-2 py-0.5 font-mono text-[9px] uppercase ${statusBadge(tx.status)}`}>
                  {tx.status || 'PENDING'}
                </span>

                {/* Risk */}
                <span className={`font-mono text-sm font-bold ${riskColor(tx.risk_score)}`}>
                  {tx.risk_score ?? '—'}
                </span>

                {/* Actions */}
                <button
                  onClick={(e) => { e.stopPropagation(); setMapTx(tx); }}
                  className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-color-text-dark hover:text-color-amber"
                  title="View location anomaly"
                >
                  <Map size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Inline detail panel */}
      <AnimatePresence>
        {selectedTx && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel rounded-xl border-color-amber/20 overflow-hidden"
          >
            <div className="p-6 grid grid-cols-3 gap-8">
              <div>
                <p className="font-mono text-[9px] text-color-text-dark uppercase tracking-widest mb-3">Transaction Detail</p>
                <dl className="flex flex-col gap-2">
                  {[
                    ['ID', selectedTx.id?.substring(0, 14) + '...'],
                    ['Merchant', selectedTx.merchant],
                    ['Amount', `₹${Number(selectedTx.amount).toLocaleString('en-IN')}`],
                    ['City', selectedTx.location_city],
                    ['Device', selectedTx.device_id],
                    ['Time', selectedTx.time],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs font-mono gap-4">
                      <span className="text-color-text-dark uppercase">{k}</span>
                      <span className="text-white truncate">{v || '—'}</span>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex items-center justify-center">
                <RiskScoreDial score={selectedTx.risk_score || 0} size={160} label="Risk Score" mode="risk" />
              </div>

              <div className="flex flex-col gap-3">
                <p className="font-mono text-[9px] text-color-text-dark uppercase tracking-widest mb-1">Fraud Layers</p>
                {selectedTx.layers ? (
                  <>
                    <Layer label="Location Anomaly" val={selectedTx.layers.location_anomaly} max={40} />
                    <Layer label="Behavioral" val={selectedTx.layers.behavioral_pattern} max={30} />
                    <Layer label="Network Signals" val={selectedTx.layers.network_signals} max={30} />
                  </>
                ) : (
                  <p className="text-color-text-dark font-mono text-xs">No layer data. Simulate a transaction to generate AI scores.</p>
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
    </div>
  );
}

function Layer({ label, val = 0, max }) {
  const pct = Math.min((val / max) * 100, 100);
  const color = pct > 70 ? '#FF2A2A' : pct > 40 ? '#FFCC00' : '#10b981';
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between font-mono text-[9px] text-color-text-dark uppercase">
        <span>{label}</span>
        <span style={{ color }}>{val}/{max}</span>
      </div>
      <div className="h-1 bg-color-surface-hover rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
