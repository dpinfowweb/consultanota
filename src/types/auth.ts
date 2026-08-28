export interface UserSession {
  isLoggedIn: boolean;
  mode: 'guest' | 'authenticated';
  user?: {
    id: string;
    name: string;
    email: string;
    cnpj?: string;
    companyName?: string;
    role?: 'ADMIN' | 'CONTADOR' | 'EMPRESA' | 'OPERADOR';
    certificateInstalled?: boolean;
    certificateName?: string;
    certificateExpires?: string;
    avatarUrl?: string;
  };
  preferences: {
    rememberQuickMode: boolean;
    autoFillUserCnpj: boolean;
  };
}

export interface LoginFormData {
  type: 'guest' | 'cnpj' | 'certificate' | 'credentials';
  email?: string;
  password?: string;
  cnpj?: string;
  companyName?: string;
  certificateName?: string;
}
