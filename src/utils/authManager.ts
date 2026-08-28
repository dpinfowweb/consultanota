import { UserSession } from '../types/auth';

const STORAGE_KEY = 'xmlhub_user_session';

const DEFAULT_GUEST_SESSION: UserSession = {
  isLoggedIn: false,
  mode: 'guest',
  preferences: {
    rememberQuickMode: true,
    autoFillUserCnpj: false,
  }
};

export const authManager = {
  getSession(): UserSession {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return DEFAULT_GUEST_SESSION;
  },

  setSession(session: UserSession): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  },

  loginAsGuest(): UserSession {
    const session: UserSession = {
      isLoggedIn: false,
      mode: 'guest',
      preferences: {
        rememberQuickMode: true,
        autoFillUserCnpj: false,
      }
    };
    this.setSession(session);
    return session;
  },

  loginWithCnpj(cnpj: string, companyName: string, role: 'CONTADOR' | 'EMPRESA' | 'OPERADOR' = 'EMPRESA'): UserSession {
    const session: UserSession = {
      isLoggedIn: true,
      mode: 'authenticated',
      user: {
        id: `user-${Date.now()}`,
        name: companyName || 'Empresa Contribuinte',
        email: `fiscal@${(companyName || 'empresa').toLowerCase().replace(/[^a-z0-9]/g, '')}.com.br`,
        cnpj: cnpj || '12.345.678/0001-90',
        companyName: companyName || 'Empresa Contribuinte SEFAZ',
        role: role,
        certificateInstalled: false,
      },
      preferences: {
        rememberQuickMode: true,
        autoFillUserCnpj: true,
      }
    };
    this.setSession(session);
    return session;
  },

  loginWithCertificate(certName: string, cnpj: string, companyName: string): UserSession {
    const session: UserSession = {
      isLoggedIn: true,
      mode: 'authenticated',
      user: {
        id: `cert-${Date.now()}`,
        name: companyName || 'Certificado Digital A1',
        email: 'e-cnpj@contribuinte.sefaz.gov.br',
        cnpj: cnpj || '12.345.678/0001-90',
        companyName: companyName || 'Empresa Certificada A1 SEFAZ',
        role: 'EMPRESA',
        certificateInstalled: true,
        certificateName: certName || 'e-CNPJ A1 ICP-Brasil',
        certificateExpires: '2027-12-31',
      },
      preferences: {
        rememberQuickMode: true,
        autoFillUserCnpj: true,
      }
    };
    this.setSession(session);
    return session;
  },

  loginWithCredentials(email: string, name: string): UserSession {
    const session: UserSession = {
      isLoggedIn: true,
      mode: 'authenticated',
      user: {
        id: `user-${Date.now()}`,
        name: name || email.split('@')[0],
        email: email,
        companyName: 'Conta Profissional Contábil',
        role: 'CONTADOR',
        certificateInstalled: false,
      },
      preferences: {
        rememberQuickMode: true,
        autoFillUserCnpj: false,
      }
    };
    this.setSession(session);
    return session;
  },

  logout(): UserSession {
    const guest = this.loginAsGuest();
    return guest;
  }
};
