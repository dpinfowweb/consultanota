export interface SecurityStatus {
  systemProtected: boolean;
  score: number; // 0-100
  shields: {
    sourceCodeProtection: boolean; // No source maps, minified bundle
    antiScrapingFirewall: boolean; // Rate-limiting & bot detection
    antiDevtoolsGuard: boolean; // Prevents inspector tampering
    antiCopyWatermark: boolean; // Cryptographic watermark on exports
    headerHardening: boolean; // Strict CSP & security headers
    integrityVerification: boolean; // Hash verification for XML structures
  };
  license: {
    status: 'ACTIVE' | 'EXPIRED' | 'UNLICENSED';
    licenseKey: string;
    owner: string;
    signature: string;
    expiresAt: string;
    tier: 'ENTERPRISE_PRO' | 'BLINDADO';
  };
  stats: {
    blockedThreats: number;
    authorizedQueries: number;
    activeSessions: number;
    lastAuditTimestamp: string;
  };
  logs: SecurityEventLog[];
}

export interface SecurityEventLog {
  id: string;
  timestamp: string;
  type: 'BLOCKED_BOT' | 'RATE_LIMIT' | 'ACCESS_GRANTED' | 'INTEGRITY_CHECK' | 'SHIELD_TOGGLED' | 'INSPECTOR_DETECTED';
  severity: 'low' | 'medium' | 'high' | 'info';
  message: string;
  ip?: string;
  details?: string;
}
