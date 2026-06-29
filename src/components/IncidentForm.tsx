import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Zap,
  Eye,
  Trash2,
  Cpu,
  Clock,
  User,
  CheckCircle,
  FileBadge,
  Terminal,
  ChevronDown,
  Upload
} from 'lucide-react';
import { ForensicReport, ToolType, WhitelistUser, ReportSeverity } from '../types';

interface IncidentFormProps {
  currentUser: WhitelistUser;
  onSubmitReport: (newReport: Omit<ForensicReport, 'id' | 'caseId' | 'timestamp'>) => void;
}

const OCR_TEMPLATES = [
  {
    name: 'Metode 1: Wireshark Pcap Malware-DNS',
    ocrText: '[FIT SmartOCR] Extracted Output:\nALERT Type: DNS Tunneling\nPayload: d3cac9aa.v3.c2server.ru\nIP Source: 10.10.20.14\nPort: 53 (UDP)\nBytes Transferred: 1.4 MB\nSignature match: CobaltStrike-ExternalC2',
    tool: 'Wireshark' as ToolType,
    findings: 'Analisis paket PCAP Wireshark menunjukkan transmisi data abnormal yang dikompresi melalui query DNS TXT (DNS Tunneling) mengarah ke server C2 aktif rasis. Payload meloloskan sensor firewall karena disamarkan sebagai protokol resolusi nama domain normal.',
    tags: ['DNS-Tunneling', 'C2-Traffic', 'Wireshark-Capture', 'CobaltStrike'],
    severity: 'High' as ReportSeverity
  },
  {
    name: 'Metode 2: Volatility Memory LSASS Dump',
    ocrText: '[FIT SmartOCR] Extracted Output:\nPROCESS: lsass.exe (PID: 728)\nTHREAD: 0xffffe3a411\nMEMORY ATTRIB: PAGE_EXECUTE_READWRITE [Unbacked]\nHOOK DETECTED: Inline patch at kernel32.dll!CreateRemoteThread\nSignature match: LSASS Credentials dumper (Mimikatz)',
    tool: 'Volatility' as ToolType,
    findings: 'Uji dumps memori server AD-01 menggunakan Volatility 3 mengidentifikasi thread berbahaya unbacked di lsass.exe. Terjadi modifikasi tabel import di memori lsass.exe yang digunakan penyerang untuk dump lsa-secret ntlm hash.',
    tags: ['LSASS-Dump', 'Volatility3', 'Credential-Harvesting', 'Mimikatz'],
    severity: 'Critical' as ReportSeverity
  },
  {
    name: 'Metode 3: Splunk Alert - Brute-Force SSH',
    ocrText: '[FIT SmartOCR] Extracted Output:\nSplunk Trigger Alarm: AUTH_AUTH_FAILURES_10K_IP\nThreat Source IP: 185.220.101.44 (Tor Exit Node)\nTotal Hits: 12,400 per 5 min\nUsername targeted: root, admin, oracle, deployer',
    tool: 'Splunk' as ToolType,
    findings: 'Korelasi alarm SIEM Splunk menangkap upaya intrusi brute-force terdistribusi dari sebuah node keluar Tor. Ratusan percobaan pencocokan kata sandi per detik menargetkan port SSH layanan backend database publik.',
    tags: ['SSH-BruteForce', 'Splunk-Alert', 'Tor-ExitNode', 'SIEM-Correlated'],
    severity: 'Medium' as ReportSeverity
  }
];

