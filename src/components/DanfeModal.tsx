import React, { useRef } from 'react';
import { NFCeDocument } from '../types/nfce';
import { formatCurrency, formatDateBR, formatCNPJ, formatChaveAcesso } from '../utils/nfceValidator';
import { X, Printer, Download, ShieldCheck, QrCode, FileText, CheckCircle, Barcode } from 'lucide-react';

interface DanfeModalProps {
  documents: NFCeDocument[];
  onClose: () => void;
  onDownloadXml: (doc: NFCeDocument) => void;
}

export const DanfeModal: React.FC<DanfeModalProps> = ({
  documents,
  onClose,
  onDownloadXml,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!documents || documents.length === 0) return null;

  const handlePrint = () => {
    window.print();
  };

  const hasNFe = documents.some((d) => d.modelo === '55');

  return (
    <div id="danfe-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className={`bg-slate-900 border border-slate-800 rounded-2xl w-full max-h-[94vh] flex flex-col shadow-2xl text-slate-200 ${
        hasNFe ? 'max-w-4xl' : 'max-w-3xl'
      }`}>
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Visualizador DANFE</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-mono">
                  {documents.length === 1 ? (documents[0].modelo === '55' ? 'NF-e (Mod. 55)' : 'NFC-e (Mod. 65)') : 'NF-e / NFC-e'}
                </span>
              </h3>
              <p className="text-xs text-slate-400">Documento Auxiliar da Nota Fiscal Eletrônica ({documents.length} documento(s))</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-print-danfe"
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/50"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir DANFE / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-8 print:p-0 print:overflow-visible" ref={printRef}>
          {documents.map((doc, docIdx) => {
            const isNFe = doc.modelo === '55';

            if (isNFe) {
              // ==================== LAYOUT DANFE NF-E (MODELO 55 - A4) ====================
              return (
                <div
                  key={doc.chave}
                  className="bg-white text-slate-950 p-6 rounded-xl shadow-lg w-full mx-auto font-sans border-2 border-slate-400 text-[11px] leading-tight print:shadow-none print:border-none print:w-full print:p-2"
                >
                  {/* Canhoto de Recebimento */}
                  <div className="border border-slate-900 mb-3 text-[10px]">
                    <div className="p-1.5 border-b border-slate-900 bg-slate-100 flex justify-between font-bold">
                      <span>RECEBEMOS DE {doc.emitente.xNome} OS PRODUTOS CONSTANTES DA NOTA FISCAL INDICADA AO LADO</span>
                      <span className="font-mono">NF-e Nº {doc.numero} • SÉRIE {doc.serie}</span>
                    </div>
                    <div className="grid grid-cols-12 divide-x divide-slate-900">
                      <div className="col-span-3 p-1.5">
                        <span className="text-[9px] text-slate-600 block">DATA DE RECEBIMENTO:</span>
                        <div className="h-5" />
                      </div>
                      <div className="col-span-9 p-1.5">
                        <span className="text-[9px] text-slate-600 block">IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR:</span>
                        <div className="h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Header Box: Emitente + DANFE Box + Chave & Barcode */}
                  <div className="grid grid-cols-12 border border-slate-900 mb-3 divide-x divide-slate-900">
                    {/* Emitente */}
                    <div className="col-span-5 p-2.5 space-y-1">
                      <h4 className="font-black text-xs uppercase text-slate-900 leading-tight">{doc.emitente.xNome}</h4>
                      <p className="text-[10px] text-slate-700">
                        {doc.emitente.endereco.xLgr}, {doc.emitente.endereco.nro} - {doc.emitente.endereco.xBairro}
                      </p>
                      <p className="text-[10px] text-slate-700">
                        {doc.emitente.endereco.xMun} / {doc.emitente.endereco.uf} - CEP: {doc.emitente.endereco.cep}
                      </p>
                      <div className="pt-1 text-[10px] text-slate-800 font-semibold">
                        <span>CNPJ: <strong>{formatCNPJ(doc.emitente.cnpj)}</strong></span>
                        <span className="ml-2">IE: <strong>{doc.emitente.ie}</strong></span>
                      </div>
                    </div>

                    {/* Bloco Central DANFE */}
                    <div className="col-span-3 p-2 text-center flex flex-col justify-between bg-slate-50">
                      <div>
                        <h2 className="font-black text-base tracking-widest text-slate-950">DANFE</h2>
                        <p className="text-[9px] font-semibold text-slate-700 leading-tight">DOCUMENTO AUXILIAR DA NOTA FISCAL ELETRÔNICA</p>
                      </div>
                      <div className="my-1 border border-slate-900 p-1 text-[10px] inline-block font-bold">
                        <span>1 - SAÍDA</span>
                      </div>
                      <div className="text-[10px] font-mono font-bold">
                        <div>Nº <strong>{doc.numero.toString().padStart(9, '0')}</strong></div>
                        <div>SÉRIE <strong>{doc.serie}</strong> • FOLHA 1/1</div>
                      </div>
                    </div>

                    {/* Chave de Acesso e Código de Barras */}
                    <div className="col-span-4 p-2 flex flex-col justify-between">
                      <div className="text-center">
                        {/* Simulated Barcode */}
                        <div className="bg-slate-950 text-white p-1 rounded font-mono text-[9px] flex items-center justify-center gap-1 mb-1 tracking-widest">
                          <span className="font-mono text-xs">|| | ||| | |||| || || | ||| |||| | ||| ||</span>
                        </div>
                        <div className="text-[9px] font-bold text-slate-700 uppercase">CHAVE DE ACESSO</div>
                        <div className="font-mono font-bold text-[10px] text-slate-950 break-all bg-slate-100 p-1 border border-slate-300 rounded">
                          {formatChaveAcesso(doc.chave)}
                        </div>
                      </div>

                      <div className="mt-2 text-[9px] text-slate-700 border-t border-slate-300 pt-1">
                        <p>Consulta de autenticidade no portal nacional da NF-e:</p>
                        <p className="font-bold text-emerald-800">www.nfe.fazenda.gov.br/portal</p>
                        <p className="mt-0.5 text-slate-900 font-semibold">Prot. Aut.: {doc.protocolo} - {formatDateBR(doc.dataProtocolo)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Natureza da Operação */}
                  <div className="border border-slate-900 p-1.5 mb-3 bg-slate-50 flex justify-between items-center text-[10px]">
                    <div>
                      <span className="text-[9px] text-slate-600 block">NATUREZA DA OPERAÇÃO:</span>
                      <strong className="font-bold text-slate-900">VENDA DE MERCADORIAS E PRODUTOS</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-600 block">PROTOCOLO DE HOMOLOGAÇÃO:</span>
                      <strong className="font-mono text-slate-900">{doc.protocolo}</strong>
                    </div>
                  </div>

                  {/* Destinatário / Remetente */}
                  <div className="border border-slate-900 mb-3 text-[10px]">
                    <div className="p-1 bg-slate-200 font-bold border-b border-slate-900 uppercase">
                      DESTINATÁRIO / REMETENTE
                    </div>
                    <div className="grid grid-cols-12 p-1.5 gap-2">
                      <div className="col-span-7">
                        <span className="text-[9px] text-slate-600 block">NOME / RAZÃO SOCIAL:</span>
                        <strong className="text-slate-950 font-bold">{doc.destinatario?.xNome || 'DESTINATARIO DIVERSOS'}</strong>
                      </div>
                      <div className="col-span-3">
                        <span className="text-[9px] text-slate-600 block">CNPJ / CPF:</span>
                        <strong className="font-mono">{formatCNPJ(doc.destinatario?.cpfCnpj || '00000000000000')}</strong>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[9px] text-slate-600 block">DATA EMISSÃO:</span>
                        <strong>{formatDateBR(doc.dataEmissao)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Cálculo do Imposto */}
                  <div className="border border-slate-900 mb-3 text-[10px]">
                    <div className="p-1 bg-slate-200 font-bold border-b border-slate-900 uppercase">
                      CÁLCULO DO IMPOSTO
                    </div>
                    <div className="grid grid-cols-5 divide-x divide-slate-900 text-center p-1 font-semibold">
                      <div>
                        <span className="text-[9px] text-slate-600 block">BASE CÁLC. ICMS</span>
                        <span>{formatCurrency(doc.total.vProd)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-600 block">VALOR DO ICMS</span>
                        <span>{formatCurrency(doc.total.vICMS)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-600 block">VALOR DO PIS</span>
                        <span>{formatCurrency(doc.total.vPIS)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-600 block">VALOR DA COFINS</span>
                        <span>{formatCurrency(doc.total.vCOFINS)}</span>
                      </div>
                      <div className="bg-slate-100">
                        <span className="text-[9px] text-slate-800 font-bold block">VALOR TOTAL DA NOTA</span>
                        <span className="text-sm font-black text-emerald-800">{formatCurrency(doc.total.vNF)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Dados dos Produtos / Serviços */}
                  <div className="border border-slate-900 mb-3 text-[10px]">
                    <div className="p-1 bg-slate-200 font-bold border-b border-slate-900 uppercase">
                      DADOS DOS PRODUTOS / SERVIÇOS
                    </div>
                    <table className="w-full text-left">
                      <thead className="bg-slate-100 border-b border-slate-400 text-[9px] uppercase font-bold text-slate-800">
                        <tr>
                          <th className="p-1 w-16">CÓDIGO</th>
                          <th className="p-1">DESCRIÇÃO DO PRODUTO / SERVIÇO</th>
                          <th className="p-1 w-16">NCM/SH</th>
                          <th className="p-1 w-12">CFOP</th>
                          <th className="p-1 w-10 text-center">UN</th>
                          <th className="p-1 w-12 text-right">QTD</th>
                          <th className="p-1 w-20 text-right">V. UNIT</th>
                          <th className="p-1 w-20 text-right">V. TOTAL</th>
                          <th className="p-1 w-16 text-right">ALIQ ICMS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-[10px]">
                        {doc.itens.map((it) => (
                          <tr key={it.nItem}>
                            <td className="p-1 font-mono">{it.cProd}</td>
                            <td className="p-1 font-semibold">{it.xProd}</td>
                            <td className="p-1 font-mono">{it.NCM}</td>
                            <td className="p-1 font-mono">{it.CFOP}</td>
                            <td className="p-1 text-center">{it.uCom}</td>
                            <td className="p-1 text-right font-mono">{it.qCom}</td>
                            <td className="p-1 text-right font-mono">{formatCurrency(it.vUnCom)}</td>
                            <td className="p-1 text-right font-mono font-bold">{formatCurrency(it.vProd)}</td>
                            <td className="p-1 text-right font-mono">18,00%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Dados Adicionais */}
                  <div className="border border-slate-900 p-2 text-[10px] bg-slate-50">
                    <span className="font-bold text-[9px] text-slate-800 uppercase block mb-0.5">DADOS ADICIONAIS / INFORMAÇÕES COMPLEMENTARES</span>
                    <p className="text-slate-700">
                      Documento emitido por ME ou EPP optante pelo Simples Nacional ou Regime Normal. Valor aproximado dos tributos federais, estaduais e municipais: {formatCurrency(doc.total.vTotTrib)} conforme Lei 12.741/2012. Chave de acesso validada: {doc.chave}.
                    </p>
                  </div>

                  {docIdx < documents.length - 1 && (
                    <div className="my-6 border-b-2 border-dashed border-slate-400 print:break-after-page" />
                  )}
                </div>
              );
            }

            // ==================== LAYOUT DANFE NFC-E (MODELO 65 - CUPOM TÉRMICO) ====================
            return (
              <div
                key={doc.chave}
                className="bg-white text-slate-950 p-6 rounded-xl shadow-lg max-w-lg mx-auto font-sans border border-slate-300 text-xs tracking-tight print:shadow-none print:border-none print:w-full print:max-w-none print:p-2"
              >
                {/* Thermal Cupom Header */}
                <div className="text-center border-b border-dashed border-slate-400 pb-3 mb-3">
                  <h4 className="font-extrabold text-sm uppercase text-slate-900">{doc.emitente.xNome}</h4>
                  <p className="text-[11px] text-slate-700">CNPJ: {formatCNPJ(doc.emitente.cnpj)} • IE: {doc.emitente.ie}</p>
                  <p className="text-[11px] text-slate-600">
                    {doc.emitente.endereco.xLgr}, {doc.emitente.endereco.nro} - {doc.emitente.endereco.xBairro}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {doc.emitente.endereco.xMun}/{doc.emitente.endereco.uf} - CEP: {doc.emitente.endereco.cep}
                  </p>
                </div>

                {/* Title Section */}
                <div className="text-center border-b border-dashed border-slate-400 pb-2 mb-3">
                  <p className="font-bold text-xs uppercase tracking-wider text-slate-900">
                    DANFE NFC-e - Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica
                  </p>
                  <p className="text-[10px] text-slate-600 italic">
                    Não Permite Aproveitamento de Crédito de ICMS
                  </p>
                </div>

                {/* Items Table */}
                <div className="border-b border-dashed border-slate-400 pb-3 mb-3">
                  <div className="grid grid-cols-12 font-bold border-b border-slate-300 pb-1 text-[10px] uppercase text-slate-800">
                    <span className="col-span-2">CÓD</span>
                    <span className="col-span-5">DESCRIÇÃO</span>
                    <span className="col-span-1 text-center">QTD</span>
                    <span className="col-span-2 text-right">UN</span>
                    <span className="col-span-2 text-right">TOTAL</span>
                  </div>

                  <div className="divide-y divide-slate-200 text-[11px] py-1">
                    {doc.itens.map((it) => (
                      <div key={it.nItem} className="grid grid-cols-12 py-1 items-center">
                        <span className="col-span-2 font-mono text-[10px] text-slate-600">{it.cProd}</span>
                        <span className="col-span-5 font-semibold text-slate-900 truncate" title={it.xProd}>{it.xProd}</span>
                        <span className="col-span-1 text-center">{it.qCom} {it.uCom}</span>
                        <span className="col-span-2 text-right font-mono text-[10px]">{formatCurrency(it.vUnCom)}</span>
                        <span className="col-span-2 text-right font-bold font-mono">{formatCurrency(it.vProd)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="border-b border-dashed border-slate-400 pb-3 mb-3 space-y-1 font-semibold text-slate-800">
                  <div className="flex justify-between">
                    <span>QTD. TOTAL DE ITENS:</span>
                    <span>{doc.itens.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VALOR TOTAL R$:</span>
                    <span>{formatCurrency(doc.total.vProd)}</span>
                  </div>
                  {doc.total.vDesc > 0 && (
                    <div className="flex justify-between text-rose-700">
                      <span>DESCONTOS R$:</span>
                      <span>- {formatCurrency(doc.total.vDesc)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-950 border-t border-slate-300 pt-1">
                    <span>VALOR A PAGAR R$:</span>
                    <span>{formatCurrency(doc.total.vNF)}</span>
                  </div>

                  {/* Pagamentos */}
                  <div className="pt-2 border-t border-slate-200">
                    <div className="text-[10px] font-bold text-slate-600 uppercase">FORMA DE PAGAMENTO:</div>
                    {doc.pagamentos.map((pag, idx) => (
                      <div key={idx} className="flex justify-between text-xs font-normal">
                        <span>{pag.tPagDesc}</span>
                        <span className="font-mono font-bold">{formatCurrency(pag.vPag)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tax IBPT Info */}
                <div className="text-[10px] text-slate-600 border-b border-dashed border-slate-400 pb-2 mb-3 bg-slate-100 p-2 rounded">
                  <p>Tributos Totais Incidentes (Lei Federal 12.741/2012 IBPT): <strong>{formatCurrency(doc.total.vTotTrib)}</strong></p>
                  <p className="mt-0.5">ICMS: {formatCurrency(doc.total.vICMS)} • PIS: {formatCurrency(doc.total.vPIS)} • COFINS: {formatCurrency(doc.total.vCOFINS)}</p>
                </div>

                {/* NFC-e Metadata & SEFAZ Protocol */}
                <div className="text-center space-y-1 border-b border-dashed border-slate-400 pb-3 mb-3">
                  <p className="font-bold text-xs text-slate-900">
                    NFC-e Nº <span className="font-mono">{doc.numero}</span> • Série <span className="font-mono">{doc.serie}</span> • Emissão <span className="font-mono">{formatDateBR(doc.dataEmissao)}</span>
                  </p>
                  <div className="p-1.5 bg-emerald-50 border border-emerald-300 rounded text-emerald-900 text-[10px] font-medium flex items-center justify-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Protocolo SEFAZ-{doc.uf}: <strong>{doc.protocolo}</strong> ({formatDateBR(doc.dataProtocolo)})</span>
                  </div>
                </div>

                {/* Chave de Acesso & QR Code */}
                <div className="text-center space-y-2">
                  <div>
                    <p className="text-[10px] font-bold text-slate-700 uppercase">Consulte pela Chave de Acesso em:</p>
                    <p className="text-[10px] font-mono text-emerald-800 underline break-all">
                      https://www.sefaz.{doc.uf.toLowerCase()}.gov.br/nfce/consulta
                    </p>
                    <p className="text-[11px] font-mono font-bold text-slate-900 tracking-wider bg-slate-100 p-1.5 rounded mt-1 border border-slate-300">
                      {formatChaveAcesso(doc.chave)}
                    </p>
                  </div>

                  {/* QR Code Graphic Representation */}
                  <div className="pt-2 flex flex-col items-center justify-center">
                    <div className="w-32 h-32 border-2 border-slate-900 p-1 flex items-center justify-center bg-white rounded shadow-inner">
                      <div className="w-full h-full bg-slate-900 p-1 flex items-center justify-center text-white">
                        <QrCode className="w-24 h-24 text-slate-950 bg-white p-1 rounded" />
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-500 mt-1">Consulta via Leitor QR Code da SEFAZ</p>
                  </div>
                </div>

                {docIdx < documents.length - 1 && (
                  <div className="my-6 border-b-2 border-dashed border-slate-400 print:break-after-page" />
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

