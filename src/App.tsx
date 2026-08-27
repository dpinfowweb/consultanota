import React, { useState, useEffect } from 'react';
import { NFCeDocument, SearchFilters, SefazStateStatus } from './types/nfce';
import { repository } from './utils/mockNfceDatabase';
import { exportXMLsToZip, exportManifestToCSV, downloadSingleXML } from './utils/exporter';
import { Navbar } from './components/Navbar';
import { SearchPanel } from './components/SearchPanel';
import { NfceTable } from './components/NfceTable';
import { DanfeModal } from './components/DanfeModal';
import { XmlViewerModal } from './components/XmlViewerModal';
import { KeyInspectorModal } from './components/KeyInspectorModal';
import { SefazStatusModal } from './components/SefazStatusModal';
import { XmlImportModal } from './components/XmlImportModal';
import { AuditReportModal } from './components/AuditReportModal';
import { GenerateSampleModal } from './components/GenerateSampleModal';
import {
  ShieldCheck, HardDriveDownload, Download, FileSpreadsheet, PackageCheck,
  Search, Info, CheckCircle2, AlertCircle, RefreshCw, FileText, HelpCircle, Layers
} from 'lucide-react';

const INITIAL_FILTERS: SearchFilters = {
  tipoConsulta: 'chave',
  chaveOuLista: '',
  dataInicio: '',
  dataFim: '',
  cnpjEmitente: '',
  cpfCnpjDestinatario: '',
  uf: 'TODOS',
  status: 'TODOS',
  valorMin: '',
  valorMax: '',
  termoItem: '',
  origem: 'TODOS',
};

