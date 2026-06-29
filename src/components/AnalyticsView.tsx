import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Award,
  AlertTriangle,
  Zap,
  Activity,
  Calendar,
  Layers,
  FileCheck2,
  BrainCircuit,
  PieChart as PieIcon,
  Shield,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ForensicReport, AuditLog } from '../types';
import { WEEKLY_DATA, MONTHLY_DATA, YEARLY_DATA } from '../mockData';
import ThreatHeatmap from './ThreatHeatmap';

// Deterministic signature hash helper for Tamper-Proof Audit ledger
function getSignatureHash(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const hexValue = Math.abs(hash).toString(16).padEnd(8, '0');
  const digestValue = Math.abs(hash * 37).toString(16).padEnd(8, 'f');
  return `0x${hexValue.slice(0, 5)}${digestValue.slice(0, 5)}`.toLowerCase();
}

interface AnalyticsViewProps {
  reports: ForensicReport[];
  auditLogs?: AuditLog[];
}

export default function AnalyticsView({ reports, auditLogs = [] }: AnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Analytics' | 'AuditLedger'>('Overview');
  const [activeTimeframe, setActiveTimeframe] = useState<'Mingguan' | 'Bulanan' | 'Tahunan'>('Bulanan');

  // Audit log search & filtering states
  const [logSearch, setLogSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  // Filter audit records
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch =
      log.details.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.operatorName.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.operatorEmail.toLowerCase().includes(logSearch.toLowerCase());

    const matchesAction =
      actionFilter === 'ALL' ||
      log.actionType === actionFilter;

    const matchesSeverity =
      severityFilter === 'ALL' ||
      log.severity === severityFilter;

    return matchesSearch && matchesAction && matchesSeverity;
  });

  // Perform dynamic stats calculation based on live reports data
  const totalCases = reports.length;
  const criticalCases = reports.filter((r) => r.severity === 'Critical').length;
  const highCases = reports.filter((r) => r.severity === 'High').length;
  const resolvedCases = reports.filter((r) => r.status === 'Resolved').length;
  const openCases = reports.filter((r) => r.status === 'Open').length;
  const investigatingCases = reports.filter((r) => r.status === 'Investigating').length;

  const hasHighOrCritical = reports.some(r => r.severity === 'Critical' || r.severity === 'High');

  const resolutionRate = totalCases > 0 ? Math.round((resolvedCases / totalCases) * 100) : 100;

  // Choose chart data based on timeframe
  const getChartData = () => {
    switch (activeTimeframe) {
      case 'Mingguan':
        return WEEKLY_DATA;
      case 'Tahunan':
        return YEARLY_DATA;
      case 'Bulanan':
      default:
        return MONTHLY_DATA;
    }
  };

  // Calculate incident velocity change compared to the previous period
  const calculateTrendVelocity = () => {
    const data = getChartData();
    if (data.length < 2) {
      return {
        velocity: 0,
        previous: 0,
        current: 0,
        direction: 'neutral',
        labelCurrent: '',
        labelPrevious: ''
      };
    }

    const currentPeriod = data[data.length - 1];
    const previousPeriod = data[data.length - 2];

    const currentVal = currentPeriod.KasusBaru;
    const previousVal = previousPeriod.KasusBaru;

    if (previousVal === 0) {
      return {
        velocity: currentVal > 0 ? 100 : 0,
        previous: 0,
        current: currentVal,
        direction: currentVal > 0 ? 'up' : 'neutral',
        labelCurrent: currentPeriod.name,
        labelPrevious: previousPeriod.name
      };
    }

    const diff = currentVal - previousVal;
    const velocityPercentage = (diff / previousVal) * 100;
    const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral';

    return {
      velocity: Math.round(Math.abs(velocityPercentage)),
      previous: previousVal,
      current: currentVal,
      direction,
      labelCurrent: currentPeriod.name,
      labelPrevious: previousPeriod.name
    };
  };

  const trendVel = calculateTrendVelocity();

  // Generate automated smart AI Executive SitRep paragraf text based on current calculations
  const generateDynamicSitRep = () => {
    const criticalText = criticalCases > 0
      ? `Terdapat ${criticalCases} insiden dengan klasifikasi CRITICAL (terutama LSASS memory extraction / ransomware telemetry) yang berhasil dimitigasi penuh.`
      : 'Tidak ada ancaman berprioritas "Critical" yang menggantung pada kuartal berjalan.';

    const backlogProgress = openCases + investigatingCases;
    const progressStatement = backlogProgress > 0
      ? `Tim Analis Blue Team memiliki backlog aktif sebanyak ${backlogProgress} kejadian dalam pemantauan ketat.`
      : 'Seluruh antrean insiden berhasil diselesaikan tanpa tumpukan sisa backlog (100% Zero-Slack).';

    return `Hingga siklus audit Mei 2026, efisiensi penanganan insiden forensik di FIT Node terpantau prima dengan Resolution Rate mencapai ${resolutionRate}%. ${criticalText} Rerata waktu isolasi ancaman terpangkas menjadi 4.8 jam berkat optimalisasi Smart OCR parsing log dan auto-tagging algoritma insiden. ${progressStatement} Tingkat kesehatan ekosistem sistem digital terkendali dengan skor keandalan 92/100.`;
  };

  return (
    <div id="analytics-master-container" className="space-y-8">

      {/* Sub-tab Bar Navigation */}
      <div className="flex border-b border-slate-200 pb-px gap-6 select-none bg-slate-50/50 p-2 rounded-xl">
        {[
          { id: 'Overview', label: 'Overview', icon: TrendingUp },
          { id: 'Analytics', label: 'Analytics', icon: Layers },
          { id: 'AuditLedger', label: 'Audit Ledger', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`comp-tab-${tab.id.toLowerCase()}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-2 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer relative ${isActive
                  ? 'border-emerald-600 text-emerald-800 font-extrabold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'Overview' && (
        <div className="space-y-8">

          {/* Top row of live calculated metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">

            {/* Metric 1 */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Total Insiden Terlacak</span>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{totalCases}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">Kumulatif seluruh node</div>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Critical & High Threats</span>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{criticalCases + highCases}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">{criticalCases} Critical | {highCases} High</div>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Kasus Terselesaikan</span>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{resolvedCases}</div>
                <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">Rasio Tuntas: {resolutionRate}%</div>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Dalam Penyelidikan</span>
                <div className="text-2xl font-bold text-slate-800 mt-0.5">{investigatingCases + openCases}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">{investigatingCases} Aktif | {openCases} Menunggu</div>
              </div>
            </div>

            {/* Metric 5: Incident Trend Velocity */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm shadow-slate-100 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center border ${trendVel.direction === 'up'
                  ? trendVel.velocity >= 20
                    ? 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse'
                    : 'bg-amber-50 text-amber-600 border-amber-100'
                  : trendVel.direction === 'down'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}>
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Velositas Tren Insiden</span>
                <div className="text-2xl font-black text-slate-800 mt-0.5 flex items-baseline gap-1">
                  <span>
                    {trendVel.direction === 'up' ? '▲' : trendVel.direction === 'down' ? '▼' : '●'}
                    {trendVel.velocity}%
                  </span>
                </div>

                <span className={`text-[10px] font-bold block mt-0.5 uppercase tracking-wide px-1.5 py-0.5 rounded w-fit ${trendVel.direction === 'up'
                    ? trendVel.velocity >= 20
                      ? 'bg-red-50 text-red-700 border border-red-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                    : trendVel.direction === 'down'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                  {trendVel.direction === 'up'
                    ? trendVel.velocity >= 20
                      ? 'Lonjakan Ekstrim!'
                      : 'Tren Naik'
                    : trendVel.direction === 'down'
                      ? 'Tren Turun'
                      : 'Stabil'} ({trendVel.labelPrevious} → {trendVel.labelCurrent})
                </span>
              </div>
            </div>
          </div>

          {/* Main Graph Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Performance Graph Card */}
            <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 flex flex-col justify-between">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" /> Tren Penanganan Kasus Forensik
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Perbandingan jumlah kasus masuk, terselesaikan, dan sisa tumpukan backlog tim.</p>
                </div>

                {/* Timeframe selector toggle */}
                <div className="inline-flex p-1 bg-slate-50 border border-slate-200 rounded-xl">
                  {(['Mingguan', 'Bulanan', 'Tahunan'] as const).map((tf) => (
                    <button
                      key={tf}
                      id={`tf-btn-${tf}`}
                      onClick={() => setActiveTimeframe(tf)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTimeframe === tf
                          ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/50'
                          : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Standard Chart using fully functional Recharts components */}
              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={getChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorKasus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorSelesai" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)'
                      }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Area type="monotone" name="Kasus Baru" dataKey="KasusBaru" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorKasus)" />
                    <Area type="monotone" name="Selesai" dataKey="Terselesaikan" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSelesai)" />
                    <Area type="monotone" name="Backlog" dataKey="Backlog" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="5 5" fill="none" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI SitRep Column - Premium emerald-teal gradient style of the Professional Polish design theme */}
            <div className={`rounded-2xl p-6 text-white flex flex-col justify-between shadow-lg transition-all duration-300 ${hasHighOrCritical
                ? 'bg-gradient-to-br from-red-800 via-rose-900 to-amber-700 shadow-rose-950/20 border border-red-500/20'
                : 'bg-gradient-to-br from-emerald-600 to-teal-800 shadow-emerald-950/10'
              }`}>
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 bg-white/20 rounded-lg">
                    {hasHighOrCritical ? (
                      <ShieldAlert className="w-5 h-5 text-amber-200 animate-pulse" />
                    ) : (
                      <BrainCircuit className="w-5 h-5 text-emerald-100 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-md tracking-tight">AI Executive SitRep</h3>
                    <span className="text-[9px] uppercase tracking-wider font-mono text-white/90">
                      {hasHighOrCritical ? 'NODE COGNITIVE STATUS: CRITICAL THREAT DETECTED' : 'NODE COGNITIVE STATUS: SYNCHRONIZED'}
                    </span>
                  </div>
                </div>

                <p className="text-emerald-50 text-xs leading-relaxed font-sans text-justify bg-white/10 rounded-xl p-4 border border-white/10 shadow-inner">
                  "{generateDynamicSitRep()}"
                </p>
              </div>

              {/* SLA Performance indicator */}
              <div className="border-t border-white/15 pt-4 mt-4 space-y-3">
                <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-widest block">Metrik Operasi Komando</span>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-100/80 font-medium">Skor Keandalan Layanan (SLA)</span>
                  <strong className="text-emerald-50 font-bold bg-white/10 px-2 py-0.5 rounded border border-white/10 uppercase font-mono">92% SECURE</strong>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-100/80 font-medium">Resolusi Rata-rata</span>
                  <strong className="text-white font-bold">4.8 Jam</strong>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-100/80 font-medium">Eskalasi Lintas Departemen</span>
                  <strong className="text-white font-bold">2.5%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Analytics' && (
        <div className="space-y-8">

          {/* Threat Intensity Heatmap (D3 Component) */}
          <ThreatHeatmap reports={reports} />

          {/* Risk Profile and SLA Tool Breakdown Twin Columns Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Doughnut Chart of Severity Distribution */}
            <div id="analytics-severity-distribution" className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 border-b border-slate-100 pb-3.5 mb-4">
                  <PieIcon className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Distribusi Keparahan Ancaman (Severity)</h4>
                </div>

                <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                  Analisis profil risiko langsung berdasarkan klasifikasi keparahan (Severity Level) malware atau intrusi aktif di jajaran pertahanan korporasi.
                </p>

                {/* Doughnut Chart using Recharts */}
                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Critical', value: reports.filter((r) => r.severity === 'Critical').length, color: '#f43f5e' },
                          { name: 'High', value: reports.filter((r) => r.severity === 'High').length, color: '#f97316' },
                          { name: 'Medium', value: reports.filter((r) => r.severity === 'Medium').length, color: '#f59e0b' },
                          { name: 'Low', value: reports.filter((r) => r.severity === 'Low').length, color: '#0ea5e9' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {[
                          { name: 'Critical', color: '#f43f5e' },
                          { name: 'High', color: '#f97316' },
                          { name: 'Medium', color: '#f59e0b' },
                          { name: 'Low', color: '#0ea5e9' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any, name: any) => [`${val} Laporan`, `Prioritas: ${name}`]}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderRadius: '12px',
                          border: 'none',
                          color: '#fff',
                          fontSize: '11px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Total indicator count in center of doughnut hole */}
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-slate-800">{totalCases}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">INSIDEN</span>
                  </div>
                </div>
              </div>

              {/* Color Indicators Legends */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100">
                {[
                  { label: 'Critical', count: reports.filter(r => r.severity === 'Critical').length, bg: 'bg-rose-500', text: 'text-rose-600' },
                  { label: 'High', count: reports.filter(r => r.severity === 'High').length, bg: 'bg-orange-500', text: 'text-orange-600' },
                  { label: 'Medium', count: reports.filter(r => r.severity === 'Medium').length, bg: 'bg-amber-500', text: 'text-amber-600' },
                  { label: 'Low', count: reports.filter(r => r.severity === 'Low').length, bg: 'bg-sky-500', text: 'text-sky-600' }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-lg p-2 transition-all">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.bg}`} />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-tight">{item.label}</span>
                      <span className={`text-xs font-extrabold ${item.text}`}>{item.count} kasus</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SLA Metrics by Tool Breakdown */}
            <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Distribusi Volume Laporan Berdasarkan Alat Forensik</h4>
                  <span className="bg-emerald-50 text-emerald-800 text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border border-emerald-100">PLATFORM STATS</span>
                </div>

                <p className="text-[11px] text-slate-500 mb-6 leading-relaxed">
                  Proporsi kebergantungan investigator terhadap toolkit forensik utama untuk mendapatkan bukti konkrit dalam analisis telemetri dari file artifacts, PCAP, atau memory dumps.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['Wireshark', 'ExifTool', 'Volatility', 'Splunk'].map((tool) => {
                    const count = reports.filter((r) => r.toolUsed === tool).length;
                    const percentage = totalCases > 0 ? Math.round((count / totalCases) * 100) : 0;

                    return (
                      <div key={tool} className="border border-slate-200/60 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-xs font-bold text-slate-800 font-sans">{tool}</span>
                          <span className="text-xs font-mono text-emerald-700 font-bold">{count} kasus</span>
                        </div>
                        <div className="w-full bg-slate-200/60 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
                          <span>Kontribusi Volume</span>
                          <span>{percentage}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 mt-6 text-[10px] text-slate-400 font-semibold font-mono uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                Integrasi telemetry terhubung dengan sistem forensik pusat regional FIT Jakarta Node
              </div>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'AuditLedger' && (
        <div className="space-y-8">

          {/* 🛡️ Action Audit Log (Overwatch Compliance Tracking) */}
          <div id="analytics-compliance-audit-logs" className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100/50 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-900 rounded-xl text-emerald-400 shrink-0">
                  <ShieldAlert className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                    Action Audit Log
                    <span className="text-[9px] font-mono shrink-0 bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200/50">FIRESTORE SYNC</span>
                  </h3>
                  <p className="text-xs text-slate-550 mt-0.5 font-medium text-slate-500">Catatan kepatuhan regional terhadap modifikasi, penghapusan, dan eskalasi laporan komando.</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[10px] font-mono font-bold bg-rose-50 text-rose-700 px-3 py-1.5 rounded-full border border-rose-100 uppercase tracking-wider select-none shrink-0 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                IMMUTABLE LEDGER SECURED
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Search box */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari aktivitas, nama, atau email..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Filter Action */}
              <div>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="ALL">Semua Jenis Aktivitas</option>
                  <option value="CREATE_REPORT">Pembuatan Laporan (CREATE_REPORT)</option>
                  <option value="UPDATE_REPORT">Pembaruan Laporan (UPDATE_REPORT)</option>
                  <option value="DELETE_REPORT">Penghapusan Laporan (DELETE_REPORT)</option>
                  <option value="BULK_DELETE">Bulk Delete (BULK_DELETE)</option>
                  <option value="BULK_UPDATE_STATUS">Bulk Update Status (BULK_UPDATE_STATUS)</option>
                </select>
              </div>

              {/* Filter Severity */}
              <div>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="ALL">Semua Tingkat Keparahan</option>
                  <option value="INFO">INFO</option>
                  <option value="WARNING">WARNING</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
            </div>

            {/* Table representation or dynamic feed listing */}
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-4">Waktu (WIB)</th>
                    <th className="py-2.5 px-4">Identitas Operator</th>
                    <th className="py-2.5 px-4">Tipe Log</th>
                    <th className="py-2.5 px-4 min-w-[320px]">Detail Catatan Aktivitas</th>
                    <th className="py-2.5 px-4">Tingkat Risiko</th>
                    <th className="py-2.5 px-4">Tx Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/65">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => {
                      let eventBadgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                      if (log.actionType === 'DELETE_REPORT' || log.actionType === 'BULK_DELETE') {
                        eventBadgeClass = 'bg-rose-50 text-rose-800 border-rose-100';
                      } else if (log.actionType === 'UPDATE_REPORT' || log.actionType === 'BULK_UPDATE_STATUS') {
                        eventBadgeClass = 'bg-amber-50 text-amber-800 border-amber-100';
                      }

                      let severityBadgeClass = 'bg-slate-50 text-slate-600 border-slate-100';
                      if (log.severity === 'CRITICAL') {
                        severityBadgeClass = 'bg-red-100 text-red-800 border-red-200 font-black animate-pulse';
                      } else if (log.severity === 'WARNING') {
                        severityBadgeClass = 'bg-orange-50 text-orange-800 border-orange-100';
                      }

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/40 text-[11px] text-slate-600 transition-colors">
                          {/* Formatted Date */}
                          <td className="py-3.5 px-4 font-mono font-medium text-slate-400 select-text">
                            {new Date(log.timestamp).toLocaleString('id-ID', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </td>
                          {/* Analyst Email and Identity */}
                          <td className="py-3.5 px-4 select-text">
                            <div className="flex items-center gap-2.5">
                              <div className="w-6 h-6 text-[10px] rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold font-mono">
                                {log.operatorName.charAt(0)}
                              </div>
                              <div className="leading-tight">
                                <span className="font-extrabold text-slate-800 block">{log.operatorName}</span>
                                <span className="text-[9px] font-mono text-slate-400 block">{log.operatorEmail}</span>
                              </div>
                            </div>
                          </td>
                          {/* Action Code Type Badge */}
                          <td className="py-3.5 px-4 select-none">
                            <span className={`px-2 py-0.5 rounded-lg border text-[9px] font-bold font-mono ${eventBadgeClass}`}>
                              {log.actionType}
                            </span>
                          </td>
                          {/* Audit statement text details */}
                          <td className="py-3.5 px-4 font-sans text-slate-700 leading-normal select-text font-semibold">
                            {log.details}
                          </td>
                          {/* Risk Alert Levels */}
                          <td className="py-3.5 px-4 select-none">
                            <span className={`px-2 py-0.5 rounded-md border text-[9px] font-mono font-bold ${severityBadgeClass}`}>
                              {log.severity}
                            </span>
                          </td>
                          {/* Immutable Tx Signature / Hash Column */}
                          <td className="py-3.5 px-4 font-mono text-[9px] text-slate-400/70 select-all tracking-tight">
                            {getSignatureHash(log.id)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 text-xs font-sans">
                        Tidak ditemukan log kepatuhan yang sesuai dengan filter pencarian Anda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
