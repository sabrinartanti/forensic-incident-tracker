import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Shield,
  FileText,
  BarChart2,
  LogOut,
  PlusCircle,
  FolderLock
} from 'lucide-react';
import { ForensicReport, WhitelistUser, ReportStatus, AuditLog } from './types';
import { INITIAL_REPORTS } from './mockData';
import Login from './components/Login';
import IncidentForm from './components/IncidentForm';
import IncidentWorkspace from './components/IncidentWorkspace';
import AnalyticsView from './components/AnalyticsView';
import AIAssistant from './components/AIAssistant';
import AIFeaturesModal from './components/AIFeaturesModal';
import SiloToast from './components/SiloToast';
import ThreatLibraryView from './components/ThreatLibraryView';
import NetworkMonitorView from './components/NetworkMonitorView';
// FIX: Nama-nama fungsi import disamakan menjadi Supabase sesuai dengan services/supabase.ts
import {
  fetchReportsSupabase,
  addReportSupabase,
  updateReportSupabase,
  deleteReportSupabase,
  bulkUpdateStatusSupabase,
  bulkDeleteReportsSupabase,
  fetchAuditLogsSupabase,
  createAuditLog
} from './services/supabase';

// Flag global di luar komponen untuk mencegah double-trigger akibat React StrictMode
let hasInitialized = false;

