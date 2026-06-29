import { createClient } from '@supabase/supabase-js';
import { ForensicReport, ReportStatus, AuditLog } from '../types';

// Gunakan placeholder agar aplikasi tidak crash (melempar error 'supabaseUrl is required') jika .env kosong atau belum terbaca
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

// Inisialisasi client Supabase (aman dari crash)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://placeholder.supabase.co' && supabaseUrl.trim() !== '';
};

// --- AUTHENTICATION: SIGN IN WITH GOOGLE ---
export async function signInWithGoogleAsync(): Promise<any> {
  if (!isSupabaseConfigured()) {
    console.warn("Supabase tidak terkonfigurasi. Berjalan dalam mode lokal.");
    return null;
  }
  
  // Cek apakah user sudah punya sesi aktif (berguna jika user baru saja di-redirect balik dari halaman Google)
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData?.session?.user) {
    return { user: sessionData.session.user };
  }
  
  // Jika belum login, trigger proses OAuth
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    }
  });

  if (error) {
    console.error("Supabase Google Sign-In Gagal:", error.message);
    throw error;
  }
  
  // Mengembalikan struktur { user: null } agar tidak memicu error TypeScript di komponen Login.tsx
  // Catatan: Halaman web akan otomatis ter-redirect oleh Supabase sebelum return ini selesai diproses.
  return { user: null, redirectData: data };
}

// --- DATABASE CRUD OPERATIONS WITH STORAGE FALLBACKS ---
const TABLE_REPORTS = 'reports';

// 1. Ambil Semua Laporan
export async function fetchReportsSupabase(): Promise<ForensicReport[]> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    return stored ? JSON.parse(stored) : [];
  }

  const { data, error } = await supabase
    .from(TABLE_REPORTS)
    .select('*');

  if (error) {
    console.error('Gagal mengambil data reports:', error.message);
    return [];
  }
  return data as ForensicReport[];
}

// 2. Tambah Laporan Baru
export async function addReportSupabase(report: ForensicReport): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    const list: ForensicReport[] = stored ? JSON.parse(stored) : [];
    const updated = [report, ...list];
    localStorage.setItem('fit_reports_database', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_REPORTS)
    .insert([report]);

  if (error) throw new Error(error.message);
}

// 3. Update Laporan
export async function updateReportSupabase(report: ForensicReport): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    const list: ForensicReport[] = stored ? JSON.parse(stored) : [];
    const updated = list.map((item) => item.id === report.id ? report : item);
    localStorage.setItem('fit_reports_database', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_REPORTS)
    .update(report as any) // Disesuaikan agar menghindari peringatan tipe data strict
    .eq('id', report.id);

  if (error) throw new Error(error.message);
}

// 4. Hapus Laporan
export async function deleteReportSupabase(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    const list: ForensicReport[] = stored ? JSON.parse(stored) : [];
    const updated = list.filter((item) => item.id !== id);
    localStorage.setItem('fit_reports_database', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_REPORTS)
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}

// 5. Bulk Update Status
export async function bulkUpdateStatusSupabase(ids: string[], status: ReportStatus): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    const list: ForensicReport[] = stored ? JSON.parse(stored) : [];
    const updated = list.map((item) => ids.includes(item.id) ? { ...item, status } : item);
    localStorage.setItem('fit_reports_database', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_REPORTS)
    .update({ status })
    .in('id', ids);

  if (error) throw new Error(error.message);
}

// 6. Bulk Delete Laporan
export async function bulkDeleteReportsSupabase(ids: string[]): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_reports_database');
    const list: ForensicReport[] = stored ? JSON.parse(stored) : [];
    const updated = list.filter((item) => !ids.includes(item.id));
    localStorage.setItem('fit_reports_database', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_REPORTS)
    .delete()
    .in('id', ids);

  if (error) throw new Error(error.message);
}

// --- AUDIT LOGS OPERATIONS ---
const TABLE_AUDIT_LOGS = 'audit_logs';

// 1. Ambil Audit Logs
export async function fetchAuditLogsSupabase(): Promise<AuditLog[]> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_audit_logs');
    return stored ? JSON.parse(stored) : [];
  }

  const { data, error } = await supabase
    .from(TABLE_AUDIT_LOGS)
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Gagal mengambil data audit logs:', error.message);
    return [];
  }
  return data as AuditLog[];
}

// 2. Tambah Audit Log
export async function addAuditLogSupabase(log: AuditLog): Promise<void> {
  if (!isSupabaseConfigured()) {
    const stored = localStorage.getItem('fit_audit_logs');
    const list: AuditLog[] = stored ? JSON.parse(stored) : [];
    const updated = [log, ...list];
    localStorage.setItem('fit_audit_logs', JSON.stringify(updated));
    return;
  }

  const { error } = await supabase
    .from(TABLE_AUDIT_LOGS)
    .insert([log as any]); // Disesuaikan untuk kelancaran insert data

  if (error) throw new Error(error.message);
}

// Helper Logger
export async function createAuditLog(
  operatorName: string,
  operatorEmail: string,
  actionType: AuditLog['actionType'],
  details: string,
  severity: AuditLog['severity']
): Promise<void> {
  const log: AuditLog = {
    id: `log-${Date.now()}-${Math.floor(1000 + Math.random() * 9000).toString()}`,
    timestamp: new Date().toISOString(),
    operatorName,
    operatorEmail,
    actionType,
    details,
    severity
  };
  await addAuditLogSupabase(log);
}