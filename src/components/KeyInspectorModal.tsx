import React from 'react';
import { NFCeDocument } from '../types/nfce';
import { parseAccessKey, formatChaveAcesso } from '../utils/nfceValidator';
import { X, Key, CheckCircle2, AlertCircle, Building2, MapPin, Calendar, Hash, ShieldCheck } from 'lucide-react';

interface KeyInspectorModalProps {
  doc: NFCeDocument | null;
  onClose: () => void;
}

export const KeyInspectorModal: React.FC<KeyInspectorModalProps> = ({ doc, onClose }) => {
  if (!doc) return null;

  const parsed = parseAccessKey(doc.chave);

  return (
    <div id="key-inspector-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Decomposição Técnica da Chave de Acesso</h3>
              <p className="text-xs text-slate-400">Análise fiscal dos 44 dígitos da {parsed.isNFe ? 'NF-e (Mod. 55)' : 'NFC-e (Mod. 65)'} e validação pelo Módulo 11</p>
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

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Main Key Display */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block mb-1">Chave Formatada SEFAZ</span>
            <div className="font-mono text-base sm:text-lg font-bold text-emerald-400 tracking-wider">
              {formatChaveAcesso(doc.chave)}
            </div>
          </div>

          {/* Modulo 11 Status */}
          <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
            parsed.isValid
              ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
              : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
          }`}>
            {parsed.isValid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <div className="text-xs">
              <span className="font-bold block text-white text-sm">
                {parsed.isValid ? 'Dígito Verificador Módulo 11 Confirmado!' : 'Inconsistência no DV'}
              </span>
              <span>
                DV Esperado: <strong className="font-mono">{parsed.calculatedCheckDigit}</strong> • DV Informado na Chave: <strong className="font-mono">{parsed.checkDigit}</strong>
              </span>
            </div>
          </div>

          {/* 9 Constituent Fields Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">1. Código da UF (cUF)</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.ufCode}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">{parsed.ufName}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">2. Ano e Mês (AAMM)</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.yearMonth}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Emissão: {parsed.formattedYearMonth}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">3. CNPJ Emitente</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.formattedCnpj}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Estabelecimento Comercial</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">4. Modelo Fiscal</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.model}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">{parsed.modelDescription}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">5. Série da Nota</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.serie}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Série do Documento Fiscal</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">6. Número do Documento (nNF)</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.number}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Número Sequencial: {doc.numero}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">7. Tipo de Emissão (tpEmis)</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.tpEmis}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">{parsed.tpEmisDesc}</div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">8. Código Numérico (cNF)</span>
              <div className="text-sm font-mono text-emerald-300 font-bold mt-0.5">{parsed.numericCode}</div>
              <div className="text-slate-400 text-[11px] mt-0.5">Código Aleatório de Segurança</div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