export default function App() {
  const [currentUser, setCurrentUser] = useState<WhitelistUser | null>(null);
  const [reports, setReports] = useState<ForensicReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState<'workspace' | 'analytics' | 'threat-library' | 'network-monitor'>('workspace');
  const [showNewForm, setShowNewForm] = useState(false);
  const [siloAlert, setSiloAlert] = useState<string | null>(null);
  const [isOpenAIModal, setIsOpenAIModal] = useState(false);
  const [activePlaybookReportId, setActivePlaybookReportId] = useState<string | null>(null);

  // Sinkronisasi pilihan kasus default untuk modul AI Playbook
  useEffect(() => {
    if (isOpenAIModal && !activePlaybookReportId && reports.length > 0) {
      const defaultReport = reports.find(r => r.status !== 'Resolved') || reports[0];
      if (defaultReport) {
        setActivePlaybookReportId(defaultReport.id);
      }
    }
  }, [isOpenAIModal, activePlaybookReportId, reports]);

  // Menangani simulasi penyelesaian kasus lewat AI Playbook
  const handleSimulateResolved = async (reportId: string) => {
    const targetReport = reports.find(r => r.id === reportId);
    if (!targetReport) return;

    try {
      const resolvedReport: ForensicReport = {
        ...targetReport,
        status: 'Resolved'
      };

      await updateReportSupabase(resolvedReport);
      await new Promise((resolve) => setTimeout(resolve, 400));

      if (currentUser) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'UPDATE_REPORT',
          `Menyelesaikan kasus siber ${targetReport.caseId} (${targetReport.toolUsed}) melalui rekomendasi AI Investigation Playbook`,
          targetReport.severity === 'Critical' ? 'CRITICAL' : targetReport.severity === 'High' ? 'WARNING' : 'INFO'
        );
      }

      const updatedReports = await fetchReportsSupabase();
      setReports([...updatedReports]);
      await refreshAuditLogs();

      setSiloAlert(`Sukses: Status kasus ${targetReport.caseId} berhasil diubah menjadi 'Resolved' via AI Playbook!`);
    } catch (e: any) {
      console.error("Playbook completion failed:", e);
      setSiloAlert(`Gagal memperbarui status kasus ke Supabase: ${e.message || e}`);
    }
  };

  // Pemuatan ulang log audit
  const refreshAuditLogs = async () => {
    try {
      const logs = await fetchAuditLogsSupabase();
      setAuditLogs(logs);
    } catch (e) {
      console.error("Failed to load audit logs:", e);
    }
  };

  // Inisialisasi data pengguna dan sinkronisasi database Supabase saat aplikasi dimuat
  useEffect(() => {
    // 1. Ambil sesi login lokal jika ada
    const storedUser = localStorage.getItem('fit_current_user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user session', e);
      }
    }

    // Guard pelindung agar proses seeding database kosong tidak berjalan dua kali berbarengan
    if (hasInitialized) return;
    hasInitialized = true;

    const initDatabase = async () => {
      try {
        // Ambil data laporan dari Supabase
        const dbReports = await fetchReportsSupabase();
        if (dbReports && dbReports.length > 0) {
          setReports(dbReports);
        } else {
          // Isi database kosong dengan data mock awal secara aman
          for (const rep of INITIAL_REPORTS) {
            try {
              await addReportSupabase(rep);
            } catch (err) {
              console.warn(`Initial report seeding bypassed for ${rep.id}:`, err);
            }
          }
          const loaded = await fetchReportsSupabase();
          setReports(loaded);
        }

        // Ambil data log audit dari Supabase
        const dbLogs = await fetchAuditLogsSupabase();
        if (dbLogs && dbLogs.length > 0) {
          setAuditLogs(dbLogs);
        } else {
          // Isi log audit bawaan awal untuk compliance view jika kosong
          const initialLogs: AuditLog[] = [
            {
              id: 'log-init-1',
              timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
              operatorName: 'Artanti Sabrina',
              operatorEmail: 'artantisabrina2@gmail.com',
              actionType: 'UPDATE_REPORT',
              details: 'Mengubah status insiden FIT-2026-6812 dari "Investigating" menjadi "Resolved"',
              severity: 'INFO'
            },
            {
              id: 'log-init-2',
              timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
              operatorName: 'Analis Utama',
              operatorEmail: 'analis@forensic.com',
              actionType: 'CREATE_REPORT',
              details: 'Mendaftarkan laporan investigasi forensik baru untuk server regional Indonesia Timur',
              severity: 'WARNING'
            }
          ];
          for (const log of initialLogs) {
            try {
              await createAuditLog(
                log.operatorName,
                log.operatorEmail,
                log.actionType,
                log.details,
                log.severity
              );
            } catch (err) {
              console.warn(`Initial audit log seeding bypassed:`, err);
            }
          }
          const loadedLogs = await fetchAuditLogsSupabase();
          setAuditLogs(loadedLogs);
        }
      } catch (e) {
        console.error("Failed to initialize database via Supabase:", e);
        setReports(INITIAL_REPORTS);
      }
    };

    initDatabase();
  }, []);

  const handleLoginSuccess = (user: WhitelistUser) => {
    setCurrentUser(user);
    localStorage.setItem('fit_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fit_current_user');
  };

  // Menambahkan laporan investigasi forensik baru ke Supabase
  const handleSubmitReport = async (newReportData: Omit<ForensicReport, 'id' | 'caseId' | 'timestamp'>) => {
    const randSerial = String(Math.floor(1000 + Math.random() * 9000));
    const caseId = `FIT-2026-${randSerial}`;

    const newFullReport: ForensicReport = {
      ...newReportData,
      id: `rep-${Date.now()}`,
      caseId,
      timestamp: new Date().toISOString()
    };

    try {
      await addReportSupabase(newFullReport);

      // Berikan jeda waktu 500ms agar server database Supabase selesai melakukan commit data
      await new Promise((resolve) => setTimeout(resolve, 500));

      if (currentUser) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'CREATE_REPORT',
          `Membuat laporan forensik baru dengan Case ID ${caseId}`,
          newFullReport.severity === 'Critical' ? 'CRITICAL' : 'INFO'
        );
      }

      // Ambil data paling fresh dari database untuk menghindari masalah data duplikat lokal
      const updated = await fetchReportsSupabase();
      setReports([...updated]);
      await refreshAuditLogs();
    } catch (e: any) {
      console.error("Add report failed:", e);
      setSiloAlert(`Gagal menambahkan laporan ke Supabase: ${e.message || e}`);
    }
    setShowNewForm(false);
  };

  const handleDeleteReport = async (id: string) => {
    const target = reports.find(r => r.id === id);
    try {
      await deleteReportSupabase(id);

      if (currentUser && target) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'DELETE_REPORT',
          `Menghapus laporan forensik Case ID ${target.caseId} (${target.toolUsed})`,
          'WARNING'
        );
      }

      const updated = await fetchReportsSupabase();
      setReports([...updated]);
      await refreshAuditLogs();
    } catch (e: any) {
      console.error("Delete report failed:", e);
      setSiloAlert(`Gagal menghapus laporan dari Supabase: ${e.message || e}`);
    }
  };

  const handleUpdateReport = async (updatedReport: ForensicReport) => {
    const prev = reports.find(r => r.id === updatedReport.id);
    let changeDetail = `Memperbarui detail laporan forensik Case ID ${updatedReport.caseId}`;
    if (prev && prev.status !== updatedReport.status) {
      changeDetail = `Mengubah status laporan Case ID ${updatedReport.caseId} dari "${prev.status}" menjadi "${updatedReport.status}"`;
    }

    try {
      await updateReportSupabase(updatedReport);

      if (currentUser) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'UPDATE_REPORT',
          changeDetail,
          updatedReport.severity === 'Critical' ? 'CRITICAL' : updatedReport.severity === 'High' ? 'WARNING' : 'INFO'
        );
      }

      const updated = await fetchReportsSupabase();
      setReports([...updated]);
      await refreshAuditLogs();
    } catch (e: any) {
      console.error("Update report failed:", e);
      setSiloAlert(`Gagal memperbarui laporan di Supabase: ${e.message || e}`);
    }
  };

  const handleBulkDeleteReports = async (ids: string[]) => {
    try {
      await bulkDeleteReportsSupabase(ids);

      if (currentUser) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'BULK_DELETE',
          `Melakukan penghapusan massal (bulk delete) terhadap ${ids.length} laporan forensik`,
          'CRITICAL'
        );
      }

      const updated = await fetchReportsSupabase();
      setReports([...updated]);
      await refreshAuditLogs();
    } catch (e: any) {
      console.error("Bulk delete failed:", e);
      setSiloAlert(`Gagal menghapus massal laporan di Supabase: ${e.message || e}`);
    }
  };

  const handleBulkUpdateStatus = async (ids: string[], status: ReportStatus) => {
    try {
      await bulkUpdateStatusSupabase(ids, status);

      if (currentUser) {
        await createAuditLog(
          currentUser.name,
          currentUser.email,
          'BULK_UPDATE_STATUS',
          `Mengubah status massal untuk ${ids.length} laporan forensik menjadi "${status}"`,
          'WARNING'
        );
      }

      const updated = await fetchReportsSupabase();
      setReports([...updated]);
      await refreshAuditLogs();
    } catch (e: any) {
      console.error("Bulk status update failed:", e);
      setSiloAlert(`Gagal memperbarui status massal laporan di Supabase: ${e.message || e}`);
    }
  };

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans text-slate-800 overflow-hidden select-none antialiased">
      <aside className="w-68 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-9 h-9 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-emerald-600/10 shrink-0">
            <Shield className="w-5" />
          </div>
          <div>
            <span className="text-[10px] tracking-widest font-extrabold text-emerald-700 uppercase block font-mono">Incident Command</span>
            <span className="text-md font-bold tracking-tight text-slate-900 italic">FIT <span className="text-emerald-600 not-italic font-sans font-extrabold">Forensics</span></span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-3 py-2.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Main Command</div>

          <button
            id="tab-btn-workspace"
            onClick={() => setActiveTab('workspace')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-semibold transition-all text-xs cursor-pointer ${activeTab === 'workspace'
              ? 'bg-emerald-50 text-emerald-800 shadow-xs border border-emerald-100/40'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
          >
            <FileText className={`w-4 h-4 ${activeTab === 'workspace' ? 'text-emerald-600' : 'text-slate-400'}`} />
            Workspace Laporan
          </button>

          <button
            id="tab-btn-analytics"
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-semibold transition-all text-xs cursor-pointer ${activeTab === 'analytics'
              ? 'bg-emerald-50 text-emerald-800 shadow-xs border border-emerald-100/40'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
          >
            <BarChart2 className={`w-4 h-4 ${activeTab === 'analytics' ? 'text-emerald-600' : 'text-slate-400'}`} />
            Executive Dashboard
          </button>

          <div className="px-3 py-4 text-[9px] font-extrabold text-slate-500 uppercase tracking-widest font-mono">
            INTELLIGENCE (SILO MODE)
          </div>

          <button
            id="silo-btn-threat-library"
            onClick={() => {
              setSiloAlert('Mode Silo Aktif: Threat Library terkunci di database komando regional. Akses Read-Only.');
              setActiveTab('threat-library');
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 group text-left ${activeTab === 'threat-library'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100/40 shadow-xs'
              : 'text-slate-500 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
          >
            <FolderLock className={`w-4 h-4 transition-colors shrink-0 ${activeTab === 'threat-library' ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-600'}`} />
            Threat Library
          </button>

          <button
            id="silo-btn-network-monitor"
            onClick={() => {
              setSiloAlert('Mode Silo Aktif: Network Monitor terisolasi dalam sub-node terproteksi.');
              setActiveTab('network-monitor');
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 group text-left ${activeTab === 'network-monitor'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100/40 shadow-xs font-bold'
              : 'text-slate-500 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
          >
            <Shield className={`w-4 h-4 transition-colors shrink-0 ${activeTab === 'network-monitor' ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-600'}`} />
            Network Monitor
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between gap-3 border border-slate-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full border border-slate-200 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-extrabold text-slate-800 truncate leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 font-mono truncate leading-none mt-1">{currentUser.role.split(' ')[0]}</p>
              </div>
            </div>

            <button
              id="sidebar-logout-btn"
              onClick={handleLogout}
              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-transparent hover:border-rose-100 transition-colors cursor-pointer shrink-0"
              title="Logout Keamanan Node"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-30">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 font-mono select-none">
            <span>CONSOLE NODE</span>
            <span>/</span>
            <span className="text-emerald-700 uppercase font-black tracking-wider">
              {activeTab === 'workspace'
                ? 'Incident Workspace'
                : activeTab === 'analytics'
                  ? 'Executive Overview'
                  : activeTab === 'threat-library'
                    ? 'Threat Intelligence'
                    : 'Network Monitor'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="ai-features-btn"
              onClick={() => setIsOpenAIModal(true)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-700 hover:to-indigo-700 text-white rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow active:scale-95 transition-all duration-100"
            >
              <span>✨</span>
              <span>AI Features</span>
            </button>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100/50 rounded-full text-[10px] font-bold font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              ACTIVE CONNECTION
            </div>

            {activeTab === 'workspace' && (
              <button
                id="toggle-new-report-form"
                onClick={() => setShowNewForm(!showNewForm)}
                className={`px-4 py-1.5 border rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${showNewForm
                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:shadow-xs active:scale-95 duration-100'
                  }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {showNewForm ? 'Tutup Form' : 'Tulis Laporan Baru'}
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto space-y-8">
            <div id="active-panel-view">
              {activeTab === 'workspace' ? (
                <div className="space-y-8">
                  {showNewForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <IncidentForm currentUser={currentUser} onSubmitReport={handleSubmitReport} />
                    </motion.div>
                  )}

                  <AIAssistant reports={reports} />

                  <IncidentWorkspace
                    currentUser={currentUser}
                    reports={reports}
                    onDeleteReport={handleDeleteReport}
                    onUpdateReport={handleUpdateReport}
                    onBulkDeleteReports={handleBulkDeleteReports}
                    onBulkUpdateStatus={handleBulkUpdateStatus}
                    onOpenPlaybook={(id) => {
                      setActivePlaybookReportId(id);
                      setIsOpenAIModal(true);
                    }}
                  />
                </div>
              ) : activeTab === 'analytics' ? (
                <AnalyticsView reports={reports} auditLogs={auditLogs} />
              ) : activeTab === 'threat-library' ? (
                <ThreatLibraryView />
              ) : (
                <NetworkMonitorView />
              )}
            </div>
          </div>
        </div>

        <footer className="bg-white border-t border-slate-200 py-3 px-8 text-[10px] text-slate-400 font-mono flex items-center justify-between shrink-0">
          <span>FIT Command Node Alpha v1.4.0-Beta | TLS Secured handshake</span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <FolderLock className="w-3.5 h-3.5" /> KLASIFIKASI: BLUE TEAM CONFIDENTIAL
          </span>
        </footer>

        <SiloToast message={siloAlert} onClose={() => setSiloAlert(null)} />

        <AIFeaturesModal
          isOpen={isOpenAIModal}
          onClose={() => setIsOpenAIModal(false)}
          reports={reports}
          activeReportId={activePlaybookReportId}
          onSetActiveReportId={setActivePlaybookReportId}
          onSimulateComplete={handleSimulateResolved}
        />
      </div>
    </div>
  );
}