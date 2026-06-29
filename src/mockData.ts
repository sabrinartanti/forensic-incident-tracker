import { ForensicReport } from './types';

export const INITIAL_REPORTS: ForensicReport[] = [
  {
    id: 'rep-1',
    caseId: 'FIT-2026-0042',
    investigatorName: 'Analis Utama',
    investigatorEmail: 'analis@forensic.com',
    timestamp: '2026-05-23T14:30:00Z',
    toolUsed: 'Wireshark',
    screenshotUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=400',
    ocrText: '[Wireshark Packet Capture Log]\nSource IP: 192.168.1.105 -> Destination IP: 45.33.22.11\nProtocol: TCP | Port: 4444 [RST, ACK]\nAlert: Potential Command and Control beaconing pattern detected.',
    findings: 'Terdeteksi pola beaconing mencurigakan setiap 10 detik dari workstation departemen keuangan ke IP luar berlokasi di Eropa Timur. Ukuran payload seragam (512 bytes) menggunakan protokol HTTPS TLS v1.2 dengan sertifikat self-signed. Hal ini mengarah pada infeksi RAT (Remote Access Trojan).',
    blockers: 'Log proxy ISP lokal belum diperoleh secara lengkap karena kendala tiket birokrasi, menghambat trace tuntas hulu command server.',
    tags: ['C2 Beaconing', 'Workstation-Compromised', 'Trojan', 'Network-Analysis'],
    status: 'Investigating',
    severity: 'High',
  },
  {
    id: 'rep-2',
    caseId: 'FIT-2026-0043',
    investigatorName: 'Artanti Sabrina',
    investigatorEmail: 'artantisabrina2@gmail.com',
    timestamp: '2026-05-24T02:15:00Z',
    toolUsed: 'Volatility',
    screenshotUrl: 'https://images.unsplash.com/photo-1601597111158-2fceff270190?auto=format&fit=crop&q=80&w=400',
    ocrText: '[Volatility 3 Framework Console]\nImageInfo: Win10x64_19041\npslist: PID 4912 -> lsass.exe - parent PID 804 (unusual)\nmalfind: Found 2 injected MZ headers in lsass.exe virtual memory.',
    findings: 'Analisis memori dump dari server berkas utama (File Server 01) mengidentifikasi injeksi kode berbahaya di dalam ruang memori lsass.exe (PID 4912). Teknik Mimikatz lsadump digunakan penyerang untuk memanen kredensial domain administrator langsung dari memori LSASS.',
    blockers: 'Tidak ada blocker. Dump memori berhasil diambil penuh sebelum sistem dipaksa shutdown untuk isolasi.',
    tags: ['LSASS-Injected', 'Credential-Harvesting', 'Memory-Analysis', 'Mimikatz'],
    status: 'Resolved',
    severity: 'Critical',
  },
  {
    id: 'rep-3',
    caseId: 'FIT-2026-0039',
    investigatorName: 'Analis Utama',
    investigatorEmail: 'analis@forensic.com',
    timestamp: '2026-05-21T09:12:00Z',
    toolUsed: 'Splunk',
    screenshotUrl: '',
    ocrText: '',
    findings: 'Deteksi lonjakan aktivitas login gagal (HTTP 401) sebanyak 12.000 kali dalam kurun waktu 15 menit menggunakan wordlist populer pada portal HR eksternal. Pola menandakan serangan Credential Stuffing yang berasal dari jaringan terdistribusi (Tor nodes / Proxy botnet).',
    blockers: 'IP asal berganti secara dinamis, sehingga penutupan akses di perimeter firewall harus dikombinasikan dengan sistem Rate-Limiting adaptif Cloudflare.',
    tags: ['Brute-Force', 'Credential-Stuffing', 'Auth-Alert', 'SIEM-Monitoring'],
    status: 'Resolved',
    severity: 'Medium',
  },
  {
    id: 'rep-4',
    caseId: 'FIT-2026-0040',
    investigatorName: 'Administrator BlueTeam',
    investigatorEmail: 'admin@forensic.com',
    timestamp: '2026-05-19T10:45:00Z',
    toolUsed: 'ExifTool',
    screenshotUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&q=80&w=400',
    ocrText: '[ExifTool Version 12.40]\nFile Type: PDF\nAuthor: "Anas_Temporary_Staff"\nSoftware: Adobe Acrobat 11.2\nMetadata: Hidden GPS Coordinates & Revision logs intact.',
    findings: 'Analisis dokumen rekrutmen karyawan baru dalam format PDF yang diunggah ke portal internal. metadata menunjukkan dokumen dibuat menggunakan versi perangkat lunak Acrobat lama yang rentan CVE-2021-21017, serta menyisakan metadata sensitif tentang penyusun asli dokumen dari kontraktor luar.',
    blockers: 'Butuh verifikasi dengan departemen HR untuk melacak status kontrak Anas.',
    tags: ['Metadata-Leak', 'PDF-Parser', 'Asset-Discovery'],
    status: 'Resolved',
    severity: 'Low',
  }
];

// Analytical chart data defaults (Mingguan, Bulanan, Tahunan)
export const WEEKLY_DATA = [
  { name: 'Senin', KasusBaru: 4, Terselesaikan: 3, Backlog: 2 },
  { name: 'Selasa', KasusBaru: 6, Terselesaikan: 5, Backlog: 3 },
  { name: 'Rabu', KasusBaru: 3, Terselesaikan: 4, Backlog: 2 },
  { name: 'Kamis', KasusBaru: 8, Terselesaikan: 6, Backlog: 4 },
  { name: 'Jumat', KasusBaru: 5, Terselesaikan: 7, Backlog: 2 },
  { name: 'Sabtu', KasusBaru: 2, Terselesaikan: 3, Backlog: 1 },
  { name: 'Minggu', KasusBaru: 1, Terselesaikan: 2, Backlog: 0 },
];

export const MONTHLY_DATA = [
  { name: 'Jan', KasusBaru: 18, Terselesaikan: 15, Backlog: 8 },
  { name: 'Feb', KasusBaru: 24, Terselesaikan: 20, Backlog: 12 },
  { name: 'Mar', KasusBaru: 30, Terselesaikan: 28, Backlog: 14 },
  { name: 'Apr', KasusBaru: 22, Terselesaikan: 25, Backlog: 11 },
  { name: 'Mei', KasusBaru: 35, Terselesaikan: 31, Backlog: 15 },
];

export const YEARLY_DATA = [
  { name: '2022', KasusBaru: 145, Terselesaikan: 130, Backlog: 15 },
  { name: '2023', KasusBaru: 190, Terselesaikan: 182, Backlog: 23 },
  { name: '2024', KasusBaru: 240, Terselesaikan: 225, Backlog: 38 },
  { name: '2025', KasusBaru: 285, Terselesaikan: 270, Backlog: 53 },
  { name: '2026', KasusBaru: 124, Terselesaikan: 115, Backlog: 62 }, // Up to May
];

export const AUTO_REPORTS_SITREP = {
  summary: 'Hingga Mei 2026, efisiensi penanganan insiden forensik meningkat sebesar 14.2% dibandingkan klaster triwulan sebelumnya. Pengurangan waktu tuntas dikontribusikan secara masif oleh standarisasi parsing memori Volatility dan auto-ingestion log Splunk. Sektor kritikal terbesar berkisaran di LSASS Injection dan Credential Theft.',
  healthScore: 92,
  averageResolutionTime: '4.8 Jam',
  activeIncidentsCount: 15
};
