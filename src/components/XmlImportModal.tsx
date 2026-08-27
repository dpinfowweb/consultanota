import React, { useState, useRef } from 'react';
import { parseXMLToNFCeDoc } from '../utils/nfceValidator';
import { NFCeDocument } from '../types/nfce';
import { X, HardDriveDownload, Upload, CheckCircle2, AlertTriangle, FileCode, ArrowRight } from 'lucide-react';

interface XmlImportModalProps {
  onImportDocs: (docs: NFCeDocument[]) => void;
  onClose: () => void;
}

export const XmlImportModal: React.FC<XmlImportModalProps> = ({ onImportDocs, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    successDocs: NFCeDocument[];
    errorCount: number;
    errorList: string[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList | File[]) => {
    setLoading(true);
    const successDocs: NFCeDocument[] = [];
    let errorCount = 0;
    const errorList: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.name.toLowerCase().endsWith('.xml')) {
        errorCount++;
        errorList.push(`Arquivo "${file.name}" ignorado (não é um arquivo .xml).`);
        continue;
      }

      try {
        const text = await file.text();
        const parsed = parseXMLToNFCeDoc(text, file.name);
        if (parsed) {
          successDocs.push(parsed);
        } else {
          errorCount++;
          errorList.push(`Falha ao ler estrutura fiscal do XML "${file.name}".`);
        }
      } catch (err: any) {
        errorCount++;
        errorList.push(`Erro no arquivo "${file.name}": ${err.message || 'Corrompido'}`);
      }
    }

    setResults({
      successDocs,
      errorCount,
      errorList,
    });
    setLoading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleConfirmImport = () => {
    if (results && results.successDocs.length > 0) {
      onImportDocs(results.successDocs);
    }
    onClose();
  };

  return (
    <div id="xml-import-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-lg">
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Recuperação e Importação de XMLs de HD ou Backup</h3>
              <p className="text-xs text-slate-400">Importe arquivos XML salvos de HDs formatados ou pendrives</p>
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
        <div className="p-6 space-y-5">
          {!results ? (
            <>
              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                    : 'border-slate-700 bg-slate-950/80 hover:border-teal-500 hover:bg-slate-950 text-slate-300'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  accept=".xml"
                  className="hidden"
                />

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-full mb-3 text-teal-400 shadow-md">
                  <Upload className="w-8 h-8" />
                </div>

                <h4 className="text-sm font-bold text-white mb-1">
                  Arraste e solte arquivos XML aqui ou clique para procurar
                </h4>
                <p className="text-xs text-slate-400 max-w-sm">
                  Suporta seleção múltipla de arquivos .xml recuperados de HDs formatados, pendrives ou pastas de backup antigo.
                </p>
              </div>

              {loading && (
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center text-xs text-teal-400 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
                  <span>Processando e validando estrutura fiscal dos XMLs...</span>
                </div>
              )}
            </>
          ) : (
            /* Results Summary */
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Resultado do Processamento dos Arquivos</span>
                </h4>

                <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                  <div className="p-3 bg-emerald-950/40 border border-emerald-800/80 rounded-lg text-emerald-200">
                    <span className="text-[10px] text-emerald-400 uppercase font-semibold block">XMLs NFC-e Válidos</span>
                    <strong className="text-lg text-white font-mono">{results.successDocs.length}</strong> documentos recuperados
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-slate-300">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Inconsistentes / Inválidos</span>
                    <strong className="text-lg text-rose-400 font-mono">{results.errorCount}</strong> ignorados
                  </div>
                </div>

                {results.errorList.length > 0 && (
                  <div className="p-3 bg-rose-950/30 border border-rose-900/60 rounded-lg text-[11px] text-rose-300 max-h-28 overflow-y-auto space-y-1">
                    {results.errorList.map((err, idx) => (
                      <p key={idx}>• {err}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResults(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Importar Mais
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={results.successDocs.length === 0}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
                >
                  <span>Adicionar {results.successDocs.length} XML(s) à Base Ativa</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
