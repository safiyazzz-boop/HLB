// ===== EMAIL HISTORY (IN-MEMORY) =====
export interface EmailLog {
  id: string;
  sessionId: number;
  masterclassId: number;
  recipientId?: number;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  templateType: string;
  status: 'sent' | 'failed';
  errorMessage?: string;
  sentAt: Date;
}

const emailLogs: EmailLog[] = [];
let logIdCounter = 1;

export function addEmailLog(log: Omit<EmailLog, 'id'>): EmailLog {
  const newLog: EmailLog = {
    ...log,
    id: String(logIdCounter++),
  };
  emailLogs.push(newLog);
  // Garder seulement les 1000 derniers logs en mémoire
  if (emailLogs.length > 1000) {
    emailLogs.shift();
  }
  return newLog;
}

export function getEmailLogs(sessionId?: number): EmailLog[] {
  if (sessionId) {
    return emailLogs.filter(log => log.sessionId === sessionId);
  }
  return emailLogs;
}

export function getEmailLogsByMasterclass(masterclassId: number): EmailLog[] {
  return emailLogs.filter(log => log.masterclassId === masterclassId);
}

export function clearEmailLogs(): void {
  emailLogs.length = 0;
}

export function getEmailLogsStats(sessionId?: number) {
  const logs = sessionId ? emailLogs.filter(log => log.sessionId === sessionId) : emailLogs;
  return {
    total: logs.length,
    sent: logs.filter(log => log.status === 'sent').length,
    failed: logs.filter(log => log.status === 'failed').length,
    byTemplate: {
      confirmation: logs.filter(log => log.templateType === 'confirmation').length,
      reminder: logs.filter(log => log.templateType === 'reminder').length,
      thanks: logs.filter(log => log.templateType === 'thanks').length,
      custom: logs.filter(log => log.templateType === 'custom').length,
    },
  };
}
