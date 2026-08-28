import React, { useState, useEffect } from 'react';
import { NFCeDocument, SearchFilters, SefazStateStatus } from './types/nfce';
import { UserSession } from './types/auth';
import { repository } from './utils/mockNfceDatabase';
import { authManager } from './utils/authManager';
import { exportXMLsToZip, exportManifestToCSV, downloadSingleXML } from './utils/exporter';
import { securityGuard } from './utils/securityGuard';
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
import { SecurityPanelModal } from './components/SecurityPanelModal';
import { BrandKitModal } from './components/BrandKitModal';
import { LoginModal } from './components/LoginModal';
import {
  ShieldCheck, HardDriveDownload, Download, FileSpreadsheet, PackageCheck,
  Search, Info, CheckCircle2, AlertCircle, RefreshCw, FileText, HelpCircle, Layers,
  Lock, EyeOff, ShieldAlert, Zap, Building2, User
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
  const [session, setSession] = useState<UserSession>(() => authManager.getSession());
  const [documents, setDocuments] = useState<NFCeDocument[]>([]);
  const [sefazStatuses, setSefazStatuses] = useState<SefazStateStatus[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [isSearching, setIsSearching] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showBrandKitModal, setShowBrandKitModal] = useState(false);
  const [showSefazStatus, setShowSefazStatus] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [inspectDoc, setInspectDoc] = useState<NFCeDocument | null>(null);
  const [viewXmlDoc, setViewXmlDoc] = useState<NFCeDocument | null>(null);
  const [viewDanfeDocs, setViewDanfeDocs] = useState<NFCeDocument[] | null>(null);
  const [auditDocs, setAuditDocs] = useState<NFCeDocument[] | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Initialize Security Guard and Data Repository
  useEffect(() => {
    // Activate Anti-Theft, Anti-Inspect, and Anti-Scraping client listeners
    securityGuard.init((threatMsg) => {
      showToast(`🛡️ ${threatMsg}`);
    });

    const allDocs = repository.getAll();
    setDocuments(allDocs);
    setSefazStatuses(repository.getSefazStatus());
    setSelectedKeys(new Set(allDocs.map((d) => d.chave)));
  }, []);

  const handleUpdateSession = (newSession: UserSession) => {
    setSession(newSession);
    if (newSession.isLoggedIn && newSession.user?.cnpj && newSession.preferences.autoFillUserCnpj) {
      setFilters((prev) => ({
        ...prev,
        cnpjEmitente: newSession.user?.cnpj || prev.cnpjEmitente,
      }));
    }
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
      await exportXMLsToZip(selectedDocs, true, `XMLHUB_NFCe_${selectedDocs.length}_docs_protegido.zip`);
      showToast(`Sucesso! Pacote ZIP com ${selectedDocs.length} arquivo(s) XML e Certificado de Autenticidade baixado.`);
    } catch (err: any) {
      showToast(`Erro ao gerar arquivo ZIP: ${err.message}`);
    }
  };

  const handleExportCsv = () => {
    const selectedDocs = documents.filter((d) => selectedKeys.has(d.chave));
    if (selectedDocs.length === 0) return;
    exportManifestToCSV(selectedDocs, `Manifesto_XMLHUB_${selectedDocs.length}_docs.csv`);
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
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-300 font-medium text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        totalCount={repository.getAll().length}
        onlineStatesCount={onlineStatesCount}
        session={session}
        onOpenLoginModal={() => setShowLoginModal(true)}
        onOpenSefazStatus={() => setShowSefazStatus(true)}
        onOpenImportModal={() => setShowImportModal(true)}
        onOpenSampleModal={() => setShowSampleModal(true)}
        onOpenSecurityModal={() => setShowSecurityModal(true)}
        onOpenBrandKit={() => setShowBrandKitModal(true)}
        onResetData={handleResetData}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Banner Informativo de Recuperação, Blindagem e Modo Opcional */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl mt-0.5">
              <HardDriveDownload className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>XMLHUB - Recuperador e Central Segura de Documentos Fiscais</span>
                </h2>
                
                {/* Optional Login Badge Indicator */}
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="text-[10px] bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 font-medium px-2.5 py-0.5 rounded-full border border-emerald-700/60 flex items-center gap-1 transition-all"
                  title="Clique para alternar o modo de identificação"
                >
                  <Zap className="w-3 h-3 text-emerald-400" />
                  <span>{session.isLoggedIn ? `Perfil: ${session.user?.companyName || session.user?.name}` : 'Login Opcional (Modo Rápido Ativo)'}</span>
                </button>

                <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> Blindado
                </span>
              </div>

              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Consulte e baixe XMLs de NFC-e/NF-e diretamente pela chave de acesso ou período sem barreiras de login. <strong>O modo de login é 100% opcional</strong> — você pode usar a ferramenta imediatamente como convidado ou identificar sua empresa/contador para facilitar preenchimentos.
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
              <span>Baixar Todos Selecionados ({selectedKeys.size})</span>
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
          session={session}
          onOpenLoginModal={() => setShowLoginModal(true)}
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <h3>Guia de Armazenamento Fiscal & Protocolo de Segurança</h3>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowLoginModal(true)}
                className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 font-semibold underline underline-offset-4"
              >
                <User className="w-3.5 h-3.5" />
                <span>Identificação de Empresa (Opcional)</span>
              </button>
              <button
                onClick={() => setShowSecurityModal(true)}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold underline underline-offset-4"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Ver Certificado de Segurança & Licença</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                1. Uso Prático & Sem Burocracia
              </strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Nenhum login é obrigatório para consultar, validar ou recuperar seus XMLs. A ferramenta funciona no modelo de acesso instantâneo, mantendo máxima velocidade operacional.
              </p>
            </div>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-400" />
                2. Guarda Fiscal Obrigatória (5 Anos)
              </strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Segundo o Código Tributário Nacional (Lei nº 5.172/1966) e o Ajuste SINIEF 19/2016, os arquivos digitais XML das NFC-es devem ser armazenados pelo prazo decadencial de 5 anos com integridade inviolável.
              </p>
            </div>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
              <strong className="text-white block font-semibold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                3. Exportação Organizada com Certificado
              </strong>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                O arquivo ZIP exportado organiza automaticamente os XMLs por pastas (<code className="text-emerald-400 font-mono">UF/CNPJ/NFCe.xml</code>) acompanhado de planilha resumo e certificado de integridade.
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
            <span className="text-slate-300 font-semibold">XMLHUB - Sistema Blindado de NF-e e NFC-e</span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
              Modo Rápido Opcional Ativo
            </span>
          </div>
          <div>
            Todos os direitos reservados • Protegido pelas Leis nº 9.609/98 e 9.610/98
          </div>
        </div>
      </footer>

      {/* Login & User Profile Modal (Optional) */}
      {showLoginModal && (
        <LoginModal
          session={session}
          onUpdateSession={handleUpdateSession}
          onClose={() => setShowLoginModal(false)}
          onShowToast={showToast}
        />
      )}

      {/* Security Center Modal */}
      {showSecurityModal && (
        <SecurityPanelModal
          onClose={() => setShowSecurityModal(false)}
          onShowToast={showToast}
        />
      )}

      {/* Brand Kit / Logo & Favicon Modal */}
      {showBrandKitModal && (
        <BrandKitModal
          onClose={() => setShowBrandKitModal(false)}
          onShowToast={showToast}
        />
      )}

      {/* Other Modals */}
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
