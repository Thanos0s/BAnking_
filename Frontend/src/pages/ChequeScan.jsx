import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ShieldCheck, Fingerprint, Lock, Loader2, AlertCircle, Upload, CheckCircle2, IndianRupee, FileText, Calendar, Landmark, CreditCard, Send } from 'lucide-react';
import { scanCheque } from '../services/api';
import { useNavigate } from 'react-router-dom';

const DEMO_USER_ID = "guardian_demo_user";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 120, damping: 14 }
  }
};

export default function ChequeScan() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0: Idle, 1: Scanning, 2: Analyzing, 3: Success, 4: Error
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  // Auto-start camera when on step 0
  useEffect(() => {
    if (step === 0) {
      startCamera();
    } else if (step !== 1) {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraReady(true);
      }
    } catch (err) {
      console.error("Camera Error:", err);
      setIsCameraReady(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraReady(false);
    }
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      processScan(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraScan = () => {
    const imageBase64 = captureImage();
    if (!imageBase64) {
      setError("No image captured. Please ensure camera is active.");
      return;
    }
    processScan(imageBase64);
  };

  const processScan = async (imageBase64) => {
    setError(null);
    setStep(1);
    
    try {
      const result = await scanCheque(DEMO_USER_ID, imageBase64);
      if (result.success) {
        setScanResult(result.extracted);
        setStep(2);
        setTimeout(() => setStep(3), 4000);
      } else {
        setError(result.error || "AI Extraction failed.");
        setStep(4);
      }
    } catch (err) {
      setError("Connection to AI Node failed.");
      setStep(4);
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col h-[80vh] relative mt-12 z-10 w-full max-w-5xl mx-auto"
    >
      <motion.header variants={itemVariants} className="flex justify-between items-end border-b border-color-text-dark/10 pb-8 flex-shrink-0">
        <div>
          <h2 className="text-color-text-dark text-sm uppercase tracking-[0.2em] mb-2 flex items-center gap-2 drop-shadow-sm">
            Optical Intake Matrix
          </h2>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-white m-0 drop-shadow-md">
            Smart Document Scanner
          </h1>
        </div>
        <div className="flex gap-4">
          <div className="clay-panel px-6 py-3 flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
             <span className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase">Vision Pro Online</span>
          </div>
        </div>
      </motion.header>

      <motion.div variants={itemVariants} className="flex-1 relative mt-12 clay-panel overflow-hidden flex flex-col items-center justify-center p-8 bg-black/20">
        
        {(step === 0 || step === 1) && (
          <div className="absolute inset-12 pointer-events-none z-10 flex flex-col justify-between opacity-50">
              <div className="flex justify-between h-12">
                  <div className="w-12 border-t-4 border-l-4 border-color-amber rounded-tl-2xl"></div>
                  <div className="w-12 border-t-4 border-r-4 border-color-amber rounded-tr-2xl"></div>
              </div>
              <div className="flex justify-between h-12">
                  <div className="w-12 border-b-4 border-l-4 border-color-amber rounded-bl-2xl"></div>
                  <div className="w-12 border-b-4 border-r-4 border-color-amber rounded-br-2xl"></div>
              </div>
          </div>
        )}

        <AnimatePresence>
          {step === 1 && (
            <motion.div 
              initial={{ top: '10%' }}
              animate={{ top: '90%' }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', ease: "linear" }}
              className="absolute left-1/4 right-1/4 h-[2px] bg-color-amber shadow-[0_0_30px_#FFAA00] z-20 rounded-full"
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step-0"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-8 z-20 w-full h-full justify-center"
            >
              <div className="relative w-full max-w-3xl aspect-[16/7] clay-panel overflow-hidden bg-black/60 shadow-2xl group border-color-text-dark/10">
                {isCameraReady ? (
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-6 text-color-text-dark">
                    <Scan size={64} className="opacity-20 animate-pulse" />
                    <p className="font-mono text-[10px] uppercase tracking-widest font-bold">Waiting for Optical Link...</p>
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/5 font-mono text-[8px] text-color-text-dark uppercase tracking-widest">
                   HWR_ENGINE_ACTIVE v2.4
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <p className="font-mono font-bold text-color-text-light/50 uppercase tracking-[0.3em] text-[10px]">
                  {error ? <span className="text-color-crimson">{error}</span> : "Select input source for clearance"}
                </p>
                
                <div className="flex gap-6">
                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileUpload} 
                  />
                  <button 
                    onClick={() => fileInputRef.current.click()}
                    className="clay-panel px-8 py-4 text-color-text-light uppercase tracking-widest font-bold text-[10px] flex items-center gap-3 hover:text-color-amber transition-all"
                  >
                    <Upload size={16} /> Upload Document
                  </button>
                  
                  <button 
                    onClick={handleCameraScan}
                    disabled={!isCameraReady}
                    className={`clay-btn px-10 py-4 text-color-amber uppercase tracking-widest font-bold text-[10px] flex items-center gap-3 ${!isCameraReady ? 'opacity-50 cursor-not-allowed grayscale' : 'shadow-[0_0_20px_rgba(255,204,0,0.2)]'}`}
                  >
                    <Scan size={16} /> Capture Feed
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step-1" className="z-20 text-center flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mb-4" />
              <h2 className="text-xl font-mono text-emerald-500 tracking-[0.5em] uppercase font-black drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">Deciphering</h2>
              <p className="font-mono text-[10px] font-bold text-color-text-dark uppercase tracking-widest">Running OCR Neural Network...</p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step-2" className="z-20 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 px-8">
              <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-emerald-500 mb-2">
                     <ShieldCheck size={24} />
                     <span className="font-mono uppercase tracking-widest text-xs font-bold">Document Metadata</span>
                  </div>
                  <div className="grid gap-3">
                     <ExtractRow icon={<Landmark />} label="Bank" value={scanResult?.bank_name} />
                     <ExtractRow icon={<IndianRupee />} label="Amount" value={`₹ ${scanResult?.amount?.toLocaleString()}`} />
                     <ExtractRow icon={<Calendar />} label="Issue Date" value={scanResult?.issue_date} />
                     <ExtractRow icon={<CreditCard />} label="Serial No" value={scanResult?.cheque_serial_no} />
                  </div>
              </div>
              <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-color-amber mb-2">
                     <Lock size={24} />
                     <span className="font-mono uppercase tracking-widest text-xs font-bold">Routing Details</span>
                  </div>
                  <div className="grid gap-3">
                     <ExtractRow icon={<FileText />} label="Account" value={scanResult?.account_number} />
                     <ExtractRow icon={<Fingerprint />} label="IFSC Code" value={scanResult?.ifsc_code} />
                     <ExtractRow icon={<CheckCircle2 />} label="Endorsement" value={scanResult?.signature_present ? "VERIFIED" : "NONE"} color={scanResult?.signature_present ? "text-emerald-500" : "text-color-crimson"} />
                     <div className="mt-2 p-4 clay-panel bg-black/40 border-color-amber/20 overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-1 h-full bg-color-amber animate-pulse"></div>
                        <p className="font-mono text-[8px] text-color-text-dark uppercase tracking-widest mb-1 font-bold">MICR Band Extraction</p>
                        <p className="font-mono text-[10px] text-white tracking-[0.2em]">{scanResult?.micr_barcode || "READING BARCODE..."}</p>
                     </div>
                  </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step-3" className="z-20 text-center flex flex-col items-center gap-8 max-w-xl">
              <div className="relative">
                <div className="w-32 h-32 rounded-3xl clay-panel flex items-center justify-center text-emerald-500 bg-emerald-500/5 border-emerald-500/30">
                  <CheckCircle2 size={64} className="drop-shadow-[0_0_15px_currentColor]" />
                </div>
                <motion.div 
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -bottom-4 -right-4 bg-color-amber p-3 rounded-2xl text-black shadow-lg"
                >
                  <Lock size={20} />
                </motion.div>
              </div>

              <div className="flex flex-col gap-3">
                 <h2 className="text-4xl font-serif text-white uppercase tracking-tight">Vetted Successfully</h2>
                 <p className="font-mono text-xs text-color-text-dark uppercase tracking-[0.2em] font-bold">Ready for secure settlement</p>
              </div>

              <div className="flex gap-6 w-full">
                <button onClick={() => setStep(0)} className="flex-1 clay-panel py-5 text-color-text-light uppercase tracking-widest font-bold text-[10px] hover:text-white transition-all">Scan Another</button>
                  <button 
                    onClick={() => {
                        if (window.confirm(`Settle secure payment of ₹${scanResult.amount} to account ${scanResult.account_number}?`)) {
                          navigate('/payment', { state: { beneficiary: { 
                            name: scanResult.payee_name || scanResult.bank_name, 
                            account_no: scanResult.account_number, 
                            bank_name: scanResult.bank_name,
                            ifsc: scanResult.ifsc_code
                          }, amount: scanResult.amount } });
                        }
                    }}
                    className="flex-1 clay-btn py-5 text-color-amber uppercase tracking-[0.2em] font-extrabold text-xs flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,204,0,0.3)] animate-pulse"
                  >
                  <Send size={18} /> Synchronize & Settle
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step-4" className="z-20 text-center flex flex-col items-center gap-6">
              <AlertCircle size={80} className="text-color-crimson animate-bounce" />
              <h2 className="text-4xl font-serif text-white uppercase italic">Processing Denied</h2>
              <p className="font-mono text-xs font-bold text-color-crimson uppercase tracking-widest clay-panel p-4">{error}</p>
              <button onClick={() => setStep(0)} className="clay-btn mt-6 px-12 py-5 text-color-amber font-bold text-xs uppercase tracking-widest">Retry Capture</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function ExtractRow({ icon, label, value, color }) {
  return (
    <div className="clay-panel p-4 bg-black/40 border-white/5 flex items-center justify-between group hover:border-color-amber/30 transition-all">
       <div className="flex items-center gap-4">
          <div className="text-color-text-dark group-hover:text-color-amber transition-colors">
            {icon}
          </div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-color-text-dark font-bold">{label}</p>
       </div>
       <p className={`font-mono text-xs font-bold tracking-wider ${color || 'text-white'}`}>{value || '---'}</p>
    </div>
  );
}
