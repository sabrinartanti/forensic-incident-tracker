import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, CheckCircle } from 'lucide-react';

interface SiloToastProps {
  message: string | null;
  onClose: () => void;
}

export default function SiloToast({ message, onClose }: SiloToastProps) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000); // Auto-dismiss after 4 seconds as requested
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  // Determine if it represents a success feedback based on common prefixes/contents
  const isSuccess = message
    ? (message.toLowerCase().includes('sukses') ||
      message.toLowerCase().includes('success') ||
      message.toLowerCase().includes('berhasil'))
    : false;

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          id="silo-alert-toast"
          className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-900/95 backdrop-blur-md border border-slate-800 text-slate-100 px-5 py-4 rounded-xl shadow-2xl flex items-start gap-3 w-[calc(100%-2rem)] sm:w-96 select-none pointer-events-auto"
        >
          {/* Left Block: Icon colored dark red/bright red or emerald green */}
          {isSuccess ? (
            <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 mt-0.5 shrink-0 border border-emerald-500/20">
              <CheckCircle className="w-5 h-5 fill-emerald-500/10" />
            </div>
          ) : (
            <div className="p-1.5 bg-rose-500/10 rounded-lg text-rose-500 mt-0.5 shrink-0 border border-rose-500/10">
              <Shield className="w-5 h-5 fill-rose-500/25" />
            </div>
          )}

          {/* Right Block: Text Layout */}
          <div className="space-y-1">
            {isSuccess ? (
              <span className="text-[10px] font-black tracking-wider text-emerald-400 uppercase font-mono block">
                PLAYBOOK_EXECUTED
              </span>
            ) : (
              <span className="text-[10px] font-black tracking-wider text-rose-500 uppercase font-mono block">
                ADV_SILO_ISOLATION
              </span>
            )}
            <p className="text-xs font-sans text-slate-200 leading-normal font-medium">
              {message}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
