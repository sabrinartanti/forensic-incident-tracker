import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Check, Loader2, Terminal, FolderLock, ShieldCheck } from 'lucide-react';
import { ForensicReport } from '../types';

interface AIFeaturesModalProps {
  isOpen: boolean;
  onClose: () => void;
  reports: ForensicReport[];
  activeReportId: string | null;
  onSetActiveReportId: (id: string | null) => void;
  onSimulateComplete: (reportId: string) => Promise<void>;
}

export default function AIFeaturesModal({
  isOpen,
  onClose,
  reports,
  activeReportId,
  onSetActiveReportId,
  onSimulateComplete
}: AIFeaturesModalProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checklist, setChecklist] = useState([
    { id: 1, text: 'Filter traffic anomalies using Wireshark (tcp.flags.syn==1 && tcp.flags.ack==0).', checked: false },
    { id: 2, text: 'Analyze suspicious document metadata using ExifTool.', checked: false },
    { id: 3, text: 'Extract hidden process list from memory dump using Volatility plugin (psxview).', checked: false }
  ]);

  // Find the currently active report
  const activeReport = reports.find(r => r.id === activeReportId) || null;

  // Custom checklist items based on the active report tool type to add elite polish
  useEffect(() => {
    if (activeReport) {
      const toolTextMap: Record<string, string> = {
        Wireshark: `Filter regional traffic using Wireshark to locate SYN Flood packets for ${activeReport.caseId}.`,
        ExifTool: `Perform deep ExifTool metadata audits of documents attached to incident ${activeReport.caseId}.`,
        Volatility: `Scan root processes on memories of infected servers with Volatility (psxview / pstree) for ${activeReport.caseId}.`,
        Splunk: `Correlate telemetry logs inside Splunk SIEM on active indices for ${activeReport.caseId}.`,
        Lainnya: `Perform custom system analysis and log audits for ${activeReport.caseId}.`
      };

      const selectedToolText = toolTextMap[activeReport.toolUsed] || `Execute custom mitigation playbook for ${activeReport.caseId}.`;

      setChecklist([
        { id: 1, text: selectedToolText, checked: false },
        { id: 2, text: `Validate compromised IoCs extracted from siber nodes on forensic database.`, checked: false },
        { id: 3, text: `Trigger isolated sandbox host isolation block list.`, checked: false }
      ]);
    }
  }, [activeReportId, activeReport?.toolUsed]);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      const timer = setTimeout(() => {
        setLoading(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, activeReportId]);

  const toggleItem = (id: number) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleSimulateBtnClick = async () => {
    if (!activeReport) return;
    setSubmitting(true);
    try {
      await onSimulateComplete(activeReport.id);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
        />

        {/* Modal Outer frame */}
        <motion.div
          initial={{ scale: 0.95, y: 15, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 15, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative bg-white border border-slate-200/80 shadow-2xl rounded-2xl w-full max-w-lg overflow-hidden flex flex-col pointer-events-auto"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <span className="text-emerald-600 text-lg flex items-center justify-center animate-pulse">✨</span>
              <h3 className="text-sm font-black text-slate-800 tracking-tight font-sans">
                AI Investigation Playbook
              </h3>
            </div>
            <button
              onClick={onClose}
              disabled={submitting}
              className="text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 min-h-[220px] flex flex-col justify-start space-y-4">

            {/* Case Selector Dropdown at top */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="playbook-case-selector" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1 font-mono">
                  <FolderLock className="w-3.5 h-3.5 text-emerald-600" /> Target Laporan Insiden:
                </label>
                {activeReport && (
                  <span className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded font-mono ${activeReport.status === 'Resolved'
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      : activeReport.status === 'Investigating'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                        : 'bg-amber-50 text-amber-800 border border-amber-100'
                    }`}>
                    Status: {activeReport.status}
                  </span>
                )}
              </div>
              <select
                id="playbook-case-selector"
                value={activeReportId || ''}
                onChange={(e) => onSetActiveReportId(e.target.value || null)}
                disabled={submitting}
                className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer transition-colors disabled:opacity-50"
              >
                <option value="">-- Silakan Pilih Kasus di Sini --</option>
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.caseId}] {r.findings.substring(0, 48)}{r.findings.length > 48 ? '...' : ''} ({r.status})
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center space-y-3.5 py-6">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-700">Generating playbook...</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Analyzing forensic logs & anomalies</p>
                </div>
              </div>
            ) : activeReport ? (
              <div className="space-y-4">
                <div className="bg-emerald-50/60 border border-emerald-100/80 rounded-xl p-3.5 flex gap-2.5 items-start">
                  <Terminal className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-extrabold text-emerald-950 block">Rekomendasi Respons Forensik ({activeReport.toolUsed})</strong>
                    <p className="text-[10px] text-slate-600 leading-normal mt-0.5 font-sans font-medium">
                      Silakan centang item di bawah untuk mengonfirmasi bahwa mitigasi taktis telah dieksekusi dengan aman pada sandboxed container.
                    </p>
                  </div>
                </div>

                {/* Animated Checklist list items */}
                <div className="space-y-2.5">
                  {checklist.map(item => (
                    <div
                      key={item.id}
                      onClick={() => !submitting && toggleItem(item.id)}
                      className={`group border rounded-xl p-3 px-3.5 transition-all duration-200 cursor-pointer flex items-start gap-3 select-none ${item.checked
                          ? 'bg-indigo-50/20 border-indigo-200 shadow-sm'
                          : 'bg-white hover:bg-slate-50 border-slate-200/80'
                        } ${submitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      {/* Checkbox Node */}
                      <div className="mt-0.5 shrink-0">
                        <div
                          className={`w-4.5 h-4.5 rounded-md flex items-center justify-center border transition-all duration-200 ${item.checked
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-300 group-hover:border-slate-400'
                            }`}
                        >
                          {item.checked && <Check className="w-3" strokeWidth={3} />}
                        </div>
                      </div>

                      <p className={`text-xs leading-normal font-sans font-semibold transition-colors duration-150 ${item.checked ? 'text-indigo-950 line-through opacity-75' : 'text-slate-700'
                        }`}>
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl text-center">
                <ShieldCheck className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-bold text-slate-600">Tidak ada Kasus yang Dipilih</p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[280px]">
                  Silakan pilih nomor laporan insiden siber pada dropdown di atas untuk memulai visualisasi playbook.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/20 gap-2 shrink-0">
            <span className="text-[10px] text-slate-400 font-mono tracking-tight">
              Aksi ini akan menandai kasus menjadi hijau
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                id="btn-simulate-complete"
                onClick={handleSimulateResolved}
                disabled={!activeReport || submitting || activeReport.status === 'Resolved'}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-400 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1 px-4 py-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <span>Simulasikan Solusi Selesai</span>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  // Helper inside click handler to handle safely
  async function handleSimulateResolved() {
    await handleSimulateBtnClick();
  }
}
