import React, { useState } from 'react';
import { Shield, Lock, Search, AlertCircle, Database, HelpCircle } from 'lucide-react';

interface ThreatItem {
  id: string;
  ioc: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  source: string;
}

const THREAT_INTELLIGENCE_DATA: ThreatItem[] = [
  {
    id: 'TRT-992',
    ioc: '198.51.100.12',
    category: 'Command & Control (C2)',
    severity: 'Critical',
    description: 'Koneksi payload keluar yang mencurigakan terdeteksi dari pcap Wireshark.',
    source: 'Wireshark Network Capture'
  },
  {
    id: 'TRT-041',
    ioc: 'e2fc714c3948bfbcdd9ff5f2cb09a3cf',
    category: 'Ransomware',
    severity: 'Critical',
    description: 'Hash MD5 biner berbahaya terdeteksi melalui pemeriksaan dump memori Volatility.',
    source: 'Volatility Process Analysis'
  },
  {
    id: 'TRT-215',
    ioc: 'powershell.exe -nop -w hidden -c "IEX(New-Object Net.WebClient)"',
    category: 'DLL Hijacking',
    severity: 'High',
    description: 'Argumen PowerShell Command Line yang tersembunyi dan terenkripsi.',
    source: 'Splunk Command Audits'
  },
  {
    id: 'TRT-783',
    ioc: 'http://corporate-finance-verify.com/login.php',
    category: 'Phishing',
    severity: 'High',
    description: 'URL pemanenan kredensial meniru domain keuangan internal perusahaan.',
    source: 'ExifTool Metadata extraction'
  },
  {
    id: 'TRT-102',
    ioc: '103.28.148.200',
    category: 'Reconnaissance',
    severity: 'Medium',
    description: 'Pemindaian port anomali secara masif diarahkan ke subnet basis data.',
    source: 'Splunk Alerts'
  },
  {
    id: 'TRT-318',
    ioc: 'svchost.exe di C:\\Users\\Public',
    category: 'Privilege Escalation',
    severity: 'Medium',
    description: 'Proses sistem legal (service host) berjalan di luar direktori sah System32.',
    source: 'Volatility Memory Scan'
  },
  {
    id: 'TRT-409',
    ioc: 'SYSTEM_SERVICE_EXCEPTION (0x0000003B)',
    category: 'Exploitation',
    severity: 'High',
    description: 'Eksploitasi kernel driver tidak sah yang memicu crash memori server.',
    source: 'Core Dump Analysis'
  }
];

export default function ThreatLibraryView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredThreats = THREAT_INTELLIGENCE_DATA.filter((threat) => {
    const matchesSearch =
      threat.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.ioc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' ? true : threat.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...Array.from(new Set(THREAT_INTELLIGENCE_DATA.map((t) => t.category)))];

  return (
    <div id="threat-library-root" className="space-y-6">
      {/* Impeccable Header card with Read-Only Indicator */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-500/10 text-red-600 rounded-2xl shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-800">Global Threat Intelligence Library</h2>
              <span className="bg-red-500 text-white text-[9px] font-mono font-bold tracking-widest px-2.5 py-0.5 rounded border border-red-600/20 uppercase select-none">
                READ-ONLY
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
              Pusat referensi taktis Indicator of Compromise (IoC) dan pengenalan taksonomi serangan regional. 
              Sistem ini terisolasi dan tersinkronisasi dalam mode Silo secara mandiri.
            </p>
          </div>
        </div>

        {/* Dynamic Badge Secure Label */}
        <div className="flex items-center gap-2 text-[10px] font-mono font-bold bg-slate-900 text-slate-200 px-3.5 py-2 rounded-xl border border-slate-800 select-none uppercase shrink-0 w-fit">
          <Lock className="w-3.5 h-3.5 text-red-400" />
          DATABASE LOCKOUT SECURED
        </div>
      </div>

      {/* Database Filters & Live Search */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Natural Search Bar */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="threat-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari Threat ID, alamat IP, hash MD5, atau kategori serangan..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900 font-medium"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2 select-none">
            <span className="text-xs text-slate-500 font-semibold shrink-0">Kategori:</span>
            <select
              id="v-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
            >
              <option value="All">Semua Kategori (All)</option>
              {categories.filter(c => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Intelligence Grid / Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm shadow-slate-100/50">
        <div className="px-6 py-4.5 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2">
          <Database className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-extrabold text-slate-700 tracking-wide uppercase font-mono">
            Threat Intelligence Registry Indicators ({filteredThreats.length} entri ditemukan)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 border-b border-slate-100 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                <th className="py-3 px-6">Threat ID</th>
                <th className="py-3 px-6">Indicator of Compromise (IoC)</th>
                <th className="py-3 px-6">Kategori Ancaman</th>
                <th className="py-3 px-6">Tingkat Kerawanan</th>
                <th className="py-3 px-6">Deskripsi Kasus & Sumber</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80 text-xs text-slate-650">
              {filteredThreats.length > 0 ? (
                filteredThreats.map((threat) => {
                  const severityBadgeColors = {
                    Critical: 'bg-red-50 text-red-800 border-red-100 font-bold',
                    High: 'bg-orange-50 text-orange-800 border-orange-100',
                    Medium: 'bg-amber-50 text-amber-800 border-amber-100',
                    Low: 'bg-sky-50 text-sky-800 border-sky-100',
                  };

                  return (
                    <tr key={threat.id} className="hover:bg-slate-50/20 transition-all">
                      <td className="py-4.5 px-6 font-mono font-extrabold text-emerald-800">
                        {threat.id}
                      </td>
                      <td className="py-4.5 px-6">
                        <div className="font-mono bg-slate-100 text-slate-800 px-3 py-1 rounded-lg border border-slate-200/50 break-words max-w-sm font-semibold select-all">
                          {threat.ioc}
                        </div>
                      </td>
                      <td className="py-4.5 px-6 font-semibold text-slate-700">
                        {threat.category}
                      </td>
                      <td className="py-4.5 px-6">
                        <span className={`px-2.5 py-1 rounded-lg border text-[9px] font-mono tracking-wider uppercase font-extrabold ${severityBadgeColors[threat.severity]}`}>
                          {threat.severity}
                        </span>
                      </td>
                      <td className="py-4.5 px-6 max-w-md">
                        <p className="text-slate-700 font-medium leading-relaxed font-sans">{threat.description}</p>
                        <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                          Terdeteksi via: {threat.source}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 select-none">
                    Tidak ditemukan data ancaman yang cocok dengan filter pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Read-Only Notice block instead of Action Buttons */}
        <div className="bg-slate-50 border-t border-slate-100 p-5 flex flex-col sm:flex-row items-center gap-3 justify-between">
          <div className="flex items-center gap-2.5 text-xs text-slate-500 font-medium">
            <Lock className="w-4 h-4 text-red-500" />
            <span>Database terkunci secara mutlak dalam isolasi regional. Tidak diperkenankan modifikasi data.</span>
          </div>
          <div className="text-[10px] font-mono font-bold bg-slate-200 text-slate-650 px-3 py-1 rounded-md border border-slate-300 uppercase">
            STATUS SECURITY ENFORCED
          </div>
        </div>
      </div>
    </div>
  );
}
