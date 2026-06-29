import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Calendar,
  Trash2,
  Edit2,
  AlertCircle,
  FileText,
  Filter,
  Check,
  X,
  Lock,
  Tag,
  Activity,
  Archive,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { ForensicReport, WhitelistUser, ToolType, ReportSeverity, ReportStatus } from '../types';

interface IncidentWorkspaceProps {
  currentUser: WhitelistUser;
  reports: ForensicReport[];
  onDeleteReport: (id: string) => void;
  onUpdateReport: (updated: ForensicReport) => void;
  onBulkDeleteReports: (ids: string[]) => void;
  onBulkUpdateStatus: (ids: string[], status: ReportStatus) => void;
  onOpenPlaybook: (id: string) => void;
}

export default function IncidentWorkspace({
  currentUser,
  reports,
  onDeleteReport,
  onUpdateReport,
  onBulkDeleteReports,
  onBulkUpdateStatus,
  onOpenPlaybook
}: IncidentWorkspaceProps) {
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((expId) => expId !== id) : [...prev, id]
    );
  };
  const [dateFilter, setDateFilter] = useState('');
  const [editingReport, setEditingReport] = useState<ForensicReport | null>(null);

  // Edit states
  const [editFindings, setEditFindings] = useState('');
  const [editBlockers, setEditBlockers] = useState('');
  const [editTool, setEditTool] = useState<ToolType>('Wireshark');
  const [editSeverity, setEditSeverity] = useState<ReportSeverity>('Medium');
  const [editStatus, setEditStatus] = useState<ReportStatus>('Open');

  // Filter conditions
  const [selectedToolFilter, setSelectedToolFilter] = useState<string>('All');
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<string>('All');

  // Sorting states
  const [sortBy, setSortBy] = useState<'Timestamp' | 'Severity' | 'Status'>('Timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

  // Search logic
  const filteredReports = reports.filter((rep) => {
    // 1. Search Query Match
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      rep.caseId.toLowerCase().includes(query) ||
      rep.findings.toLowerCase().includes(query) ||
      rep.blockers.toLowerCase().includes(query) ||
      rep.investigatorName.toLowerCase().includes(query) ||
      rep.toolUsed.toLowerCase().includes(query) ||
      rep.tags.some((tag) => tag.toLowerCase().includes(query));

    // 2. Date Picker Match (Check if reports date matches selected date)
    const matchesDate = dateFilter
      ? rep.timestamp.startsWith(dateFilter)
      : true;

    // 3. Tool category match
    const matchesTool =
      selectedToolFilter === 'All' ? true : rep.toolUsed === selectedToolFilter;

    // 4. Severity category match
    const matchesSeverity =
      selectedSeverityFilter === 'All'
        ? true
        : rep.severity === selectedSeverityFilter;

    return matchesSearch && matchesDate && matchesTool && matchesSeverity;
  });

  // Sort logic
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'Timestamp') {
      const dateA = new Date(a.timestamp).getTime();
      const dateB = new Date(b.timestamp).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    }

    if (sortBy === 'Severity') {
      const severityRank = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
      const rankA = severityRank[a.severity] || 0;
      const rankB = severityRank[b.severity] || 0;
      return sortOrder === 'desc' ? rankB - rankA : rankA - rankB;
    }

    if (sortBy === 'Status') {
      const statusRank = { 'Open': 1, 'Investigating': 2, 'Resolved': 3 };
      const rankA = statusRank[a.status] || 0;
      const rankB = statusRank[b.status] || 0;
      return sortOrder === 'desc' ? rankB - rankA : rankA - rankB;
    }

    return 0;
  });

  const checkHasPermission = (report: ForensicReport) => {
    // Current user can edit/delete if they are owner OR if they are the admin@forensic.com
    return (
      currentUser.email === 'admin@forensic.com' ||
      report.investigatorEmail === currentUser.email
    );
  };

  const handleStartEdit = (rep: ForensicReport) => {
    if (!checkHasPermission(rep)) {
      alert(`Otorisasi Terbatas: Hanya investigator pemilik (${rep.investigatorEmail}) atau Administrator yang dapat memodifikasi laporan ini.`);
      return;
    }
    setEditingReport(rep);
    setEditFindings(rep.findings);
    setEditBlockers(rep.blockers);
    setEditTool(rep.toolUsed);
    setEditSeverity(rep.severity);
    setEditStatus(rep.status);
  };

  const handleSaveEdit = () => {
    if (!editingReport) return;
    if (!editFindings.trim()) {
      alert('Deskripsi temuan tidak boleh kosong.');
      return;
    }

    onUpdateReport({
      ...editingReport,
      findings: editFindings,
      blockers: editBlockers,
      toolUsed: editTool,
      severity: editSeverity,
      status: editStatus
    });

    setEditingReport(null);
  };

  const handleQuickStatusUpdate = (rep: ForensicReport, newStatus: ReportStatus) => {
    onUpdateReport({
      ...rep,
      status: newStatus
    });
  };

  const handleDeleteWithCheck = (rep: ForensicReport) => {
    if (!checkHasPermission(rep)) {
      alert(`Akses Ditolak: Laporan ${rep.caseId} diarsipkan oleh ${rep.investigatorName}. Anda tidak berwenang menghapus dokumen ini.`);
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus laporan investigasi ${rep.caseId}? Tindakan ini bersifat permanen.`)) {
      onDeleteReport(rep.id);
    }
  };

  const handleBulkStatusUpdateAction = (status: ReportStatus) => {
    const targetReports = reports.filter(r => selectedReportIds.includes(r.id));
    const allowedReports = targetReports.filter(checkHasPermission);
    const forbiddenCount = targetReports.length - allowedReports.length;

    if (allowedReports.length === 0) {
      alert(`Otorisasi Ditolak: Anda tidak memiliki wewenang untuk mengubah status laporan yang dipilih.`);
      return;
    }

    if (forbiddenCount > 0) {
      alert(`Pemberitahuan: ${forbiddenCount} laporan terpilih milik analis siber lain dilewati dari pembaruan status.`);
    }

    onBulkUpdateStatus(allowedReports.map(r => r.id), status);
    setSelectedReportIds([]);
  };

  const handleBulkDeleteAction = () => {
    const targetReports = reports.filter(r => selectedReportIds.includes(r.id));
    const allowedReports = targetReports.filter(checkHasPermission);
    const forbiddenCount = targetReports.length - allowedReports.length;

    if (allowedReports.length === 0) {
      alert(`Otorisasi Ditolak: Anda tidak memiliki wewenang untuk menghapus laporan yang dipilih.`);
      return;
    }

    let msg = `Apakah Anda yakin ingin menghapus ${allowedReports.length} laporan insiden terpilih secara permanen?`;
    if (forbiddenCount > 0) {
      msg += `\n(${forbiddenCount} laporan milik analis siber lain akan dilewati karena keterbatasan otorisasi).`;
    }

    if (confirm(msg)) {
      onBulkDeleteReports(allowedReports.map(r => r.id));
      setSelectedReportIds([]);
    }
  };

  return (
    <div id="workspace-layout-root" className="space-y-6">

      {/* Unified Action Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-100">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-25 bg-white rounded-t-2xl">

          {/* KIRI: Title & Select All Checkbox */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-black text-slate-800 tracking-tight font-sans">
                Database Audit Insiden <span className="text-slate-400 font-normal">({sortedReports.length} temuan)</span>
              </h3>
            </div>

            {sortedReports.length > 0 && (
              <div className="flex items-center gap-1.5 ml-1 border-l border-slate-200 pl-3">
                <input
                  type="checkbox"
                  id="select-all-checkbox"
                  checked={sortedReports.length > 0 && sortedReports.every(r => selectedReportIds.includes(r.id))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedReportIds(sortedReports.map(r => r.id));
                    } else {
                      setSelectedReportIds([]);
                    }
                  }}
                  className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500/20 border-slate-300 cursor-pointer"
                />
                <label htmlFor="select-all-checkbox" className="text-[10px] font-bold text-slate-500 uppercase font-mono tracking-wider cursor-pointer select-none">
                  Pilih Semua
                </label>
              </div>
            )}
          </div>

          {/* TENGAH: Sleek Search Bar */}
          <div className="relative flex-1 max-w-md w-full">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="toolbar-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari malware, PCAP, IP, analis, atau tag..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-900"
            />
          </div>

          {/* KANAN: Popover Filters & Sorting Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end">

            {/* Filter Trigger & Popover Dropdown */}
            <div className="relative">
              <button
                id="toolbar-filter-trigger"
                onClick={() => {
                  setIsFilterDropdownOpen(!isFilterDropdownOpen);
                  setIsSortDropdownOpen(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer select-none ${isFilterDropdownOpen || dateFilter || selectedToolFilter !== 'All' || selectedSeverityFilter !== 'All'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filter</span>
                {(dateFilter || selectedToolFilter !== 'All' || selectedSeverityFilter !== 'All') && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${isFilterDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isFilterDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsFilterDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 space-y-4 z-40 text-left">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tanggal</span>
                      <div className="relative">
                        <input
                          type="date"
                          value={dateFilter}
                          onChange={(e) => setDateFilter(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                        />
                        <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Alat Forensik</span>
                      <select
                        value={selectedToolFilter}
                        onChange={(e) => setSelectedToolFilter(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      >
                        <option value="All">Semua Alat (All Tools)</option>
                        <option value="Wireshark">Wireshark</option>
                        <option value="ExifTool">ExifTool</option>
                        <option value="Volatility">Volatility</option>
                        <option value="Splunk">Splunk</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tingkat Keparahan</span>
                      <select
                        value={selectedSeverityFilter}
                        onChange={(e) => setSelectedSeverityFilter(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      >
                        <option value="All">Semua Keparahan (All Severity)</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>

                    {(searchTerm || dateFilter || selectedToolFilter !== 'All' || selectedSeverityFilter !== 'All') && (
                      <button
                        id="dropdown-reset-btn"
                        onClick={() => {
                          setSearchTerm('');
                          setDateFilter('');
                          setSelectedToolFilter('All');
                          setSelectedSeverityFilter('All');
                        }}
                        className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Bersihkan Filter
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Sort Trigger & Popover Dropdown */}
            <div className="relative">
              <button
                id="toolbar-sort-trigger"
                onClick={() => {
                  setIsSortDropdownOpen(!isSortDropdownOpen);
                  setIsFilterDropdownOpen(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer select-none ${isSortDropdownOpen
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
              >
                <Activity className="w-3.5 h-3.5 text-slate-500" />
                <span>Urutkan: <strong className="text-emerald-700">{sortBy === 'Timestamp' ? 'Tanggal' : sortBy === 'Severity' ? 'Keparahan' : 'Status'}</strong></span>
                <span className="text-[9px] text-emerald-600 font-black">{sortOrder === 'desc' ? '▼' : '▲'}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSortDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsSortDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 shadow-xl rounded-2xl p-1.5 z-40 text-left space-y-0.5">
                    {(['Timestamp', 'Severity', 'Status'] as const).map((opt) => {
                      const isActive = sortBy === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => {
                            if (sortBy === opt) {
                              setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                            } else {
                              setSortBy(opt);
                              setSortOrder('desc');
                            }
                          }}
                          className={`w-full px-3 py-2 text-xs font-medium rounded-lg transition-all flex items-center justify-between cursor-pointer ${isActive
                              ? 'bg-emerald-50 text-emerald-800 font-bold'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                          <span>{opt === 'Timestamp' ? 'Tanggal' : opt === 'Severity' ? 'Keparahan' : 'Status'}</span>
                          <div className="flex items-center gap-1">
                            {isActive && (
                              <>
                                <span className="text-[10px] font-mono text-emerald-600/80">
                                  {sortOrder === 'desc' ? '▼' : '▲'}
                                </span>
                                <Check className="w-3.5 h-3.5 text-emerald-600 animate-scale" />
                              </>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {sortedReports.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
              <Archive className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Tidak ada artefak yang cocok</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Coba sesuaikan istilah pencarian Anda, hapus date filter, atau pilih kategori alat forensik lainnya.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedReports.map((rep) => {
              const isOwner = checkHasPermission(rep);

              const severityStyles = {
                Low: 'bg-sky-50 text-sky-800 border-sky-100',
                Medium: 'bg-amber-50 text-amber-800 border-amber-100',
                High: 'bg-orange-50 text-orange-800 border-orange-100',
                Critical: 'bg-rose-50 text-rose-800 border-rose-100 animate-pulse',
              };

              const statusStyles = {
                Open: 'bg-slate-100 text-slate-700',
                Investigating: 'bg-emerald-50 text-emerald-800 border-emerald-100',
                Resolved: 'bg-indigo-50 text-indigo-800 border-indigo-100',
              };

              const isSelected = selectedReportIds.includes(rep.id);
              const isExpanded = expandedIds.includes(rep.id);

              return (
                <div
                  key={rep.id}
                  id={`incident-row-${rep.id}`}
                  className={`p-6 hover:bg-slate-50/50 transition-all flex flex-row items-start gap-4 ${isSelected ? 'bg-emerald-50/10' : ''
                    }`}
                >
                  {/* Row Select Checkbox */}
                  <div className="pt-1.5 select-none shrink-0" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      id={`select-checkbox-${rep.id}`}
                      checked={isSelected}
                      onChange={() => {
                        setSelectedReportIds(prev =>
                          prev.includes(rep.id)
                            ? prev.filter(id => id !== rep.id)
                            : [...prev, rep.id]
                        );
                      }}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500/20 border-slate-300 cursor-pointer transition-all"
                    />
                  </div>

                  {/* Wrapped Content Row */}
                  <div className="flex-1 min-w-0">
                    {/* Header Bar Area (Always Visible) */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100">
                          {rep.caseId}
                        </span>

                        <span className="text-xs font-semibold text-slate-400 font-mono">
                          {new Date(rep.timestamp).toLocaleDateString('id-ID', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>

                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${severityStyles[rep.severity]}`}>
                          Severity: {rep.severity}
                        </span>

                        <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 font-sans">
                          <span className="text-slate-400 font-normal">Tool:</span>
                          <span className="bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded font-mono text-xs font-bold">
                            {rep.toolUsed}
                          </span>
                        </div>
                      </div>

                      {/* Accordion Expand Trigger */}
                      <button
                        onClick={() => toggleExpand(rep.id)}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 cursor-pointer select-none bg-emerald-50 hover:bg-emerald-100/80 px-3 py-1.5 rounded-xl border border-emerald-200/50 transition-colors shrink-0"
                      >
                        {isExpanded ? (
                          <>Sembunyikan <ChevronUp className="w-3.5 h-3.5" /></>
                        ) : (
                          <>Lihat Detail <ChevronDown className="w-3.5 h-3.5" /></>
                        )}
                      </button>
                    </div>

                    {/* Collapsible Area Opener */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-5 pt-5 border-t border-slate-100 space-y-5">
                            {/* Interactive Quick Status Toggle Section & Metadata */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block font-mono">
                                    Status Saat Ini:
                                  </span>
                                  <span className={`text-[10px] uppercase tracking-wider font-semibold border border-slate-200 px-2 py-0.5 rounded ${statusStyles[rep.status]}`}>
                                    {rep.status}
                                  </span>
                                </div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block font-mono">
                                  Transisi Cepat Status Kasus:
                                </span>
                                <div className="flex items-center gap-1 bg-slate-100 border border-slate-200/50 p-0.5 rounded-lg select-none w-fit">
                                  {(['Open', 'Investigating', 'Resolved'] as const).map((st) => {
                                    const isActive = rep.status === st;
                                    const activeStyles = {
                                      Open: 'bg-amber-500 text-white shadow-xs font-bold ring-1 ring-amber-400/20',
                                      Investigating: 'bg-emerald-600 text-white shadow-xs font-bold ring-1 ring-emerald-500/20',
                                      Resolved: 'bg-indigo-600 text-white shadow-xs font-bold ring-1 ring-indigo-500/20'
                                    };

                                    return (
                                      <button
                                        key={st}
                                        id={`quick-status-${st.toLowerCase()}-${rep.id}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (!isOwner) {
                                            alert(`Otorisasi Terbatas: Hanya investigator pemilik (${rep.investigatorEmail}) atau Administrator yang dapat memodifikasi status laporan ini.`);
                                            return;
                                          }
                                          handleQuickStatusUpdate(rep, st);
                                        }}
                                        className={`px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider transition-all font-mono font-extrabold cursor-pointer ${isActive
                                            ? activeStyles[st]
                                            : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
                                          } md:opacity-100 ${!isOwner ? 'opacity-70' : ''}`}
                                        title={isOwner ? `Ubah status ke ${st}` : `Otorisasi Terbatas: Laporan milik ${rep.investigatorEmail}`}
                                      >
                                        {st}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* Status Life-cycle Transition Flow Progress Bar */}
                            <div className="py-3 px-4 bg-slate-50/70 border border-slate-200/60 rounded-xl max-w-md my-4 select-none">
                              <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-2.5 flex items-center gap-1.5 font-mono">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Siklus Kasus & Alur Transisi
                              </div>
                              <div className="relative flex items-center justify-between mt-1 px-3">
                                {/* Background Base Line & Wrapped Progress Line to prevent offside layout */}
                                <div className="absolute left-6 right-6 top-[11px] h-0.5 bg-slate-200 rounded-full overflow-hidden">
                                  {/* Filled Progress Segment Line */}
                                  <div
                                    className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                                    style={{
                                      width: rep.status === 'Open' ? '0%' : rep.status === 'Investigating' ? '50%' : '100%'
                                    }}
                                  />
                                </div>

                                {/* Steps mapping details */}
                                {[
                                  { label: 'Open', title: 'Open', activeStyle: 'bg-amber-500 text-white ring-amber-100' },
                                  { label: 'Investigating', title: 'Investigating', activeStyle: 'bg-emerald-600 text-white ring-emerald-100' },
                                  { label: 'Resolved', title: 'Resolved', activeStyle: 'bg-indigo-600 text-white ring-indigo-150' }
                                ].map((step, idx) => {
                                  const statusOrder = ['Open', 'Investigating', 'Resolved'];
                                  const currentIdx = statusOrder.indexOf(rep.status);
                                  const isCompleted = currentIdx > idx;
                                  const isActive = currentIdx === idx;

                                  return (
                                    <div key={step.label} className="relative z-10 flex flex-col items-center">
                                      {/* Step Node Dot */}
                                      <div
                                        className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-all duration-300 ring-4 ${isCompleted
                                            ? 'bg-emerald-600 text-white ring-emerald-50'
                                            : isActive
                                              ? step.activeStyle
                                              : 'bg-white text-slate-400 border border-slate-200 ring-transparent shadow-xs'
                                          }`}
                                      >
                                        {isCompleted ? (
                                          <Check className="w-3 h-3" strokeWidth={3} />
                                        ) : (
                                          idx + 1
                                        )}
                                      </div>

                                      {/* Descriptive Step Title */}
                                      <span
                                        className={`text-[10px] font-bold mt-1 rounded-sm px-1 ${isActive
                                            ? 'text-slate-800'
                                            : isCompleted
                                              ? 'text-emerald-700/90'
                                              : 'text-slate-400 font-medium'
                                          }`}
                                      >
                                        {step.title}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Findings & Blockers description box */}
                            <div className="space-y-1.5">
                              <p className="text-slate-700 text-xs leading-relaxed font-sans whitespace-pre-wrap">
                                {rep.findings}
                              </p>
                              {rep.blockers && rep.blockers !== 'Tidak ditemukan kendala signifikan.' && (
                                <div className="mt-2 bg-amber-50/50 border border-amber-100 rounded-lg p-3 text-xs flex gap-2 text-amber-900 leading-relaxed font-sans">
                                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                  <div>
                                    <strong className="font-semibold block text-slate-800">Investigator Blockers:</strong>
                                    {rep.blockers}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Screenshot OCR Attached indicator */}
                            {rep.ocrText && (
                              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 max-w-2xl">
                                <div className="flex items-center gap-1 px-1.5 py-0.5 w-fit rounded bg-emerald-950 text-emerald-400 font-mono text-[9px] font-semibold mb-2">
                                  <FileText className="w-3 h-3" /> OCR EXTRACTED TEXT
                                </div>
                                <pre className="text-[10px] font-mono whitespace-pre-wrap text-emerald-400 max-h-24 overflow-y-auto leading-normal">
                                  {rep.ocrText}
                                </pre>
                              </div>
                            )}

                            {/* Simulated Tags */}
                            {rep.tags && rep.tags.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <Tag className="w-3.5 h-3.5 text-slate-400" />
                                {rep.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="bg-slate-50 text-slate-600 hover:text-slate-800 px-2 py-0.5 rounded border border-slate-200/60 font-mono text-[10px] transition-colors"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Metadata authorship */}
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                              <span>Dibuat oleh:</span>
                              <strong className="text-slate-700">{rep.investigatorName}</strong>
                              <span className="text-slate-300">|</span>
                              <span>{rep.investigatorEmail}</span>
                              {isOwner ? (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono text-[9px] px-1.5 py-0.2 rounded ml-1 font-semibold flex items-center gap-0.5">
                                  Pemilik Dokumen (Hak Akses Penuh)
                                </span>
                              ) : (
                                <span className="bg-slate-100 text-slate-500 font-mono text-[9px] px-1.5 py-0.2 rounded ml-1 flex items-center gap-0.5">
                                  <Lock className="w-2.5 h-2.5" /> Read-Only Node
                                </span>
                              )}
                            </div>

                            {/* Right block: Action buttons (restricted by owner rights) */}
                            <div className="flex flex-row flex-wrap items-center justify-end gap-2.5 w-full border-t border-slate-100 pt-4 mt-2">
                              <button
                                id={`playbook-report-btn-${rep.id}`}
                                onClick={() => onOpenPlaybook(rep.id)}
                                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 text-white shadow-sm hover:shadow flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-28 transition-all hover:scale-101 active:scale-99"
                              >
                                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Playbook
                              </button>

                              <button
                                id={`edit-report-btn-${rep.id}`}
                                onClick={() => handleStartEdit(rep)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-28 ${isOwner
                                    ? 'bg-slate-150 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 border border-slate-200 hover:border-emerald-200'
                                    : 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed opacity-60'
                                  }`}
                              >
                                <Edit2 className="w-3.5 h-3.5" /> Sunting
                              </button>

                              <button
                                id={`delete-report-btn-${rep.id}`}
                                onClick={() => handleDeleteWithCheck(rep)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-28 ${isOwner
                                    ? 'bg-slate-150 hover:bg-rose-50 hover:text-rose-700 text-slate-700 border border-slate-200 hover:border-rose-200'
                                    : 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed opacity-60'
                                  }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Hapus
                              </button>
                            </div>

                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Dialog Modal (AnimatePresence) */}
      <AnimatePresence>
        {editingReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              id="edit-modal-card"
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl p-6 relative overflow-hidden space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                    {editingReport.caseId}
                  </span>
                  <h3 className="text-md font-bold text-slate-800">Edit Laporan Forensik</h3>
                </div>
                <button
                  id="close-edit-modal"
                  onClick={() => setEditingReport(null)}
                  className="p-1 px-2.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors font-semibold cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">

                {/* Inline Tool Selection & Severity Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Alat Forensik
                    </label>
                    <select
                      id="edit-modal-tool"
                      value={editTool}
                      onChange={(e) => setEditTool(e.target.value as ToolType)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="Wireshark">Wireshark</option>
                      <option value="ExifTool">ExifTool</option>
                      <option value="Volatility">Volatility</option>
                      <option value="Splunk">Splunk</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Severity
                    </label>
                    <select
                      id="edit-modal-severity"
                      value={editSeverity}
                      onChange={(e) => setEditSeverity(e.target.value as ReportSeverity)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Status Kasus
                    </label>
                    <select
                      id="edit-modal-status"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ReportStatus)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Temuan Investigasi (Findings)
                  </label>
                  <textarea
                    id="edit-modal-findings"
                    rows={6}
                    value={editFindings}
                    onChange={(e) => setEditFindings(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Hambatan (Blockers)
                  </label>
                  <textarea
                    id="edit-modal-blockers"
                    rows={3}
                    value={editBlockers}
                    onChange={(e) => setEditBlockers(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                  />
                </div>
              </div>

              {/* Edit actions bottom */}
              <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
                <button
                  id="cancel-edit-btn"
                  onClick={() => setEditingReport(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  id="save-edit-btn"
                  onClick={handleSaveEdit}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Simpan Perubahan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Bar */}
      <AnimatePresence>
        {selectedReportIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            id="floating-bulk-actions"
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md border border-slate-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center gap-4 max-w-2xl w-[calc(100%-2rem)]"
          >
            <div className="flex items-center gap-2 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold font-mono">
                {selectedReportIds.length} INSIDEN TERPILIH
              </span>
            </div>

            <div className="h-4 w-px bg-slate-800 hidden sm:block shrink-0" />

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto">
              <button
                id="bulk-open-btn"
                onClick={() => handleBulkStatusUpdateAction('Open')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-amber-600/20 hover:text-amber-400 text-slate-300 border border-slate-700 rounded-xl text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer transition-all shrink-0 font-extrabold"
              >
                Set Open
              </button>

              <button
                id="bulk-investigating-btn"
                onClick={() => handleBulkStatusUpdateAction('Investigating')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-emerald-600/20 hover:text-emerald-400 text-slate-300 border border-slate-700 rounded-xl text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer transition-all shrink-0 font-extrabold"
              >
                Set Investigating
              </button>

              <button
                id="bulk-resolve-btn"
                onClick={() => handleBulkStatusUpdateAction('Resolved')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer transition-all flex items-center gap-1 shadow-md shadow-emerald-500/10 shrink-0 font-extrabold"
              >
                <Check className="w-3.5 h-3.5 animate-pulse" /> Bulk Resolve
              </button>

              <div className="h-4 w-px bg-slate-800 hidden xs:block shrink-0" />

              <button
                id="bulk-delete-btn"
                onClick={handleBulkDeleteAction}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer transition-all flex items-center gap-1 shrink-0 font-extrabold"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Terpilih
              </button>

              <button
                id="clear-selected-btn"
                onClick={() => setSelectedReportIds([])}
                className="p-1 px-2 hover:bg-slate-800/80 hover:text-white text-slate-400 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
