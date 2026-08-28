import React, { useState } from 'react';
import { NFCeDocument } from '../types/nfce';
import { formatCurrency, formatDateBR, formatCNPJ, formatChaveAcesso } from '../utils/nfceValidator';
import {
  FileText, Download, Eye, FileCode, CheckSquare, Square, PackageCheck,
  FileSpreadsheet, Printer, Sparkles, Copy, Check, ShieldAlert, ShieldCheck,
  Info, ExternalLink, Key
} from 'lucide-react';

interface NfceTableProps {
  documents: NFCeDocument[];
  selectedKeys: Set<string>;
  onToggleSelectAll: () => void;
  onToggleSelectOne: (key: string) => void;
  onViewDanfe: (doc: NFCeDocument) => void;
  onViewXml: (doc: NFCeDocument) => void;
  onInspectKey: (doc: NFCeDocument) => void;
  onDownloadSingleXml: (doc: NFCeDocument) => void;
  onExportZip: () => void;
  onExportCsv: () => void;
  onPrintBatchDanfe: () => void;
  onAuditSelected: () => void;
}

export const NfceTable: React.FC<NfceTableProps> = ({
  documents,
  selectedKeys,
  onToggleSelectAll,
  onToggleSelectOne,
  onViewDanfe,
  onViewXml,
  onInspectKey,
  onDownloadSingleXml,
  onExportZip,
  onExportCsv,
  onPrintBatchDanfe,
  onAuditSelected,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isAllSelected = documents.length > 0 && selectedKeys.size === documents.length;
  const isSomeSelected = selectedKeys.size > 0;

  const totalValor = documents.reduce((acc, d) => acc + d.total.vNF, 0);
  const selectedValor = documents
    .filter((d) => selectedKeys.has(d.chave))
    .reduce((acc, d) => acc + d.total.vNF, 0);

  const copyToClipboard = (text: string, chave: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(chave);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div id="nfce-table-container" className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden mb-8">
      
      {/* Table Bar Header & Mass Export Bar */}
      <div className="bg-slate-950/80 p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            id="btn-select-all"
            type="button"
            onClick={onToggleSelectAll}
            className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            {isAllSelected ? (
              <CheckSquare className="w-4 h-4 text-emerald-400" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
            <span>Selecionar Todos ({documents.length})</span>
          </button>

          {isSomeSelected && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium">
              {selectedKeys.size} documento(s) selecionado(s) ({formatCurrency(selectedValor)})
            </span>
          )}
        </div>

        {/* Mass Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* ZIP Export */}
          <button
            id="btn-export-zip"
            type="button"
            onClick={onExportZip}
            disabled={!isSomeSelected}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-all shadow-md shadow-emerald-950/40 disabled:opacity-40 disabled:pointer-events-none active:scale-95"
            title="Compactar e baixar todos os arquivos XML selecionados num pacote ZIP seguro"
          >
            <PackageCheck className="w-4 h-4" />
            <span>Baixar em ZIP ({selectedKeys.size})</span>
          </button>

          {/* Excel / CSV Export */}
          <button
            id="btn-export-csv"
            type="button"
            onClick={onExportCsv}
            disabled={!isSomeSelected}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:pointer-events-none"
            title="Exportar planilha Excel/CSV com o resumo fiscal completo"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Planilha Excel / CSV</span>
          </button>

          {/* Print Batch DANFEs */}
          <button
            id="btn-print-batch"
            type="button"
            onClick={onPrintBatchDanfe}
            disabled={!isSomeSelected}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:pointer-events-none"
            title="Imprimir DANFEs da NFC-e dos selecionados"
          >
            <Printer className="w-3.5 h-3.5 text-teal-400" />
            <span>Imprimir DANFEs</span>
          </button>

          {/* AI Audit */}
          <button
            id="btn-audit-ai"
            type="button"
            onClick={onAuditSelected}
            disabled={!isSomeSelected}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:pointer-events-none"
            title="Auditar notas selecionadas com Inteligência Artificial"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Auditoria Fiscal IA</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      {documents.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
          <Info className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-200 mb-1">Nenhum Documento Fiscal Encontrado</h3>
          <p className="text-xs max-w-md mx-auto text-slate-400 mb-4">
            Ajuste os parâmetros de busca por chave de 44 dígitos da NF-e (Mod. 55) ou NFC-e (Mod. 65) ou altere o período e os filtros para consultar seus XMLs.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th scope="col" className="p-3.5 text-center w-10">
                  <span className="sr-only">Seleção</span>
                </th>
                <th scope="col" className="p-3.5">Modelo & Status</th>
                <th scope="col" className="p-3.5">Chave de Acesso (44 Dígitos)</th>
                <th scope="col" className="p-3.5">Nº / Série</th>
                <th scope="col" className="p-3.5">Emitente & Destinatário</th>
                <th scope="col" className="p-3.5">UF & Emissão</th>
                <th scope="col" className="p-3.5 text-right">Valor Total</th>
                <th scope="col" className="p-3.5 text-center">Origem</th>
                <th scope="col" className="p-3.5 text-right pr-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {documents.map((doc) => {
                const isSelected = selectedKeys.has(doc.chave);
                const isCopied = copiedKey === doc.chave;
                const isNFe = doc.modelo === '55';

                return (
                  <tr
                    key={doc.chave}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isSelected ? 'bg-slate-800/30' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="p-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleSelectOne(doc.chave)}
                        className="text-slate-400 hover:text-white"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600" />
                        )}
                      </button>
                    </td>

                    {/* Modelo & Status Badge */}
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isNFe
                            ? 'bg-blue-950 text-blue-300 border-blue-800'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        }`}>
                          {isNFe ? 'NF-e (Mod 55)' : 'NFC-e (Mod 65)'}
                        </span>

                        {doc.status === '100' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <ShieldCheck className="w-3 h-3" /> Autorizada (100)
                          </span>
                        )}
                        {doc.status === '101' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <ShieldAlert className="w-3 h-3" /> Cancelada (101)
                          </span>
                        )}
                        {doc.status === '102' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Inutilizada (102)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Chave de Acesso */}
                    <td className="p-3.5 font-mono">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onInspectKey(doc)}
                          className="hover:text-emerald-400 transition-colors text-slate-200 text-left font-medium hover:underline text-[11px]"
                          title="Clique para decompor os campos da chave de acesso"
                        >
                          {formatChaveAcesso(doc.chave)}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(doc.chave, doc.chave)}
                          className="p-1 text-slate-500 hover:text-slate-200 rounded transition-colors"
                          title="Copiar Chave de Acesso"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>Prot: <strong className="text-slate-400">{doc.protocolo}</strong></span>
                        <span>• Digest: <span className="font-mono">{doc.digestValue.slice(0, 10)}...</span></span>
                      </div>
                    </td>

                    {/* Nº / Série */}
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-200">Nº {doc.numero}</div>
                      <div className="text-[10px] text-slate-500">Série {doc.serie}</div>
                    </td>

                    {/* Emitente & Destinatário */}
                    <td className="p-3.5 max-w-[220px]">
                      <div className="font-semibold text-white truncate" title={doc.emitente.xNome}>
                        {doc.emitente.xNome}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        CNPJ: {formatCNPJ(doc.emitente.cnpj)}
                      </div>
                      {doc.destinatario && doc.destinatario.xNome !== 'CONSUMIDOR FINAL' && (
                        <div className="text-[10px] text-teal-400 truncate mt-0.5" title={`Dest: ${doc.destinatario.xNome}`}>
                          Dest: {doc.destinatario.xNome}
                        </div>
                      )}
                    </td>

                    {/* UF & Date */}
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-medium text-slate-200">
                        {formatDateBR(doc.dataEmissao)}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-semibold">
                        UF: {doc.uf} (SEFAZ-{doc.uf})
                      </div>
                    </td>

                    {/* Total Value */}
                    <td className="p-3.5 text-right font-semibold text-white whitespace-nowrap">
                      <div className="text-sm text-emerald-400">{formatCurrency(doc.total.vNF)}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {doc.itens.length} {doc.itens.length === 1 ? 'item' : 'itens'}
                      </div>
                    </td>

                    {/* Origem Recuperação */}
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                        {doc.origemRecuperacao === 'SEFAZ_ONLINE' && 'SEFAZ Direct'}
                        {doc.origemRecuperacao === 'BACKUP_LOCAL' && 'HD Backup'}
                        {doc.origemRecuperacao === 'CONSULTA_DIRETA' && 'Consulta Chave'}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="p-3.5 text-right pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {/* DANFE Receipt */}
                        <button
                          type="button"
                          onClick={() => onViewDanfe(doc)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all"
                          title={isNFe ? 'Visualizar DANFE NF-e (Modelo 55 - A4)' : 'Visualizar DANFE NFC-e (Cupom Fiscal)'}
                        >
                          <Eye className="w-3.5 h-3.5 text-teal-400" />
                        </button>

                        {/* View XML Code */}
                        <button
                          type="button"
                          onClick={() => onViewXml(doc)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all"
                          title="Visualizar Código W3C XML"
                        >
                          <FileCode className="w-3.5 h-3.5 text-amber-400" />
                        </button>

                        {/* Download single XML */}
                        <button
                          type="button"
                          onClick={() => onDownloadSingleXml(doc)}
                          className="p-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 rounded-lg transition-all"
                          title="Baixar arquivo XML (.xml)"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Table Footer Metrics */}
      <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
        <div>
          Exibindo <strong className="text-white">{documents.length}</strong> documentos fiscais (NF-e / NFC-e) recuperados
        </div>
        <div className="flex items-center gap-4">
          <span>Soma Total: <strong className="text-emerald-400 font-semibold">{formatCurrency(totalValor)}</strong></span>
          <span>Média por Nota: <strong className="text-slate-200 font-semibold">{formatCurrency(documents.length > 0 ? totalValor / documents.length : 0)}</strong></span>
        </div>
      </div>

    </div>
  );
};
