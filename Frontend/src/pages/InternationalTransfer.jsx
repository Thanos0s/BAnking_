import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Globe, RefreshCcw, ShieldCheck, ArrowRightLeft, CheckCircle2, Loader2, Info, AlertTriangle, Fingerprint } from 'lucide-react';
import { chatTransfer, confirmTransfer, getUserProfile } from '../services/api';

const DEMO_USER_ID = "guardian_demo_user";

export default function InternationalTransfer() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Welcome to the International Intelligence Bridge. I'm your global routing assistant. Where are we sending funds today?", type: 'standard' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [transferState, setTransferState] = useState(null); // amount, currency, recipient, destination
  const [fxData, setFxData] = useState(null);
  const [compliance, setCompliance] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, checking, pending_otp, processing, completed
  const [otpValue, setOtpValue] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    getUserProfile(DEMO_USER_ID).then(res => setUserProfile(res.profile));
  }, []);

  useEffect(() => {
     chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await chatTransfer(DEMO_USER_ID, userText, messages);
      
      if (res.success) {
        if (res.intent.amount && res.intent.currency) {
          setTransferState(res.intent);
          setFxData(res.fxData);
          setCompliance(res.compliance);
          
          if (res.intent.is_confirmation) {
             setMessages(prev => [...prev, { role: 'assistant', text: "Security clearance required. Please enter the OTP sent to your multi-factor device to finalize the cross-border bridge.", type: 'otp' }]);
             setStatus('pending_otp');
          } else {
             setMessages(prev => [...prev, { role: 'assistant', text: `Analyzing routing to ${res.intent.destination || 'recipient'}...`, type: 'transfer_summary' }]);
          }
        } else {
          setMessages(prev => [...prev, { role: 'assistant', text: "I need a bit more detail. Please specify the amount, currency, and destination country." }]);
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Signal loss detected on AI node. Please try re-keying your request." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const executeTransfer = async () => {
    if (otpValue !== '123456') {
        alert("Invalid Security Token");
        return;
    }

    setStatus('processing');
    setMessages(prev => [...prev, { role: 'assistant', text: "Initiating Neural Compliance & Blockchain Ledger Entry...", type: 'status_tracker' }]);

    try {
        const res = await confirmTransfer(DEMO_USER_ID, { ...transferState, ...fxData });
        if (res.success) {
             setTimeout(() => {
                 setStatus('completed');
                 setMessages(prev => [...prev, { 
                    role: 'assistant', 
                    text: `Transfer Finalized. Transaction Hash: ${res.transaction.blockchain_hash.substring(0, 12)}...`, 
                    type: 'success_card',
                    tx: res.transaction
                 }]);
             }, 3000);
        }
    } catch (e) {
        setMessages(prev => [...prev, { role: 'assistant', text: "Execution failed due to node timeout. Funds remain secure." }]);
        setStatus('idle');
    }
  };

  return (
    <div className="flex flex-col h-[85vh] relative mt-12 z-10 w-full max-w-6xl mx-auto overflow-hidden">
      <motion.header 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end border-b border-color-text-dark/10 pb-8 flex-shrink-0"
      >
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2 drop-shadow-sm">
            Gateway VII
          </h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0 drop-shadow-md">
            Global Transfer Hub
          </h1>
        </div>
        <div className="flex gap-4">
          <div className="clay-panel px-6 py-3 flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-color-amber animate-pulse shadow-[0_0_10px_rgba(255,204,0,0.8)]"></div>
             <span className="text-xs font-mono font-bold tracking-widest text-color-amber uppercase">AI Engine Active</span>
          </div>
        </div>
      </motion.header>

      <div className="flex-1 flex gap-8 mt-12 overflow-hidden">
        {/* Chat Interface */}
        <div className="flex-1 flex flex-col clay-panel bg-black/20 overflow-hidden relative">
           <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-6 custom-scrollbar">
              {messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} fxData={fxData} compliance={compliance} status={status} />
              ))}
              {isTyping && (
                <div className="flex gap-3 text-color-text-dark animate-pulse">
                   <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                     <RefreshCcw size={14} className="animate-spin" />
                   </div>
                   <div className="font-mono text-xs mt-2 uppercase tracking-widest">Neural Parsing...</div>
                </div>
              )}
              <div ref={chatEndRef} />
           </div>

           {status === 'pending_otp' ? (
              <div className="p-8 border-t border-color-text-dark/10 bg-color-amber/5">
                 <div className="flex items-center gap-4">
                    <input 
                      autoFocus
                      type="text" 
                      placeholder="ENTER 6-DIGIT OTP (123456)" 
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value)}
                      className="flex-1 bg-black/40 border border-color-amber/30 p-4 rounded-xl font-mono text-color-amber tracking-[1em] text-center text-xl placeholder:text-[10px] placeholder:tracking-widest"
                    />
                    <button onClick={executeTransfer} className="clay-btn bg-color-amber text-black px-8 py-4 font-bold uppercase tracking-widest text-xs">Verify & Send</button>
                 </div>
              </div>
           ) : (
              <form onSubmit={handleSendMessage} className="p-8 border-t border-color-text-dark/10 flex gap-4">
                 <input 
                   type="text" 
                   value={inputValue}
                   onChange={(e) => setInputValue(e.target.value)}
                   placeholder="Type transfer intent (e.g. Send $200 GBP to Mark in UK)..."
                   className="flex-1 bg-black/40 border border-white/5 p-4 rounded-xl font-mono text-sm text-white placeholder:text-color-text-dark outline-none focus:border-color-amber/30 transition-all"
                 />
                 <button type="submit" className="clay-panel p-4 text-color-amber hover:bg-color-amber hover:text-black transition-all">
                    <Send size={20} />
                 </button>
              </form>
           )}
        </div>

        {/* Live Status Sidebar */}
        <div className="w-80 flex flex-col gap-6">
           <div className="clay-panel p-6 bg-black/40 border-color-text-dark/10">
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-color-text-dark mb-6 font-bold border-b border-white/5 pb-2">Status Tracker</h3>
              <StatusTracker status={status} />
           </div>

           {fxData && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="clay-panel p-6 bg-color-amber/5 border-color-amber/20"
              >
                  <div className="flex items-center gap-3 text-color-amber mb-4">
                    <ArrowRightLeft size={16} />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Real-time FX Rates</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-serif text-white">1 {fxData.currency_code} = {fxData.exchange_rate} INR</span>
                    <RefreshCcw size={12} className="text-color-text-dark animate-spin-slow mb-2" />
                  </div>
                  <p className="text-[8px] uppercase tracking-widest text-color-text-dark mt-2">Refreshes every 60s • ExchangeRate-API Link Active</p>
              </motion.div>
           )}

           <div className="mt-auto clay-panel p-6 bg-black/80 border-color-crimson/20">
              <div className="flex items-center gap-3 text-color-crimson mb-2">
                 <ShieldCheck size={16} />
                 <span className="text-[10px] uppercase font-bold tracking-widest">Quantum Encryption</span>
              </div>
              <p className="text-[9px] text-color-text-dark font-mono uppercase leading-relaxed">
                All cross-border channels are secured via SHA-256 and recorded to the Ethereum Sepolia blockchain for immutable audit.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg, fxData, compliance, status }) {
  const isUser = msg.role === 'user';
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[85%] flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`p-4 rounded-2xl font-mono text-sm leading-relaxed ${isUser ? 'bg-color-amber text-black font-bold' : 'clay-panel bg-white/5 text-color-text-light'}`}>
          {msg.text}
        </div>

        {!isUser && msg.type === 'transfer_summary' && fxData && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full mt-2 grid gap-3">
             <div className="clay-panel p-4 bg-black/30 border-white/5">
                <div className="flex justify-between text-[10px] uppercase tracking-widest mb-4 font-bold border-b border-white/5 pb-2">
                   <span>Fee Transparency</span>
                   <span className="text-color-amber">vs SWIFT Benchmark</span>
                </div>
                <div className="space-y-2">
                   <FeeRow label="Processing Fee" value={`₹ ${fxData.transfer_fee}`} />
                   <FeeRow label="SWIFT Comparison" value={`₹ ${fxData.swift_benchmark}`} color="text-color-crimson" />
                   <div className="h-px bg-white/5 my-2" />
                   <FeeRow label="Recipient Gets" value={`₹ ${fxData.recipient_gets}`} highlight />
                   <div className="mt-3 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-center">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-emerald-500 font-bold">You save ₹ {fxData.savings} on this route</span>
                   </div>
                </div>
             </div>

             {compliance && (
                <div className={`clay-panel p-4 ${compliance.safe ? 'bg-blue-500/5 border-blue-500/20' : 'bg-color-crimson/5 border-color-crimson/20'}`}>
                   <div className="flex items-center gap-3 mb-2">
                      {compliance.safe ? <Info size={14} className="text-blue-500" /> : <AlertTriangle size={14} className="text-color-crimson" />}
                      <span className="text-[9px] uppercase font-bold tracking-widest">Compliance Node Output</span>
                   </div>
                   <p className="text-[10px] text-color-text-light/70 italic leading-relaxed">{compliance.assessment}</p>
                </div>
             )}

             <button className="clay-btn p-3 text-[10px] uppercase font-black tracking-[0.3em] text-color-amber">Type "Confirm" to proceed</button>
          </motion.div>
        )}

        {!isUser && msg.type === 'status_tracker' && (
           <div className="w-full mt-4 flex flex-col gap-2">
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                 <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 3 }} className="h-full bg-color-amber" />
              </div>
              <div className="flex justify-between text-[8px] uppercase tracking-widest font-mono text-color-text-dark">
                 <span className="animate-pulse">Hashing...</span>
                 <span>Sealing Block</span>
              </div>
           </div>
        )}

        {!isUser && msg.type === 'success_card' && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="clay-panel p-5 bg-emerald-500/5 border-emerald-500/20 w-full">
             <div className="flex items-center gap-3 text-emerald-500 mb-2">
                <CheckCircle2 size={18} />
                <span className="text-xs uppercase font-bold tracking-widest">Transfer Executed</span>
             </div>
             <p className="text-[10px] text-color-text-light/60 mb-4 font-mono">Funds have been routed through the global liquidity bridge and recorded to the Ethereum ledger.</p>
             <a href={msg.tx.etherscan_url} target="_blank" rel="noreferrer" className="block text-center p-3 border border-emerald-500/30 rounded-xl text-[9px] uppercase tracking-[0.3em] text-emerald-500 hover:bg-emerald-500/10 transition-all font-bold">
                View Immutable Receipt
             </a>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatusTracker({ status }) {
  const steps = [
    { id: 'initiated', label: 'Initiated' },
    { id: 'compliance', label: 'Compliance' },
    { id: 'processing', label: 'Blockchain Log' },
    { id: 'completed', label: 'Funds Sent' }
  ];

  const getStatusIndex = (s) => {
     if (s === 'idle') return -1;
     if (s === 'checking' || s === 'intent') return 0;
     if (s === 'pending_otp') return 1;
     if (s === 'processing') return 2;
     if (s === 'completed') return 3;
     return 0;
  };

  const currentIndex = getStatusIndex(status);

  return (
    <div className="flex flex-col gap-6">
       {steps.map((step, i) => (
          <div key={step.id} className="flex gap-4 items-center group relative">
             {i < steps.length - 1 && (
                <div className={`absolute left-2.5 top-6 w-[2px] h-6 ${i < currentIndex ? 'bg-color-amber' : 'bg-white/5'}`} />
             )}
             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${i <= currentIndex ? 'border-color-amber bg-color-amber/10 text-color-amber' : 'border-white/5 text-white/5'}`}>
                {i < currentIndex ? <CheckCircle2 size={10} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
             </div>
             <span className={`text-[10px] uppercase tracking-widest font-bold ${i <= currentIndex ? 'text-white' : 'text-color-text-dark opacity-50'}`}>
                {step.label}
             </span>
             {i === currentIndex && status !== 'completed' && (
                <Loader2 size={10} className="text-color-amber animate-spin ml-auto" />
             )}
          </div>
       ))}
    </div>
  );
}

function FeeRow({ label, value, color, highlight }) {
  return (
    <div className="flex justify-between items-center text-[10px] font-mono">
       <span className="text-color-text-dark uppercase tracking-widest">{label}</span>
       <span className={`${color || (highlight ? 'text-white font-bold' : 'text-color-text-light/80')} ${highlight ? 'text-xs' : ''}`}>{value}</span>
    </div>
  );
}
