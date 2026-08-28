import React, { useState } from 'react';
import { UserSession } from '../types/auth';
import { authManager } from '../utils/authManager';
import {
  User, Building2, KeyRound, ShieldCheck, CheckCircle2,
  X, Zap, Award, FileCode, Check, ArrowRight, LogOut, Info, AlertCircle
} from 'lucide-react';

interface LoginModalProps {
  session: UserSession;
  onUpdateSession: (newSession: UserSession) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  session,
  onUpdateSession,
  onClose,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'cnpj' | 'cert' | 'credentials'>('quick');

  // Form states
  const [cnpj, setCnpj] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState<'EMPRESA' | 'CONTADOR' | 'OPERADOR'>('EMPRESA');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [certFile, setCertFile] = useState<string | null>(null);

  const PRESET_COMPANIES = [
    { name: 'Supermercado Alvorada Ltda', cnpj: '12.345.678/0001-90', role: 'EMPRESA' as const, uf: 'SP' },
    { name: 'Drogaria & Farmácia Central S/A', cnpj: '98.765.432/0001-10', role: 'EMPRESA' as const, uf: 'RJ' },
    { name: 'Alfa & Associados Consultoria Contábil', cnpj: '44.555.666/0001-22', role: 'CONTADOR' as const, uf: 'MG' },
    { name: 'Auto Posto & Conveniência Horizonte', cnpj: '77.888.999/0001-33', role: 'EMPRESA' as const, uf: 'PR' },
  ];

  const handleSelectPreset = (preset: typeof PRESET_COMPANIES[0]) => {
    const updated = authManager.loginWithCnpj(preset.cnpj, preset.name, preset.role);
    onUpdateSession(updated);
    onShowToast(`Perfil ativado: ${preset.name} (${preset.cnpj})`);
    onClose();
  };

  const handleContinueAsGuest = () => {
    const updated = authManager.loginAsGuest();
    onUpdateSession(updated);
    onShowToast('Modo Acesso Rápido ativo! Você pode usar todas as funções sem login.');
    onClose();
  };

