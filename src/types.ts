export type ToolType = 'Wireshark' | 'ExifTool' | 'Volatility' | 'Splunk' | 'Lainnya';

export type ReportSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type ReportStatus = 'Open' | 'Investigating' | 'Resolved';

export interface ForensicReport {
  id: string;
  caseId: string;
  investigatorName: string;
  investigatorEmail: string;
  timestamp: string;
  toolUsed: ToolType;
  screenshotUrl?: string;
  ocrText?: string;
  findings: string;
  blockers: string;
  tags: string[];
  status: ReportStatus;
  severity: ReportSeverity;
}

export interface WhitelistUser {
  email: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  operatorEmail: string;
  operatorName: string;
  actionType: 'CREATE_REPORT' | 'UPDATE_REPORT' | 'DELETE_REPORT' | 'BULK_DELETE' | 'BULK_UPDATE_STATUS';
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export const USER_WHITELIST: WhitelistUser[] = [
  {
    email: 'admin@forensic.com',
    name: 'Administrator BlueTeam',
    role: 'Security Operations Admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
  },
  {
    email: 'analis@forensic.com',
    name: 'Analis Utama',
    role: 'Lead Forensics Analyst',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
  },
  {
    email: 'artantisabrina2@gmail.com',
    name: 'Artanti Sabrina',
    role: 'Principal Forensic Investigator',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
  }
];
