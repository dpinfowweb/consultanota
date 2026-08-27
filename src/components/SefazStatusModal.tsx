import React, { useState } from 'react';
import { SefazStateStatus } from '../types/nfce';
import { X, Server, CheckCircle2, AlertTriangle, XCircle, Search, RefreshCw, Zap } from 'lucide-react';

interface SefazStatusModalProps {
  statuses: SefazStateStatus[];
  onClose: () => void;
}

export const SefazStatusModal: React.FC<SefazStatusModalProps> = ({ statuses, onClose }) => {
  const [term, setTerm] = useState('');

  const filtered = statuses.filter(
    (s) =>
      s.uf.toLowerCase().includes(term.toLowerCase()) ||
      s.ufNome.toLowerCase().includes(term.toLowerCase()) ||
      s.autorizador.toLowerCase().includes(term.toLowerCase())
  );

  const onlineCount = statuses.filter((s) => s.status === 'ONLINE').length;
  const instavelCount = statuses.filter((s) => s.status === 'INSTAVEL').length;
  const offlineCount = statuses.filter((s) => s.status === 'OFFLINE').length;

  return (
    <div id="sefaz-status-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Status dos Servidores SEFAZ de Todos os Estados (27 UFs)</h3>
              <p className="text-xs text-slate-400">Monitoramento em tempo real do ecossistema fiscal da NFC-e Modelo 65 no Brasil</p>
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

        {/* Summary Badges */}
        <div className="bg-slate-950 p-4 border-b border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{onlineCount} UFs Online</span>
            </span>

            {instavelCount > 0 && (
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg font-medium flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{instavelCount} Instável</span>
              </span>
            )}

            {offlineCount > 0 && (
              <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg font-medium flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5" />
                <span>{offlineCount} Offline</span>
              </span>
            )}
          </div>

          {/* Search UF */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrar por UF ou Estado..."
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* State Grid */}
        <div className="p-4 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((st) => (
            <div
              key={st.uf}
              className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl flex flex-col justify-between hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-800 text-white font-mono font-bold text-xs rounded border border-slate-700">
                    {st.uf}
                  </span>
                  <span className="text-xs font-semibold text-slate-200">{st.ufNome}</span>
                </div>

                {st.status === 'ONLINE' && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    ONLINE
                  </span>
                )}
                {st.status === 'INSTAVEL' && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                    INSTÁVEL
                  </span>
                )}
                {st.status === 'OFFLINE' && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                    OFFLINE
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 pt-2 border-t border-slate-900">
                <div className="flex justify-between">
                  <span>Autorizador SEFAZ:</span>
                  <strong className="text-slate-300 font-mono">{st.autorizador}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Latência Média:</span>
                  <strong className="text-emerald-400 font-mono flex items-center gap-1">
                    <Zap className="w-3 h-3" /> {st.tempoRespostaMs} ms
                  </strong>
                </div>
                <div className="flex justify-between pt-1 text-[10px]">
                  <span>Consulta Chave: <strong className="text-emerald-400">OK</strong></span>
                  <span>Download XML: <strong className="text-emerald-400">OK</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