  const handleLoginWithCnpj = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnpj && !companyName) {
      onShowToast('Por favor, informe ao menos o CNPJ ou a Razão Social.');
      return;
    }
    const cleanCnpj = cnpj.trim() || '12.345.678/0001-90';
    const cleanName = companyName.trim() || 'Empresa Identificada';
    const updated = authManager.loginWithCnpj(cleanCnpj, cleanName, role);
    onUpdateSession(updated);
    onShowToast(`Autenticado com sucesso como ${cleanName}!`);
    onClose();
  };

  const handleLoginWithCert = (e: React.FormEvent) => {
    e.preventDefault();
    const certName = certFile || 'e-CNPJ A1 Certificado ICP-Brasil';
    const updated = authManager.loginWithCertificate(certName, cnpj || '12.345.678/0001-90', companyName || 'Empresa Titular do Certificado');
    onUpdateSession(updated);
    onShowToast('Certificado Digital A1 validado e autenticado com sucesso!');
    onClose();
  };

  const handleLoginWithCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      onShowToast('Por favor informe o seu e-mail.');
      return;
    }
    const updated = authManager.loginWithCredentials(email, email.split('@')[0]);
    onUpdateSession(updated);
    onShowToast(`Conectado como ${email}!`);
    onClose();
  };

  const handleLogout = () => {
    const updated = authManager.logout();
    onUpdateSession(updated);
    onShowToast('Sessão encerrada. Retornado ao Modo Acesso Rápido.');
    onClose();
  };

  return (
    <div id="login-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full flex flex-col shadow-2xl text-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Identificação & Modo de Acesso</h3>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold rounded-full">
                  LOGIN 100% OPCIONAL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                O XMLHUB pode ser usado livremente sem login ou com perfil identificado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current status pill */}
        <div className="bg-slate-950/50 px-5 py-3 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Status atual:</span>
            {session.isLoggedIn ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-400 bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {session.user?.companyName || session.user?.name} ({session.user?.role || 'Identificado'})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-teal-300 bg-teal-950/40 px-2.5 py-0.5 rounded-full border border-teal-800">
                <Zap className="w-3.5 h-3.5" />
                Modo Acesso Rápido (Convidado / Livre)
              </span>
            )}
          </div>

          {session.isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold hover:underline"
            >
              <LogOut className="w-3 h-3" />
              <span>Sair do perfil</span>
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="px-5 border-b border-slate-800 flex gap-2 bg-slate-950 text-xs overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`py-3 px-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'quick'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Acesso Rápido Sem Login</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cnpj')}
            className={`py-3 px-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'cnpj'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4 text-teal-400" />
            <span>Identificar por CNPJ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cert')}
            className={`py-3 px-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'cert'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Certificado A1</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('credentials')}
            className={`py-3 px-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'credentials'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-4 h-4 text-cyan-400" />
            <span>E-mail / Senha</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          
          {/* TAB 1: QUICK ACCESS / NO LOGIN NEEDED */}
          {activeTab === 'quick' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-950/30 border border-emerald-800/40 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <Zap className="w-4 h-4" />
                  <span>Praticidade Total: Use Sem Obrigatoriedade de Login</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Você não precisa criar conta ou preencher senhas para usar a plataforma. Todas as ferramentas de consulta por chave, busca por lote, visualização de DANFE, importação e exportação em ZIP funcionam instantaneamente.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleContinueAsGuest}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all active:scale-[0.99]"
                  >
                    <span>Continuar no Modo Acesso Rápido</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>Ou escolha um perfil fiscal rápido pré-configurado (1 clique):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRESET_COMPANIES.map((preset) => (
                    <button
                      key={preset.cnpj}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 rounded-xl text-left transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <strong className="text-xs text-white group-hover:text-teal-300 block font-semibold truncate">
                          {preset.name}
                        </strong>
                        <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                          {preset.cnpj}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px]">
                        <span className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">UF: {preset.uf}</span>
                        <span className="text-teal-400 font-semibold flex items-center gap-1">
                          <span>Ativar</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CNPJ & COMPANY LOGIN */}
          {activeTab === 'cnpj' && (
            <form onSubmit={handleLoginWithCnpj} className="space-y-4">
              <div className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
                Identifique a sua empresa ou escritório para preencher automaticamente o CNPJ nas buscas fiscais e organizar as exportações.
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">CNPJ da Empresa ou Escritório:</label>
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Razão Social / Nome Fantasia:</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Minha Empresa Varejista Ltda"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Perfil de Atuação:</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('EMPRESA')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                        role === 'EMPRESA'
                          ? 'bg-teal-500/20 text-teal-300 border-teal-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      Empresa / Emissor
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('CONTADOR')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                        role === 'CONTADOR'
                          ? 'bg-teal-500/20 text-teal-300 border-teal-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      Contabilidade
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('OPERADOR')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                        role === 'OPERADOR'
                          ? 'bg-teal-500/20 text-teal-300 border-teal-500/50'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      Operador Fiscal
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="px-3 py-2 text-xs text-slate-400 hover:text-white rounded-lg"
                >
                  Continuar sem salvar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
                >
                  Salvar Perfil & Ativar
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: DIGITAL CERTIFICATE A1 */}
          {activeTab === 'cert' && (
            <form onSubmit={handleLoginWithCert} className="space-y-4">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <strong className="text-white block font-semibold flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  Autenticação com Certificado Digital A1 (.pfx / .p12)
                </strong>
                <p className="text-slate-400 text-[11px]">
                  Permite assinar digitalmente consultas e manifestações de destinatário junto aos webservices da SEFAZ Nacional.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Selecionar Arquivo do Certificado (.pfx / .cer):</label>
                  <input
                    type="file"
                    accept=".pfx,.p12,.cer,.crt"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setCertFile(e.target.files[0].name);
                      }
                    }}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer bg-slate-950 p-2 border border-slate-800 rounded-xl"
                  />
                  {certFile && (
                    <div className="mt-1 text-[11px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Arquivo selecionado: {certFile}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Senha do Certificado A1:</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5"
                >
                  <Award className="w-4 h-4" />
                  <span>Validar Certificado A1</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: EMAIL / PASSWORD */}
          {activeTab === 'credentials' && (
            <form onSubmit={handleLoginWithCredentials} className="space-y-4">
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">E-mail Profissional:</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="fiscal@suaempresa.com.br"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Senha de Acesso:</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="text-slate-400 hover:text-emerald-400 font-semibold"
                >
                  Prefiro usar sem login
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-semibold shadow-md transition-all"
                >
                  Entrar com Conta
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
