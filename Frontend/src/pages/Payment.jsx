import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Wallet, History, CheckCircle2, Loader2, IndianRupee, Info } from 'lucide-react';
import { processPayment, getUserProfile } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const beneficiary = location.state?.beneficiary;

  const [sender, setSender] = useState(null);
  const [amount, setAmount] = useState('5000');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!beneficiary) {
      navigate('/beneficiary');
      return;
    }
    const loadProfile = async () => {
      const res = await getUserProfile(DEMO_USER_ID);
      if (res.success) setSender(res.profile);
    };
    loadProfile();
  }, [beneficiary, navigate]);

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) return alert("Please enter a valid amount");
    setLoading(true);
    try {
      const res = await processPayment(DEMO_USER_ID, {
        beneficiary,
        amount,
        note
      });
      if (res.success) {
        setSuccess(true);
      } else {
        alert("Payment failed. Terminal rejected transaction.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error. Transaction rolled back.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-500 mb-4"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        
        <div className="text-center">
            <h1 className="font-serif text-5xl text-white mb-2">Transfer Complete</h1>
            <p className="text-color-text-dark font-mono uppercase tracking-widest text-sm">₹{amount} successfully sent to {beneficiary?.name}</p>
        </div>

        <div className="flex gap-6 mt-4">
            <button 
                onClick={() => navigate('/transactions')}
                className="clay-panel px-8 py-4 text-color-text-light font-mono text-xs uppercase font-bold flex items-center gap-2"
            >
                <History size={16} /> View History
            </button>
            <button 
                onClick={() => navigate('/dashboard')}
                className="clay-btn px-8 py-4 text-color-amber font-mono text-xs uppercase font-bold"
            >
                Initialize Feed
            </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto mt-12 mb-32 relative z-10"
    >
      <header className="text-center mb-16">
        <h2 className="text-color-text-dark text-xs uppercase tracking-[0.3em] mb-4 font-bold">Secure Settlement Layer</h2>
        <h1 className="font-serif text-6xl font-semibold text-white mb-4">Confirm Transfer</h1>
      </header>

      <div className="grid grid-cols-12 gap-10">
        {/* Left Side: Detail Cards */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-8">
            {/* Sender / My Account */}
            <div className="clay-panel p-8 bg-black/30 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Wallet size={80} />
               </div>
               <p className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest mb-6">From: Primary Account (Admin)</p>
               <div className="flex justify-between items-end">
                  <div className="flex flex-col gap-1">
                    <p className="text-white font-mono font-bold text-lg">{sender?.full_name || 'Guardian Admin'}</p>
                    <p className="text-color-text-dark font-mono text-xs">{sender?.account_number || '4020 **** ****'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-color-text-dark uppercase font-bold mb-1">Available Balance</p>
                    <p className="text-color-amber font-mono font-bold text-2xl">₹{sender?.balance_inr?.toLocaleString() || '94,500'}</p>
                  </div>
               </div>
            </div>

            <div className="flex justify-center -my-4 relative z-20">
               <div className="w-12 h-12 rounded-xl bg-color-surface clay-panel flex items-center justify-center text-color-amber shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                  <ArrowRight className="rotate-90" />
               </div>
            </div>

            {/* Recipient / Beneficiary */}
            <div className="clay-panel p-8 border-emerald-500/20 bg-emerald-500/5 relative group">
               <div className="absolute top-4 right-4 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  <span className="text-emerald-500 font-mono text-[10px] uppercase font-bold tracking-tighter">Verified Node</span>
               </div>
               
               <p className="font-mono text-[10px] text-emerald-500/60 uppercase font-bold tracking-widest mb-6">To: Secure Beneficiary</p>
               <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 text-2xl font-serif font-bold">
                        {beneficiary?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-mono font-bold text-xl">{beneficiary?.name}</p>
                        <p className="text-color-text-dark font-mono text-sm">{beneficiary?.bank_name} • {beneficiary?.ifsc}</p>
                      </div>
                  </div>
                  <div className="bg-black/20 p-4 rounded-xl flex justify-between items-center mt-2">
                    <p className="text-xs font-mono text-color-text-dark uppercase tracking-widest">Account Number</p>
                    <p className="text-white font-mono font-bold tracking-[0.2em]">{beneficiary?.account_no}</p>
                  </div>
               </div>
            </div>
        </div>

        {/* Right Side: Amount & Action */}
        <div className="col-span-12 lg:col-span-5">
            <div className="clay-panel p-10 flex flex-col gap-8 h-full">
                <div className="flex flex-col gap-4">
                    <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest">Transaction Amount</label>
                    <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-color-amber" size={24} />
                        <input 
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full bg-black/40 border border-color-amber/20 p-6 pl-14 rounded-2xl text-4xl font-serif font-bold text-white outline-none focus:border-color-amber focus:shadow-[0_0_20px_rgba(255,204,0,0.1)] transition-all"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <label className="font-mono text-[10px] text-color-text-dark uppercase font-bold tracking-widest">Transaction Memo</label>
                    <input 
                        placeholder="Purpose of transfer"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="w-full bg-color-surface border border-color-text-dark/20 p-4 rounded-xl text-white font-mono text-xs focus:border-color-amber outline-none transition-all"
                    />
                </div>

                <div className="bg-color-amber/5 border border-color-amber/10 p-5 rounded-2xl flex items-start gap-4 mt-4">
                    <Info size={20} className="text-color-amber flex-shrink-0 mt-1" />
                    <p className="text-[10px] font-mono text-color-text-dark leading-relaxed uppercase tracking-widest">
                        This transfer is pre-authorized by AI Guardian. No further OTP required for whitelisted beneficiaries.
                    </p>
                </div>

                <button 
                    disabled={loading}
                    onClick={handlePayment}
                    className="clay-btn mt-auto w-full py-6 text-color-amber uppercase tracking-[0.3em] font-bold text-sm flex items-center justify-center gap-4 group disabled:opacity-50"
                >
                    {loading ? (
                        <Loader2 className="animate-spin" />
                    ) : (
                        <>
                            Authorize & Send
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                        </>
                    )}
                </button>
            </div>
        </div>
      </div>
    </motion.div>
  );
}
