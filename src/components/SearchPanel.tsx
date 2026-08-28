import React, { useState } from 'react';
import { Search, Key, Calendar, Building2, MapPin, Filter, RotateCcw, FileCheck, Layers, AlertCircle, CheckCircle2, Zap, User } from 'lucide-react';
import { SearchFilters } from '../types/nfce';
import { UserSession } from '../types/auth';
import { validateAccessKey, parseAccessKey, UF_MAP } from '../utils/nfceValidator';

interface SearchPanelProps {
  filters: SearchFilters;
  onFilterChange: (newFilters: SearchFilters) => void;
  onSearch: () => void;
  onResetFilters: () => void;
  isSearching: boolean;
  session?: UserSession;
  onOpenLoginModal?: () => void;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({
  filters,
  onFilterChange,
  onSearch,
  onResetFilters,
  isSearching,
  session,
  onOpenLoginModal,
}) => {
  const [activeTab, setActiveTab] = useState<'chave' | 'periodo'>('chave');

  const handleTabChange = (tab: 'chave' | 'periodo') => {
    setActiveTab(tab);
    onFilterChange({ ...filters, tipoConsulta: tab });
  };

  // Inspect key if user typed a single 44 digit key in key mode
  const cleanSingleKey = filters.chaveOuLista.replace(/\D/g, '');
  const isSingle44Key = cleanSingleKey.length === 44;
  const keyValidation = isSingle44Key ? validateAccessKey(cleanSingleKey) : null;
  const keyParsed = isSingle44Key ? parseAccessKey(cleanSingleKey) : null;

  const handleQuickPreset = (preset: 'hoje' | '7dias' | 'esteMes' | '3meses' | 'todos') => {
    const now = new Date();
    let start = '';
    let end = now.toISOString().split('T')[0];

    if (preset === 'hoje') {
      start = end;
    } else if (preset === '7dias') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().split('T')[0];
    } else if (preset === 'esteMes') {
      start = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-01`;
    } else if (preset === '3meses') {
      const d = new Date();
      d.setMonth(d.getMonth() - 3);
      start = d.toISOString().split('T')[0];
    } else if (preset === 'todos') {
      start = '';
      end = '';
    }

    onFilterChange({
      ...filters,
      dataInicio: start,
      dataFim: end,
    });
  };

  return (
    <div id="search-panel" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl mb-6 text-slate-200">
      
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-5 gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Consulta e Localização de XMLs NF-e / NFC-e</span>
                <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded-full font-mono">
                  Mod. 55 & 65
                </span>
              </h2>
              {session?.isLoggedIn ? (
                <span className="hidden sm:inline-flex text-[10px] bg-teal-950/80 text-teal-300 border border-teal-700/60 px-2 py-0.5 rounded-full items-center gap-1 font-medium">
                  <Building2 className="w-3 h-3 text-teal-400" />
                  {session.user?.companyName || session.user?.name}
                </span>
              ) : (
                <span className="hidden sm:inline-flex text-[10px] bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-full items-center gap-1 font-medium">
                  <Zap className="w-3 h-3 text-emerald-400" />
                  Modo Acesso Rápido Sem Login
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Consulte e recupere notas fiscais eletrônicas (NF-e Mod. 55 e NFC-e Mod. 65) diretamente da SEFAZ</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="inline-flex p-1 bg-slate-950 border border-slate-800 rounded-xl text-xs font-medium">
          <button
            id="tab-busca-chave"
            type="button"
            onClick={() => handleTabChange('chave')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'chave'
                ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Por Chave de Acesso (44 Dígitos / Lote)</span>
          </button>

          <button
            id="tab-busca-periodo"
            type="button"
            onClick={() => handleTabChange('periodo')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'periodo'
                ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Por Período e CNPJ</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Por Chave de Acesso */}
      {activeTab === 'chave' && (
        <div className="space-y-4">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1.5 gap-1">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <span>Chave de Acesso Única ou Lista de Chaves (NF-e Mod. 55 ou NFC-e Mod. 65):</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-1.5 py-0.2 rounded font-mono">
                  44 dígitos
                </span>
              </label>
              
              {/* Quick Sample Key Buttons */}
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-500">Exemplos:</span>
                <button
                  type="button"
                  onClick={() => onFilterChange({ ...filters, chaveOuLista: '35260845890123000188550010000084201000104212' })}
                  className="px-2 py-0.5 rounded bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800 transition-colors font-medium"
                  title="Inserir chave de teste de NF-e (Modelo 55)"
                >
                  + Exemplo NF-e (Mod. 55)
                </button>
                <button
                  type="button"
                  onClick={() => onFilterChange({ ...filters, chaveOuLista: '35260812345678000195650010000010421123456789' })}
                  className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 transition-colors font-medium"
                  title="Inserir chave de teste de NFC-e (Modelo 65)"
                >
                  + Exemplo NFC-e (Mod. 65)
                </button>
                <button
                  type="button"
                  onClick={() => onFilterChange({ ...filters, chaveOuLista: '35260845890123000188550010000084201000104212\n35260812345678000195650010000010421123456789\n31260833445566000199550020000015301000188998' })}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors font-medium hidden md:inline-block"
                  title="Inserir lote misto de chaves (NF-e 55 + NFC-e 65)"
                >
                  + Lote Misto (55 + 65)
                </button>
              </div>
            </div>

            <textarea
              id="input-chave-acesso"
              rows={3}
              value={filters.chaveOuLista}
              onChange={(e) => onFilterChange({ ...filters, chaveOuLista: e.target.value })}
              placeholder="Cole a chave de 44 dígitos da NF-e (Mod. 55) ou NFC-e (Mod. 65) ou cole várias chaves, uma por linha..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm font-mono text-emerald-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Validation Banner if 44 digits */}
          {isSingle44Key && keyValidation && (
            <div className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 transition-all ${
              keyValidation.isValid
                ? keyValidation.isNFe
                  ? 'bg-blue-950/40 border-blue-800/80 text-blue-200'
                  : 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
            }`}>
              {keyValidation.isValid ? (
                <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${keyValidation.isNFe ? 'text-blue-400' : 'text-emerald-400'}`} />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <div className="font-semibold text-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span>{keyValidation.isValid ? 'Chave de Acesso VÁLIDA (Dígito Verificador OK - Módulo 11)' : 'Inconsistência na Chave de Acesso'}</span>
                    {keyValidation.isValid && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                        keyValidation.isNFe
                          ? 'bg-blue-900/60 text-blue-300 border-blue-700'
                          : 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
                      }`}>
                        {keyValidation.isNFe ? 'NF-e (Modelo 55)' : 'NFC-e (Modelo 65)'}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700">UF: {keyParsed?.ufAbbr} ({keyParsed?.ufName})</span>
                </div>
                {keyValidation.isValid ? (
                  <p className="mt-1 text-slate-300">
                    <strong className="text-white">{keyParsed?.modelDescription}</strong> • CNPJ Emitente: <strong className="text-white font-mono">{keyParsed?.formattedCnpj}</strong> • Período: <strong className="text-white">{keyParsed?.formattedYearMonth}</strong> • Nota Nº: <strong className="text-white font-mono">{keyParsed?.number}</strong> (Série {keyParsed?.serie})
                  </p>
                ) : (
                  <p className="mt-1 text-rose-300 font-medium">{keyValidation.message}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Por Período de Emissão e CNPJ */}
      {activeTab === 'periodo' && (
        <div className="space-y-4">
          
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 text-[11px] font-medium mr-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-teal-400" /> Períodos Rápidos:
            </span>
            {[
              { id: 'hoje', label: 'Hoje' },
              { id: '7dias', label: 'Últimos 7 dias' },
              { id: 'esteMes', label: 'Este Mês' },
              { id: '3meses', label: 'Últimos 3 Meses' },
              { id: 'todos', label: 'Todo o Período' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleQuickPreset(p.id as any)}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md text-slate-300 transition-all hover:text-white"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Start Date */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Data Inicial de Emissão:</label>
              <input
                type="date"
                value={filters.dataInicio}
                onChange={(e) => onFilterChange({ ...filters, dataInicio: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Data Final de Emissão:</label>
              <input
                type="date"
                value={filters.dataFim}
                onChange={(e) => onFilterChange({ ...filters, dataFim: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Estado (UF) */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Estado (UF da SEFAZ):
              </label>
              <select
                value={filters.uf}
                onChange={(e) => onFilterChange({ ...filters, uf: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="TODOS">Todos os 27 Estados (Nacional)</option>
                {Object.entries(UF_MAP).map(([code, info]) => (
                  <option key={code} value={info.name.slice(-3, -1)}>
                    {info.name}
                  </option>
                ))}
              </select>
            </div>

            {/* CNPJ Emitente */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-teal-400" />
                  CNPJ do Emitente:
                </label>
                {session?.user?.cnpj && (
                  <button
                    type="button"
                    onClick={() => onFilterChange({ ...filters, cnpjEmitente: session.user?.cnpj || '' })}
                    className="text-[10px] text-teal-400 hover:text-teal-300 font-semibold underline"
                    title="Preencher com o CNPJ do meu perfil"
                  >
                    Usar meu CNPJ
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Ex: 12.345.678/0001-95"
                value={filters.cnpjEmitente}
                onChange={(e) => onFilterChange({ ...filters, cnpjEmitente: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          {/* Secondary Filters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2 border-t border-slate-800/80">
            {/* Modelo do Documento */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Modelo Fiscal:</label>
              <select
                value={filters.modeloDoc || 'TODOS'}
                onChange={(e) => onFilterChange({ ...filters, modeloDoc: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="TODOS">Todos (NF-e 55 + NFC-e 65)</option>
                <option value="55">NF-e (Modelo 55 - Mercantil)</option>
                <option value="65">NFC-e (Modelo 65 - Consumidor)</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Status SEFAZ:</label>
              <select
                value={filters.status}
                onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="TODOS">Todos os Status</option>
                <option value="100">100 - Autorizada o uso</option>
                <option value="101">101 - Cancelada pelo Emitente</option>
                <option value="102">102 - Inutilizada de Numeração</option>
              </select>
            </div>

            {/* Min Value */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Valor Mínimo (R$):</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={filters.valorMin}
                onChange={(e) => onFilterChange({ ...filters, valorMin: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Max Value */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Valor Máximo (R$):</label>
              <input
                type="number"
                step="0.01"
                placeholder="10000.00"
                value={filters.valorMax}
                onChange={(e) => onFilterChange({ ...filters, valorMax: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Product Item Keyword */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Item / Produto na Nota:</label>
              <input
                type="text"
                placeholder="Ex: Farinha, Café, Servidor..."
                value={filters.termoItem}
                onChange={(e) => onFilterChange({ ...filters, termoItem: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between pt-4 mt-4 border-t border-slate-800 gap-3">
        <div className="text-xs text-slate-400 flex items-center gap-1.5">
          <FileCheck className="w-4 h-4 text-emerald-400" />
          <span>Serviço nacional de consulta direta à SEFAZ com validação de assinatura e esquema XML W3C.</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            id="btn-reset-filters"
            type="button"
            onClick={onResetFilters}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar Filtros</span>
          </button>

          <button
            id="btn-submit-search"
            type="button"
            onClick={onSearch}
            disabled={isSearching}
            className="flex-1 sm:flex-none px-6 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
          >
            {isSearching ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Consultando SEFAZ...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Consultar e Recuperar XMLs</span>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
