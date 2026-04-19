import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, RefreshCw, Aperture } from 'lucide-react';

/**
 * CameraCapture — getUserMedia camera feed with corner-bracket overlay.
 * Props:
 *   onCapture: fn(imageBase64: string) — called with base64 JPEG when photo taken
 *   isScanning: bool — if true, shows animated laser scanner
 */
export default function CameraCapture({ onCapture, isScanning = false }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsStreaming(true);
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera permissions.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    return () => stopCamera(); // cleanup on unmount
  }, [stopCamera]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    // Return as pure base64 (no data URI prefix)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = dataUrl.split(',')[1];
    if (onCapture) onCapture(base64);
  }, [onCapture]);

  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black/50 border border-color-text-dark/20">
      {/* Camera feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Idle / Error state */}
      {!isStreaming && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          {error ? (
            <>
              <CameraOff size={40} className="text-color-crimson" />
              <p className="font-mono text-xs text-color-crimson text-center px-8">{error}</p>
              <button onClick={startCamera} className="flex items-center gap-2 px-6 py-2 border border-color-text-dark/40 text-color-text-dark hover:text-white hover:border-white transition font-mono text-xs uppercase">
                <RefreshCw size={12} /> Retry
              </button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full border border-color-text-dark/30 flex items-center justify-center">
                <Camera size={28} className="text-color-text-dark" />
              </div>
              <button
                onClick={startCamera}
                className="px-8 py-3 border border-color-amber/40 text-color-amber hover:bg-color-amber hover:text-black transition-all font-mono text-xs uppercase tracking-widest"
              >
                Activate Camera
              </button>
            </>
          )}
        </div>
      )}

      {/* Corner bracket overlay */}
      {isStreaming && (
        <div className="absolute inset-6 pointer-events-none flex flex-col justify-between">
          <div className="flex justify-between">
            <div className="w-8 h-8 border-t-2 border-l-2 border-color-amber opacity-70" />
            <div className="w-8 h-8 border-t-2 border-r-2 border-color-amber opacity-70" />
          </div>
          <div className="flex justify-between">
            <div className="w-8 h-8 border-b-2 border-l-2 border-color-amber opacity-70" />
            <div className="w-8 h-8 border-b-2 border-r-2 border-color-amber opacity-70" />
          </div>
        </div>
      )}

      {/* Scanning laser */}
      <AnimatePresence>
        {isStreaming && isScanning && (
          <motion.div
            initial={{ top: '8%' }}
            animate={{ top: '92%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
            className="absolute left-[8%] right-[8%] h-[2px] bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.8)]"
            style={{ position: 'absolute' }}
          />
        )}
      </AnimatePresence>

      {/* Capture / Stop buttons */}
      {isStreaming && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4">
          <button
            onClick={capturePhoto}
            disabled={isScanning}
            className="flex items-center gap-2 px-8 py-3 bg-color-amber text-black hover:bg-yellow-300 transition-all font-bold font-mono text-xs uppercase tracking-widest disabled:opacity-50 rounded-lg shadow-[0_0_20px_rgba(255,204,0,0.3)]"
          >
            <Aperture size={14} /> Capture
          </button>
          <button
            onClick={stopCamera}
            className="px-5 py-3 border border-color-text-dark/40 text-color-text-dark hover:text-white hover:border-white transition font-mono text-xs uppercase rounded-lg"
          >
            Stop
          </button>
        </div>
      )}
    </div>
  );
}
