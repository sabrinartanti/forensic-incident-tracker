import React, { useState, useRef } from 'react';
import {
  Terminal,
  Sparkles,
  FileText,
  Upload,
  Loader2,
  ShieldAlert,
  Copy,
  Check,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ForensicReport } from '../types';
import { generateSitRep } from '../services/gemini';

interface AIAssistantProps {
  reports: ForensicReport[];
}

export default function AIAssistant({ reports }: AIAssistantProps) {
  const [activeMode, setActiveMode] = useState<'sitrep' | 'ocr'>('sitrep');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSitrepGenerated, setIsSitrepGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  // OCR Image properties
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragContainerRef = useRef<HTMLDivElement>(null);

  // Trigger SitRep generation
  const handleGenerateSitRep = async () => {
    if (!reports || reports.length === 0) {
      setError("Tidak ada data insiden untuk dirangkum. Silakan buat laporan di Workspace terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setIsSitrepGenerated(false);

    try {
      const summary = await generateSitRep(reports);
      setResult(summary);
      setIsSitrepGenerated(true);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleExportToPDF = () => {
    if (!result) return;

    // Create an iframe to print without messing with the main UI layout
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) return;

    const currentDateStr = new Date().toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const htmlContent = `
      <html>
        <head>
          <title>CISO_Executive_SitRep_${new Date().toISOString().slice(0, 10)}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;850&family=JetBrains+Mono:wght@400;700&display=swap');
            
            body {
              font-family: 'Inter', sans-serif;
              color: #0f172a;
              background-color: #ffffff;
              margin: 0;
              padding: 40px;
              line-height: 1.6;
            }
            .header-container {
              border-bottom: 3px double #0284c7;
              padding-bottom: 20px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .title-box h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 850;
              color: #0284c7;
              letter-spacing: -0.025em;
              text-transform: uppercase;
            }
            .title-box p {
              margin: 4px 0 0 0;
              font-size: 10px;
              font-family: 'JetBrains Mono', monospace;
              color: #64748b;
              font-weight: 700;
              letter-spacing: 0.1em;
            }
            .meta-box {
              text-align: right;
              font-size: 11px;
              font-family: 'JetBrains Mono', monospace;
              color: #475569;
            }
            .sitrep-body {
              font-size: 13px;
              color: #1e293b;
              white-space: pre-wrap;
              margin-bottom: 40px;
              text-align: justify;
            }
            .badge-bar {
              display: flex;
              gap: 10px;
              margin-bottom: 25px;
            }
            .badge {
              font-family: 'JetBrains Mono', monospace;
              font-size: 10px;
              padding: 4px 10px;
              border-radius: 4px;
              font-weight: 700;
              text-transform: uppercase;
            }
            .badge-sec {
              background-color: #f1f5f9;
              color: #334155;
              border: 1px solid #e2e8f0;
            }
            .badge-alert {
              background-color: #fef2f2;
              color: #991b1b;
              border: 1px solid #fee2e2;
            }
            .footer {
              border-top: 1px solid #e2e8f0;
              padding-top: 15px;
              font-size: 10px;
              color: #64748b;
              font-family: 'JetBrains Mono', monospace;
              display: flex;
              justify-content: space-between;
            }
            @media print {
              body {
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="title-box">
              <p>FORENSIC INCIDENT TREASURY Applet</p>
              <h1>CISO EXECUTIVE SITREP</h1>
            </div>
            <div class="meta-box">
              <strong>SISTEM INTEGRITAS: OK</strong><br/>
              Waktu: ${currentDateStr} UTC
            </div>
          </div>
          
          <div class="badge-bar">
            <span class="badge badge-sec">SYSTEM_INTELLIGENCE: GEMINI-1.5-FLASH</span>
            <span class="badge badge-alert">STATUS: MANDATORY REPORT</span>
          </div>
          
          <div class="sitrep-body">${result.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
          
          <div class="footer">
            <span>KEAMANAN NEGARA & INTELIJEN TAKTIS</span>
            <span>DATA EKSTRAKSI AUTENTIK - FIT INCIDENT WORKSPACE</span>
          </div>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    iframe.contentWindow?.focus();
    setTimeout(() => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 500);
  };

  // Trigger OCR Log Analysis (Deactivated as per user request to remove OCR features)
  const handleAnalyzeLogImage = async () => {
    if (!selectedFile) {
      setError("Silakan pilih atau seret file gambar log terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const ocrResult = "[FIT SmartOCR] Fitur ini telah dinonaktifkan untuk memfokuskan kedaulatan digital ke dalam Fitur AI Executive SitRep.";
      setResult(ocrResult);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  // Handle image drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (dragContainerRef.current) {
      dragContainerRef.current.classList.add('border-emerald-550', 'bg-emerald-50/10');
    }
  };

  const handleDragLeave = () => {
    if (dragContainerRef.current) {
      dragContainerRef.current.classList.remove('border-emerald-550', 'bg-emerald-50/10');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleDragLeave();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setError(null);
        setResult(null);
      } else {
        setError("Format file tidak didukung. Harap upload gambar sanksi (PNG, JPG, JPEG).");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="ai-assistant-root" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">

      {/* Title Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-emerald-600/10 shrink-0">
            <Sparkles className="w-5" />
          </div>
          <div>
            <h2 className="text-md font-extrabold text-slate-800 flex items-center gap-2">
              Gemini AI Forensic Core
            </h2>
            <p className="text-xs text-slate-500 font-sans mt-0.5">
              Otomasi dan intelijen kedaulatan digital bertenaga kecerdasan buatan terpadu.
            </p>
          </div>
        </div>

        {/* Action Toggles for Dual Analyzer - Commented out to focus 100% on AI Executive SitRep as per user request */}
        {/*
        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0 select-none border border-slate-200/30">
          <button
            id="mode-btn-sitrep"
            onClick={() => {
              setActiveMode('sitrep');
              setResult(null);
              setError(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeMode === 'sitrep'
                ? 'bg-white text-emerald-800 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            Executive SitRep
          </button>
          
          <button
            id="mode-btn-ocr"
            onClick={() => {
              setActiveMode('ocr');
              setResult(null);
              setError(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeMode === 'ocr'
                ? 'bg-white text-emerald-800 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
            Smart OCR (Log Image)
          </button>
        </div>
        */}
      </div>

      {/* Main Interactive Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Left Side: Controller Form Column */}
        <div className="lg:col-span-2 space-y-4">
          {activeMode === 'sitrep' ? (
            <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-200/60 space-y-4">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs font-sans">
                <Terminal className="w-4 h-4 text-emerald-600" />
                SitRep Compiler Node
              </div>
              <p className="text-xs text-slate-600 leading-normal font-sans">
                Fungsi ini merangkum seluruh berkas insiden forensik lokal yang terdaftar di sistem komando, lalu menyusun laporan eksekutif formal siber berskala kepemimpinan tinggi (Situational Report).
              </p>

              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1.5">
                <div className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-widest flex items-center justify-between">
                  <span>Kasus Terdeteksi:</span>
                  <span className="font-sans font-black text-sm text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                    {reports.length} Insiden
                  </span>
                </div>
                <div className="text-[9px] text-slate-500 leading-normal font-sans font-medium">
                  Informasi taktis kasus (Case ID, IP, Log, Tool, Severity, Status) akan dianalisis oleh Gemini 1.5 Flash untuk menghasilkan SitRep mendesak 2 paragraf.
                </div>
              </div>

              <button
                id="sum-generate-sitrep-btn"
                onClick={handleGenerateSitRep}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black rounded-xl cursor-pointer shadow-md hover:shadow-lg hover:shadow-emerald-600/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>MENGANALISIS DATA KASUS...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 animate-pulse text-white" />
                    <span>GENERATE EXECUTIVE SITREP</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-200/60 space-y-4">
              <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-xs font-sans">
                <Upload className="w-4 h-4 text-emerald-600" />
                OCR Log Image Scanner
              </div>
              <p className="text-xs text-slate-600 leading-normal font-sans">
                Unggah tangkapan layar (screenshot) log sistem, file konfigurasi, paket Wireshark atau output firewall. Gemini 1.5 Flash akan memproses OCR teks dan melakukan ekstraksi IoC instan di bawah.
              </p>

              {/* Upload Drop Zone */}
              <div
                ref={dragContainerRef}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white hover:bg-slate-50/50 rounded-2xl p-6 text-center cursor-pointer transition-all duration-150 relative overflow-hidden group min-h-[160px] flex flex-col justify-center items-center"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="space-y-3">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-[100px] rounded-lg mx-auto shadow-md border border-slate-200 object-contain"
                    />
                    <div className="text-[10px] font-bold text-slate-500 font-mono text-center truncate max-w-[200px]">
                      {selectedFile?.name}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                      <Upload className="w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">Klik atau seret gambar log</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-sans">Mendukung PNG, JPG, JPEG maks 5MB</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5">
                {selectedFile && (
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                      setResult(null);
                      setError(null);
                    }}
                    className="py-2.5 px-3 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 hover:border-slate-300 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                  >
                    Batal
                  </button>
                )}
                <button
                  id="ocr-analyze-log-btn"
                  onClick={handleAnalyzeLogImage}
                  disabled={loading || !selectedFile}
                  className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>PERFORMANCE OCR ACTIVED...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      <span>ANALYZE LOG OCR</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-2.5 items-start">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-rose-950 block">Security Handshake Error</strong>
                <p className="text-[10px] text-rose-700 font-sans mt-0.5 leading-normal font-medium">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Cyber Retro Terminal Output display Column */}
        <div className="lg:col-span-3 flex flex-col justify-between">
          <div className="w-full h-full min-h-[360px] bg-slate-950 border border-emerald-500/30 rounded-2xl p-5 shadow-[0_0_20px_rgba(16,185,129,0.12)] font-mono text-emerald-400 flex flex-col relative overflow-hidden group">

            {/* Ambient scanner lines CRT effect overlays */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none z-10 opacity-40"></div>
            <div className="absolute inset-0 bg-transparent shadow-[inset_0_0_30px_rgba(0,0,0,0.85)] pointer-events-none z-10"></div>

            {/* Terminal Top bar frame */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5 mb-4 shrink-0 select-none z-20">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/30" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/10" />
                </div>
                <span className="text-[10px] font-bold tracking-widest text-emerald-500/70">
                  {activeMode === 'sitrep' ? 'CISO_SITREP_COMPILER.SH' : 'OCR_THREAT_CORRELATION.SH'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[9px] text-emerald-500/50">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping shrink-0" />
                LIVE SHELL
              </div>
            </div>

            {/* Terminal Main Content Stream */}
            <div className="flex-1 overflow-y-auto text-xs space-y-3.5 pr-1 font-mono leading-relaxed select-text relative z-20">

              {/* Init startup log trails */}
              {!loading && !result && !error && (
                <div className="space-y-1.5 text-emerald-500/60">
                  <p className="font-extrabold text-emerald-400 animate-pulse text-xs">&gt; WAITING FOR COMMAND SIGNAL...</p>
                  <p className="text-[10px] text-emerald-600/70">System: Secured regional siber silo link is online.</p>
                  <p className="text-[10px] text-emerald-600/70">Command: Klik tombol di sebelah kiri atau unggah berkas log screenshot untuk memulai pipeline pemrosesan kecerdasan buatan Gemini AI.</p>
                  <div className="pt-3 flex justify-center opacity-10">
                    <Terminal className="w-16 h-16 animate-pulse" />
                  </div>
                </div>
              )}

              {/* Loader with diagnostic trails */}
              {loading && (
                <div className="space-y-2 text-emerald-400">
                  <p className="animate-pulse font-extrabold flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    &gt; PIPELINE INITIATION SEQUENCED...
                  </p>
                  <p className="text-[10px] text-emerald-500/60 font-mono mt-2 pl-3">
                    [SYSTEM_LOG] Handshaking secure channel to Google GenAI Cloud Gateway...
                  </p>
                  <p className="text-[10px] text-emerald-500/60 font-mono pl-3">
                    [SYSTEM_LOG] Parsing regional local database model nodes ({reports.length} indices total)...
                  </p>
                  <p className="text-[10px] text-emerald-500/60 font-mono pl-3">
                    [SYSTEM_LOG] Compiling raw text parts with prompt instruction specs...
                  </p>
                  <p className="text-[10px] text-emerald-500/60 font-mono pl-3">
                    [SYSTEM_LOG] Awaiting AI response streaming tokens...
                  </p>
                </div>
              )}

              {/* Show output if success */}
              {result && (
                <div className="space-y-3.5 text-emerald-300 font-sans whitespace-pre-wrap selection:bg-emerald-500/40">
                  {result}
                </div>
              )}
            </div>

            {/* Terminal Copy controls */}
            {result && (
              <div className="flex items-center justify-between border-t border-emerald-500/20 pt-3 mt-4 shrink-0 z-20">
                <span className="text-[9px] text-emerald-500/40 font-mono">
                  Bytes: {result.length} | Tokens: ~{Math.floor(result.length / 4)}
                </span>

                <div className="flex items-center gap-2">
                  <AnimatePresence>
                    {isSitrepGenerated && (
                      <motion.button
                        id="export-pdf-sitrep-btn"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        onClick={handleExportToPDF}
                        className="px-3 py-1 bg-slate-100/10 hover:bg-slate-100/20 text-slate-100 border border-slate-400/40 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 select-none"
                      >
                        <span>📥 Export to PDF</span>
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <button
                    onClick={handleCopy}
                    className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400 font-bold" strokeWidth={3} />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Shell Output</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
