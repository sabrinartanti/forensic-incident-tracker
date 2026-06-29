import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Terminal, LogIn } from 'lucide-react';
import { USER_WHITELIST, WhitelistUser } from '../types';

interface LoginProps {
  onLoginSuccess: (user: WhitelistUser) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [errorText, setErrorText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorText('');

    try {
      if (isSupabaseConfigured()) {
        const credential = await signInWithGoogleAsync();
        
        if (credential && credential.user) {
          const u = credential.user;
          const email = u.email?.toLowerCase() || 'operator@forensic.com';
          
          // KITA HAPUS PENGECEKAN WHITELIST DI SINI
          // Langsung buatkan profil otomatis berdasarkan akun Google yang masuk
          const loggedInUser: WhitelistUser = {
            email: email,
            name: u.user_metadata?.full_name || 'Forensic Operator', // Ambil nama asli dari Google
            role: 'Principal Forensic Investigator', // Otomatis kasih jabatan tertinggi
            avatarUrl: u.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100' // Ambil foto profil Google
          };

          onLoginSuccess(loggedInUser);
          return;
        }
      }

      // Fallback Mode (Kalau Supabase belum terhubung)
      setTimeout(() => {
        const artantiOperator = USER_WHITELIST.find(u => u.email === 'artantisabrina2@gmail.com') || {
          email: 'artantisabrina2@gmail.com',
          name: 'Artanti Sabrina',
          role: 'Principal Forensic Investigator',
          avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'
        };
        onLoginSuccess(artantiOperator);
      }, 1200);

    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || 'Gagal melakukan otentikasi melalui Supabase Google Auth.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden px-4">
      {/* Abstract background graphics for luxurious, expensive tech feel */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-100 blur-[130px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-teal-100 blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        id="login-card"
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-100/50 p-8 z-10 relative"
      >
        {/* Top Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 mb-4 shadow-inner">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold font-sans tracking-tight text-slate-900">
            FIT: Forensic & Incident Tracker
          </h1>
          <p className="text-slate-500 text-xs mt-1.5 max-w-xs leading-relaxed">
            Authorized connection terminal for forensic incident logging and real-time Blue Team telemetry.
          </p>
        </div>

        {/* Action Form */}
        <div className="space-y-5">
          <div className="text-center bg-slate-50 rounded-xl p-4 border border-slate-100/80">
            <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
              Selamat datang di portal analisis forensik siber regional. Otentikasi identitas operator Anda wajib dilakukan melalui integrasi Supabase SSO Google.
            </p>
          </div>

          {errorText && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3 text-red-400 bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs font-mono"
            >
              <Terminal className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
              <div className="flex-1">
                <span className="text-red-500 font-bold block mb-0.5">AUTH_FAILURE</span>
                <span>{errorText}</span>
              </div>
            </motion.div>
          )}

          <button
            id="login-google-button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 rounded-xl font-extrabold text-xs transition-all shadow-sm flex items-center justify-center gap-2.5 cursor-pointer uppercase tracking-wider font-mono active:scale-[0.98]"
          >
            {isLoading ? (
              <span className="flex items-center gap-1.5">
                <svg className="animate-spin h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Otentikasi Google...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <LogIn className="w-4 h-4 text-emerald-600" />
                Masuk dengan Google
              </span>
            )}
          </button>
        </div>

        {/* Minimal compliance footer */}
        <div className="mt-8 pt-4 border-t border-slate-100 text-center">
          <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase block">
            SECURE ACCESS GATEWAY // SUPABASE_PORTAL
          </span>
        </div>
      </motion.div>
    </div>
  );
}