export default function IncidentForm({ currentUser, onSubmitReport }: IncidentFormProps) {
  const [toolUsed, setToolUsed] = useState<ToolType>('Wireshark');
  const [findings, setFindings] = useState('');
  const [blockers, setBlockers] = useState('');
  const [severity, setSeverity] = useState<ReportSeverity>('Medium');

  // OCR specific states
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);

  // Submit AI animation overlay
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0); // 0 = Idle, 1 = Parse Token, 2 = AI auto-tagging, 3 = Store
  const [detectedTags, setDetectedTags] = useState<string[]>([]);

  // Time stamp state updated live at loading
  const [currentTimeStamp, setCurrentTimeStamp] = useState('');

  useEffect(() => {
    const updateTime = () => {
      setCurrentTimeStamp(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleOcrSimulation = (templateIndex: number) => {
    setIsOcrProcessing(true);
    setOcrProgress(5);
    setScreenshotName(`screenshot_crime_scene_0${templateIndex + 1}.png`);

    // Smooth progress simulation
    const interval = setInterval(() => {
      setOcrProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          const template = OCR_TEMPLATES[templateIndex];
          setOcrText(template.ocrText);
          setPreviewUrl('https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=300');
          setToolUsed(template.tool);
          setFindings(template.findings);
          setSeverity(template.severity);
          setDetectedTags(template.tags);
          setIsOcrProcessing(false);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  const clearOcrState = () => {
    setScreenshotName(null);
    setOcrText('');
    setPreviewUrl('');
    setOcrProgress(0);
    setDetectedTags([]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findings.trim()) {
      alert('Mohon masukkan deskripsi temuan forensik.');
      return;
    }

    // Launch beautiful auto-tagging step animations
    setIsSubmitting(true);
    setSubmitStep(1); // Menganalisis Konten Laporan

    setTimeout(() => {
      setSubmitStep(2); // Menghasilkan AI Tagging Otomatis
      // If user did not use OCR, extract tags based on text analysis
      if (detectedTags.length === 0) {
        const textToAnalyze = (findings + ' ' + toolUsed).toLowerCase();
        const tagsSet = new Set<string>();

        if (textToAnalyze.includes('wireshark') || textToAnalyze.includes('packet') || textToAnalyze.includes('ip')) tagsSet.add('Network-Artifact');
        if (textToAnalyze.includes('mimikatz') || textToAnalyze.includes('lsass') || textToAnalyze.includes('hash')) tagsSet.add('Credential-Dump');
        if (textToAnalyze.includes('volatility') || textToAnalyze.includes('memori') || textToAnalyze.includes('ram')) tagsSet.add('Memory-Forensics');
        if (textToAnalyze.includes('splunk') || textToAnalyze.includes('siem') || textToAnalyze.includes('log')) tagsSet.add('Log-Correlation');
        if (textToAnalyze.includes('ransomware') || textToAnalyze.includes('crypt')) tagsSet.add('Ransomware');
        if (textToAnalyze.includes('malware') || textToAnalyze.includes('virus')) tagsSet.add('Malware-Analysis');

        if (tagsSet.size === 0) {
          tagsSet.add('Forensic-Audit');
          tagsSet.add(toolUsed);
        }
        setDetectedTags(Array.from(tagsSet));
      }
    }, 1000);

    setTimeout(() => {
      setSubmitStep(3); // Mendaftarkan ke Audit Database
    }, 2200);

    setTimeout(() => {
      // Execute the genuine submission
      const tagsToSubmit = detectedTags.length > 0 ? detectedTags : [toolUsed, 'Audit-Log'];
      onSubmitReport({
        investigatorName: currentUser.name,
        investigatorEmail: currentUser.email,
        toolUsed,
        findings,
        blockers: blockers || 'Tidak ditemukan kendala signifikan.',
        tags: tagsToSubmit,
        status: 'Open',
        severity,
        ocrText: ocrText || undefined,
        screenshotUrl: previewUrl || undefined
      });

      // Clear form states
      setFindings('');
      setBlockers('');
      clearOcrState();
      setIsSubmitting(false);
      setSubmitStep(0);
    }, 3400);
  };

  return (
    <div id="forensic-form-container" className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 relative overflow-hidden">

      {/* Visual background lines */}
      <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/5 to-transparent pointer-events-none rounded-bl-3xl" />

      {/* Header section with Investigator details is highly responsive */}
      <div className="border-b border-slate-100 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full w-fit mb-2 border border-emerald-100 font-mono uppercase tracking-wider">
            <FileBadge className="w-3.5 h-3.5" /> Registrasi Artefak Laporan Baru
          </div>
          <h2 className="text-lg font-bold text-slate-800">Form Laporan Investigasi</h2>
        </div>

        {/* Automatic details badge */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 border-r border-slate-200 pr-3">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Investigator: <strong className="text-slate-800">{currentUser.name}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{currentTimeStamp}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Dropdown Tool Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
              Sorotan Alat Forensik (Tool Used)
            </label>
            <div className="relative">
              <select
                id="tool-select"
                value={toolUsed}
                onChange={(e) => setToolUsed(e.target.value as ToolType)}
                className="w-full pl-3 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all appearance-none cursor-pointer font-sans"
              >
                <option value="Wireshark">Wireshark (Network Traffic Capture)</option>
                <option value="ExifTool">ExifTool (Metadata Extraction)</option>
                <option value="Volatility">Volatility (Memory Dump Analyzer)</option>
                <option value="Splunk">Splunk (SIEM Logging Engine)</option>
                <option value="Lainnya">Lainnya / Manual Entry</option>
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Severity Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
              Tingkat Keparahan Temuan (Severity Status)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Low', 'Medium', 'High', 'Critical'] as ReportSeverity[]).map((sev) => {
                const colors = {
                  Low: 'hover:bg-sky-50 border-sky-200 text-sky-800 peer-checked:bg-sky-100 peer-checked:border-sky-500',
                  Medium: 'hover:bg-amber-50 border-amber-200 text-amber-800 peer-checked:bg-amber-100 peer-checked:border-amber-500',
                  High: 'hover:bg-orange-50 border-orange-200 text-orange-800 peer-checked:bg-orange-100 peer-checked:border-orange-500',
                  Critical: 'hover:bg-rose-50 border-rose-200 text-rose-800 peer-checked:bg-rose-100 peer-checked:border-rose-500',
                };
                return (
                  <label key={sev} className="cursor-pointer">
                    <input
                      type="radio"
                      name="severity"
                      value={sev}
                      checked={severity === sev}
                      onChange={() => setSeverity(sev)}
                      className="peer sr-only"
                    />
                    <div className={`py-2 px-1 text-center font-semibold rounded-xl text-xs border transition-colors ${colors[sev]}`}>
                      {sev}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Smart OCR Screenshot Box - Commented out to focus 100% on AI Executive SitRep & Database Audit Insiden as per user request */}
        {/*
        <div className="border border-dashed border-slate-200 bg-slate-50/50 rounded-2xl p-5 hover:bg-slate-50 transition-all">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 shrink-0">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Screenshot Log & Smart OCR Simulator</h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Unggah tangkapan layar terminal forensik atau pilih template di bawah untuk mensimulasikan ekstraksi OCR teks log instan.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {!screenshotName && !isOcrProcessing && OCR_TEMPLATES.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  id={`ocr-tpl-btn-${idx}`}
                  onClick={() => handleOcrSimulation(idx)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 text-[11px] font-medium rounded-lg text-slate-600 transition-all cursor-pointer shadow-sm hover:shadow-emerald-50"
                >
                  OCR Method {idx + 1}
                </button>
              ))}
              
              {screenshotName && (
                <button
                  type="button"
                  id="clear-ocr-button"
                  onClick={clearOcrState}
                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-medium rounded-lg transition-all border border-rose-100 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Tangkapan Layar
                </button>
              )}
            </div>
          </div>

          {isOcrProcessing && (
            <div className="mt-4 bg-white border border-slate-100 rounded-xl p-4 shadow-inner">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <Cpu className="animate-spin w-3.5 h-3.5" /> Mendeteksi Karakter Teks Forensik...
                </span>
                <span className="font-mono text-emerald-600">{ocrProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-150"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
            </div>
          )}

          {screenshotName && !isOcrProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 col-span-2 shadow-inner relative">
                <span className="absolute top-2.5 right-2.5 text-[9px] uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-mono font-semibold">
                  OCR Extracted Logs
                </span>
                <pre className="text-[11px] font-mono leading-relaxed text-emerald-400 max-h-32 overflow-y-auto whitespace-pre-wrap pt-4">
                  {ocrText}
                </pre>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">File Payload Terikat</span>
                  <div className="text-xs font-medium text-slate-800 mt-1 truncate">{screenshotName}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">Size: 450 KB | format: PNG</div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 p-2 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="font-medium">OCR Parsed & Synced</span>
                </div>
              </div>
            </motion.div>
          )}

          {!screenshotName && !isOcrProcessing && (
            <div
              id="file-dropzone"
              onClick={() => handleOcrSimulation(0)}
              className="border-2 border-dashed border-slate-200 hover:border-emerald-300 rounded-xl p-6 mt-4 text-center cursor-pointer hover:bg-emerald-50/20 transition-all flex flex-col items-center justify-center group"
            >
              <Upload id="upload-icon" className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 group-hover:scale-105 transition-all mb-2" />
              <div className="text-xs font-semibold text-slate-700">Tarik berkas screenshot Anda kemari, atau klik di sini</div>
              <div className="text-[11px] text-slate-400 mt-1">Mendukung format PNG, JPG, dan terekstraksi oleh Smart OCR Engine</div>
            </div>
          )}
        </div>
        */}

        {/* Findings text area */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
            Deskripsi Temuan Forensik (Findings/Evidence)
          </label>
          <textarea
            id="findings-textarea"
            rows={5}
            required
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            placeholder="Tuliskan analisis detil kejadian, rincian alamat IP, pcap signature, indikasi taktik penyerangan, proses manipulasi sistem, dsb. BEBAS tanpa batasan teks..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all text-slate-900"
          />
        </div>

        {/* Blockers Text Area */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
            Hambatan Investigasi & Blockers (Opsional)
          </label>
          <textarea
            id="blockers-textarea"
            rows={2}
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            placeholder="Contoh: Menantikan log audit email dari tim IT pusat, server firewall lokal tidak merekam history log, dll."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all text-slate-900"
          />
        </div>

        {/* Submission button with simulation animation triggers */}
        <button
          id="submit-artifact-button"
          type="submit"
          disabled={isSubmitting}
          className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium text-sm transition-all shadow-md shadow-emerald-600/10 hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          Kirim & Analisis Tag Otomatis AI
        </button>
      </form>

      {/* AI Simulation Overlay Portal */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="w-full max-w-sm flex flex-col items-center">
              {/* Spinner of intelligence */}
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-emerald-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="w-6 h-6 animate-pulse" />
                </div>
              </div>

              <h3 className="text-md font-bold text-slate-900 mb-4 tracking-tight">
                AI Auto-Tagging & Kompilasi Node
              </h3>

              {/* Steps container */}
              <div className="space-y-3 w-full text-left bg-slate-50 border border-slate-100 p-4 rounded-xl">
                <div className="flex items-center gap-2.5 text-xs">
                  <div className={`w-2.5 h-2.5 rounded-full ${submitStep >= 1 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className={`${submitStep === 1 ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                    1. Mengurai muatan temuan forensik...
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-xs">
                  <div className={`w-2.5 h-2.5 rounded-full ${submitStep >= 2 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className={`${submitStep === 2 ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                    2. Merumuskan taksonomi ancaman (AI tagging)...
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-xs">
                  <div className={`w-2.5 h-2.5 rounded-full ${submitStep >= 3 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className={`${submitStep === 3 ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                    3. Berhasil sinkronisasi ke tabel insiden.
                  </span>
                </div>
              </div>

              {/* Mini tag chips appearing on step 2 */}
              {submitStep >= 2 && detectedTags.length > 0 && (
                <div className="mt-4">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block mb-1.5">AIS-Tag Rekomendasi:</span>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {detectedTags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-mono font-semibold rounded-full border border-emerald-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
