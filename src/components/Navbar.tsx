import React from 'react';
import { FileSearch, ShieldCheck, Download, HardDriveDownload, Server, RefreshCw, FileCode, Cpu, Sparkles } from 'lucide-react';

interface NavbarProps {
  totalCount: number;
  onlineStatesCount: number;
  onOpenSefazStatus: () => void;
  onOpenImportModal: () => void;
  onOpenSampleModal: () => void;
  onResetData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalCount,
  onlineStatesCount,
  onOpenSefazStatus,
  onOpenImportModal,
  onOpenSampleModal,
  onResetData,
}) => {
  return (
    <header id="app-header" className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <FileSearch className="h-6 w-6 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  NFC-e SEFAZ <span className="text-emerald-400 font-normal text-sm">Recuperação Fiscal Nacional</span>
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" /> Modelo 65
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Consulta e download de XMLs perdidos por formatação de HD • Todos os 27 Estados
              </p>
            </div>
          </div>

          {/* Quick Status & Actions */}
          <div className="flex flex-wrap items-center gap-2">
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
              <span>SEFAZ UFs: <strong className="text-emerald-400">{onlineStatesCount}/27</strong> Online</span>
            </button>

            {/* Total Recovered Badge */}
            <div className="px-3 py-1.5 bg-slate-800/90 border border-slate-700/80 rounded-lg text-xs text-slate-300 flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-teal-400" />
              <span>Base Local: <strong className="text-white">{totalCount}</strong> XMLs</span>
            </div>

            {/* HD Recovery / XML Import Button */}
            <button
              id="btn-import-xml"
              onClick={onOpenImportModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-medium transition-all shadow-md shadow-teal-900/30 active:scale-95"
            >
              <HardDriveDownload className="w-3.5 h-3.5" />
              <span>Restaurar HD / Importar XML</span>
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
