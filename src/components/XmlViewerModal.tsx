import React, { useState } from 'react';
import { NFCeDocument } from '../types/nfce';
import { generateCompliantNFCeXML } from '../utils/nfceValidator';
import { X, Copy, Check, Download, FileCode, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface XmlViewerModalProps {
  doc: NFCeDocument | null;
  onClose: () => void;
  onDownloadXml: (doc: NFCeDocument) => void;
}

export const XmlViewerModal: React.FC<XmlViewerModalProps> = ({
  doc,
  onClose,
  onDownloadXml,
}) => {
  const [copied, setCopied] = useState(false);

  if (!doc) return null;

  const xmlContent = doc.xmlContent || generateCompliantNFCeXML(doc);

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="xml-viewer-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Visualizador W3C XML - NFC-e</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Esquema W3C 4.00
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Chave: {doc.chave} • {doc.tamanhoBytes ? `${(doc.tamanhoBytes / 1024).toFixed(2)} KB` : '3.4 KB'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-copy-xml"
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar XML'}</span>
            </button>

            <button
              id="btn-download-xml-modal"
              type="button"
              onClick={() => onDownloadXml(doc)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Arquivo .XML</span>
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

        {/* Status Security Banner */}
        <div className="bg-slate-950 px-4 py-2 border-b border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Assinatura Digital Validade PKCS#1 • DigestValue: <span className="font-mono text-slate-300">{doc.digestValue}</span></span>
          </div>
          <span className="text-slate-400 text-[11px]">Protocolo SEFAZ-{doc.uf}: <strong className="text-slate-200">{doc.protocolo}</strong></span>
        </div>

        {/* Code Content */}
        <div className="p-4 overflow-y-auto flex-1 bg-slate-950 font-mono text-xs text-emerald-300/90 leading-relaxed rounded-b-2xl select-text">
          <pre className="whitespace-pre-wrap break-all">{xmlContent}</pre>
        </div>

      </div>
    </div>
  );
};
