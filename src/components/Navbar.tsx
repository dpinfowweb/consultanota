import React from 'react';
import { UserSession } from '../types/auth';
import { Logo } from './Logo';
import {
  FileSearch, ShieldCheck, Download, HardDriveDownload, Server,
  RefreshCw, FileCode, Cpu, Sparkles, Lock, ShieldAlert, User, Zap, Building2, Award
} from 'lucide-react';

interface NavbarProps {
  totalCount: number;
  onlineStatesCount: number;
  session: UserSession;
  onOpenLoginModal: () => void;
  onOpenSefazStatus: () => void;
  onOpenImportModal: () => void;
  onOpenSampleModal: () => void;
  onOpenSecurityModal: () => void;
  onOpenBrandKit: () => void;
  onResetData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalCount,
  onlineStatesCount,
  session,
  onOpenLoginModal,
  onOpenSefazStatus,
  onOpenImportModal,
  onOpenSampleModal,
  onOpenSecurityModal,
  onOpenBrandKit,
  onResetData,
}) => {
  return (
    <header id="app-header" className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Logo & Title */}
          <div
            id="brand-logo-button"
            onClick={onOpenBrandKit}
            className="flex items-center gap-3 cursor-pointer group"
            title="Clique para ver o Kit da Marca, baixar o Logotipo Vetorial e Favicon"
          >
            <div className="transition-transform group-hover:scale-105">
              <Logo size="md" showText={false} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  <span>XML<span className="text-emerald-400">HUB</span></span>
                  <span className="text-emerald-400 font-normal text-xs bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md group-hover:border-emerald-500/40 transition-colors">
                    NF-e / NFC-e SEFAZ
                  </span>
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-800 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <Lock className="w-3 h-3 text-emerald-400" /> BLINDADO
                </span>
              </div>
              <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors flex items-center gap-1">
                <span>Plataforma Segura de Consulta, Recuperação e Guarda Fiscal de XMLs</span>
                <span className="text-[10px] text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity underline ml-1">
                  (Ver Logo & Favicon)
                </span>
              </p>
            </div>
          </div>

          {/* Quick Status & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Optional Mode / User Identity Button */}
            <button
              id="btn-user-mode"
              onClick={onOpenLoginModal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border shadow-sm ${
                session.isLoggedIn
                  ? 'bg-teal-950/80 text-teal-300 border-teal-500/40 hover:bg-teal-900/80'
                  : 'bg-slate-800 hover:bg-slate-700/90 text-slate-200 border-slate-700'
              }`}
              title="Clique para alternar entre Modo Acesso Rápido (Sem Login) ou Identificar Empresa/Certificado"
            >
              {session.isLoggedIn ? (
                <>
                  <Building2 className="w-3.5 h-3.5 text-teal-400" />
                  <span className="max-w-[130px] truncate">{session.user?.companyName || session.user?.name}</span>
                  <span className="text-[10px] bg-teal-800/80 text-white px-1.5 py-0.2 rounded font-mono">
                    {session.user?.role || 'EMPRESA'}
                  </span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Modo Acesso Rápido</span>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-normal">
                    Livre
                  </span>
                </>
              )}
            </button>

            {/* Security Center Button */}
            <button
              id="btn-security-center"
              onClick={onOpenSecurityModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-600/40 text-emerald-300 rounded-lg text-xs font-semibold transition-all shadow-sm"
              title="Abrir Central de Segurança e Blindagem Anti-Cópia"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Segurança 99.8%</span>
            </button>

            {/* SEFAZ Status Trigger */}
            <button
              id="btn-sefaz-status"
              onClick={onOpenSefazStatus}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 rounded-lg text-xs font-medium text-slate-200 transition-all shadow-sm"
              title="Clique para ver o status dos servidores SEFAZ de todos os estados"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Server className="w-3.5 h-3.5 text-slate-400" />
              <span>SEFAZ: <strong className="text-emerald-400">{onlineStatesCount}/27</strong> UFs</span>
            </button>

            {/* Total Recovered Badge */}
            <div className="px-3 py-1.5 bg-slate-800/90 border border-slate-700/80 rounded-lg text-xs text-slate-300 flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-teal-400" />
              <span>Base: <strong className="text-white">{totalCount}</strong> XMLs</span>
            </div>

            {/* HD Recovery / XML Import Button */}
            <button
              id="btn-import-xml"
              onClick={onOpenImportModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-medium transition-all shadow-md shadow-teal-900/30 active:scale-95"
            >
              <HardDriveDownload className="w-3.5 h-3.5" />
              <span>Importar XML / HD</span>
            </button>

            {/* Test Generator Modal Trigger */}
            <button
              id="btn-sample-gen"
              onClick={onOpenSampleModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all"
              title="Gerar novos XMLs fictícios para testar a busca e o download em massa"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Gerar Testes</span>
            </button>

            {/* Reset Data */}
            <button
              id="btn-reset-data"
              onClick={onResetData}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-all"
              title="Restaurar base de demonstração inicial"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