export default function App() {
  const [documents, setDocuments] = useState<NFCeDocument[]>([]);
  const [sefazStatuses, setSefazStatuses] = useState<SefazStateStatus[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [isSearching, setIsSearching] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [showSefazStatus, setShowSefazStatus] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [inspectDoc, setInspectDoc] = useState<NFCeDocument | null>(null);
  const [viewXmlDoc, setViewXmlDoc] = useState<NFCeDocument | null>(null);
  const [viewDanfeDocs, setViewDanfeDocs] = useState<NFCeDocument[] | null>(null);
  const [auditDocs, setAuditDocs] = useState<NFCeDocument[] | null>(null);

  // Load Initial Repository
  useEffect(() => {
    const allDocs = repository.getAll();
    setDocuments(allDocs);
    setSefazStatuses(repository.getSefazStatus());
    setSelectedKeys(new Set(allDocs.map((d) => d.chave)));
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      const results = repository.query(filters);
      setDocuments(results);
      setSelectedKeys(new Set(results.map((d) => d.chave)));
      setIsSearching(false);
      showToast(`Consulta concluída: ${results.length} documento(s) NFC-e recuperado(s).`);
    }, 400);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    const allDocs = repository.getAll();
    setDocuments(allDocs);
    setSelectedKeys(new Set(allDocs.map((d) => d.chave)));
    showToast('Filtros restaurados para o padrão.');
  };

  const handleToggleSelectAll = () => {
    if (selectedKeys.size === documents.length) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(documents.map((d) => d.chave)));
    }
  };

  const handleToggleSelectOne = (chave: string) => {
    const next = new Set(selectedKeys);
    if (next.has(chave)) {
      next.delete(chave);
    } else {
      next.add(chave);
    }
    setSelectedKeys(next);
  };

  const handleExportZip = async () => {
    const selectedDocs = documents.filter((d) => selectedKeys.has(d.chave));
    if (selectedDocs.length === 0) return;

    try {
      await exportXMLsToZip(selectedDocs, true, `NFCe_Recuperadas_SEFAZ_${selectedDocs.length}_docs.zip`);
      showToast(`Sucesso! Pacote ZIP com ${selectedDocs.length} arquivo(s) XML baixado com sucesso.`);
    } catch (err: any) {
      showToast(`Erro ao gerar arquivo ZIP: ${err.message}`);
    }
  };

  const handleExportCsv = () => {
    const selectedDocs = documents.filter((d) => selectedKeys.has(d.chave));
    if (selectedDocs.length === 0) return;
    exportManifestToCSV(selectedDocs, `Manifesto_NFCe_${selectedDocs.length}_docs.csv`);
    showToast(`Planilha CSV com ${selectedDocs.length} linha(s) baixada.`);
  };

  const handlePrintBatchDanfe = () => {
    const selectedDocs = documents.filter((d) => selectedKeys.has(d.chave));
    if (selectedDocs.length === 0) return;
    setViewDanfeDocs(selectedDocs);
  };

  const handleAuditSelected = () => {
    const selectedDocs = documents.filter((d) => selectedKeys.has(d.chave));
    if (selectedDocs.length === 0) return;
    setAuditDocs(selectedDocs);
  };

  const handleImportDocs = (importedDocs: NFCeDocument[]) => {
    importedDocs.forEach((doc) => repository.addDocument(doc));
    const updated = repository.getAll();
    setDocuments(updated);
    setSelectedKeys(new Set(updated.map((d) => d.chave)));
    showToast(`${importedDocs.length} arquivo(s) XML importado(s) e adicionado(s) à base local!`);
  };

  const handleAddSampleDocs = (sampleDocs: NFCeDocument[]) => {
    sampleDocs.forEach((doc) => repository.addDocument(doc));
    const updated = repository.getAll();
    setDocuments(updated);
    setSelectedKeys(new Set(updated.map((d) => d.chave)));
    showToast(`${sampleDocs.length} arquivo(s) de teste gerado(s) com sucesso!`);
  };

  const handleResetData = () => {
    if (window.confirm('Deseja restaurar a base de dados para os documentos iniciais de demonstração?')) {
      repository.resetToSeed();
      const reset = repository.getAll();
      setDocuments(reset);
      setSelectedKeys(new Set(reset.map((d) => d.chave)));
      showToast('Base de dados redefinida para os exemplos iniciais.');
    }
  };

  const onlineStatesCount = sefazStatuses.filter((s) => s.status === 'ONLINE').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-600 text-white font-medium text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce border border-emerald-400">
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        totalCount={repository.getAll().length}
        onlineStatesCount={onlineStatesCount}
        onOpenSefazStatus={() => setShowSefazStatus(true)}
        onOpenImportModal={() => setShowImportModal(true)}
        onOpenSampleModal={() => setShowSampleModal(true)}
        onResetData={handleResetData}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Banner Informar de Recuperação para Perda de HD */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl mt-0.5">
              <HardDriveDownload className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Recuperador de Documentos Fiscais NFC-e (Modelo 65)</span>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded border border-slate-700">
                  SEFAZ Brasil
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Se você perdeu seus arquivos XML por <strong>formatação de HD, vírus ou troca de computador</strong>, informe a chave de acesso de 44 dígitos ou consulte pelo período de emissão para resgatar, visualizar o DANFE e exportar todos os arquivos XML em lote comprimido ZIP.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportZip}
              disabled={selectedKeys.size === 0}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md shadow-emerald-950/40 disabled:opacity-40"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Baixar Todos os Selecionados ({selectedKeys.size})</span>
            </button>
          </div>
        </div>

        {/* Search Panel */}
        <SearchPanel
          filters={filters}
          onFilterChange={setFilters}
          onSearch={handleSearch}
          onResetFilters={handleResetFilters}
          isSearching={isSearching}
        />

        {/* NFC-e Documents Data Table */}
        <NfceTable
          documents={documents}
          selectedKeys={selectedKeys}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectOne={handleToggleSelectOne}
          onViewDanfe={(doc) => setViewDanfeDocs([doc])}
          onViewXml={(doc) => setViewXmlDoc(doc)}
          onInspectKey={(doc) => setInspectDoc(doc)}
          onDownloadSingleXml={(doc) => downloadSingleXML(doc)}
          onExportZip={handleExportZip}
          onExportCsv={handleExportCsv}
          onPrintBatchDanfe={handlePrintBatchDanfe}
          onAuditSelected={handleAuditSelected}
        />

        {/* Guide and Knowledge Section */}
        <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 text-xs text-slate-300 space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <h3>Guia do Contribuinte e Normas de Armazenamento de NFC-e</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold">1. Guarda Fiscal Obrigatória (5 Anos)</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Segundo o Código Tributário Nacional (Lei nº 5.172/1966) e o Ajuste SINIEF 19/2016, o contribuinte emitente e o destinatário pessoa jurídica devem manter os arquivos digitais XML das NFC-es sob sua guarda pelo prazo decadencial de 5 (cinco) anos.
              </p>
            </div>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold">2. Validação Módulo 11 da Chave de Acesso</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                A chave de acesso de 44 dígitos contém o código da UF, ano/mês de emissão, CNPJ do emitente, modelo (65), série, número da nota e o dígito verificador calculado no algoritmo Módulo 11 da SEFAZ para garantir a autenticidade do documento.
              </p>
            </div>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold">3. Exportação em Lote e Organização em Pastas</strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                O arquivo ZIP exportado pelo sistema organiza automaticamente os XMLs recuperados por pastas estruturadas (<code className="text-emerald-400 font-mono">UF/CNPJ/NFCe_Chave.xml</code>) acompanhado de uma planilha Excel de manifesto resumo.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Sistema Nacional de Consulta e Recuperação NFC-e SEFAZ</span>
          </div>
          <div>
            Compatível com W3C XML Schema 4.00 • Suporte a todos os 27 Estados do Brasil
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showSefazStatus && (
        <SefazStatusModal
          statuses={sefazStatuses}
          onClose={() => setShowSefazStatus(false)}
        />
      )}

      {showImportModal && (
        <XmlImportModal
          onImportDocs={handleImportDocs}
          onClose={() => setShowImportModal(false)}
        />
      )}

      {showSampleModal && (
        <GenerateSampleModal
          onAddSampleDocs={handleAddSampleDocs}
          onClose={() => setShowSampleModal(false)}
        />
      )}

      {inspectDoc && (
        <KeyInspectorModal
          doc={inspectDoc}
          onClose={() => setInspectDoc(null)}
        />
      )}

      {viewXmlDoc && (
        <XmlViewerModal
          doc={viewXmlDoc}
          onClose={() => setViewXmlDoc(null)}
          onDownloadXml={(doc) => downloadSingleXML(doc)}
        />
      )}

      {viewDanfeDocs && (
        <DanfeModal
          documents={viewDanfeDocs}
          onClose={() => setViewDanfeDocs(null)}
          onDownloadXml={(doc) => downloadSingleXML(doc)}
        />
      )}

      {auditDocs && (
        <AuditReportModal
          documents={auditDocs}
          onClose={() => setAuditDocs(null)}
        />
      )}

    </div>
  );
}
