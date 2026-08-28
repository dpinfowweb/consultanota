import React from 'react';
import { Logo } from './Logo';
import {
  X, Download, Sparkles, Shield, Palette, Layers, Copy, Check, FileCode, ExternalLink
} from 'lucide-react';

interface BrandKitModalProps {
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const BrandKitModal: React.FC<BrandKitModalProps> = ({
  onClose,
  onShowToast,
}) => {
  const [copiedColor, setCopiedColor] = React.useState<string | null>(null);

  const colors = [
    { name: 'Emerald Primário', hex: '#10b981', rgb: 'rgb(16, 185, 129)', desc: 'Cor de validação fiscal & SEFAZ OK' },
    { name: 'Cyan Cibersegurança', hex: '#06b6d4', rgb: 'rgb(6, 182, 212)', desc: 'Gradiente de tecnologia e criptografia' },
    { name: 'Slate Deep Canvas', hex: '#090d16', rgb: 'rgb(9, 13, 22)', desc: 'Fundo blindado de alto contraste' },
    { name: 'Amber Alerta/Aviso', hex: '#f59e0b', rgb: 'rgb(245, 158, 11)', desc: 'Inutilizações e avisos fiscais' },
  ];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedColor(text);
    onShowToast(`Código ${label} (${text}) copiado para a área de transferência!`);
    setTimeout(() => setCopiedColor(null), 2500);
  };

  const handleDownloadSvg = (fileName: string, source: 'favicon' | 'logo') => {
    const svgEl = document.getElementById(source === 'favicon' ? 'svg-preview-favicon' : 'svg-preview-main');
    if (!svgEl) return;

    const svgData = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast(`Arquivo ${fileName} baixado com sucesso!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Identidade Visual, Logo & Favicon Oficial</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-mono">
                  v2.0
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Logotipo vetorial (SVG), ícone de navegador (Favicon) e guia de aplicação da marca XMLHUB
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          
          {/* Main Logo Previews */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Logo Completo */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-between gap-4 text-center">
              <div className="w-full flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Logotipo Vetorial Principal
                </span>
                <span className="font-mono text-emerald-400">SVG 512x512</span>
              </div>

              <div id="svg-preview-main" className="py-4">
                <Logo size="xl" showText={true} />
              </div>

              <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-400">Escalável sem perda de resolução</span>
                <button
                  onClick={() => handleDownloadSvg('xmlhub-logo.svg', 'logo')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Logo (.SVG)</span>
                </button>
              </div>
            </div>

            {/* Favicon & Ícone de Aba */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-between gap-4 text-center">
              <div className="w-full flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-cyan-400" /> Favicon (Aba do Navegador)
                </span>
                <span className="font-mono text-cyan-400">favicon.svg / 32x32</span>
              </div>

              {/* Browser Tab Mockup */}
              <div className="w-full bg-slate-900 border border-slate-700/80 rounded-lg overflow-hidden my-2 shadow-lg">
                <div className="bg-slate-950 px-3 py-1.5 flex items-center gap-2 border-b border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  
                  {/* The Simulated Tab */}
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-3 py-1 rounded-t-md text-[11px] text-slate-200">
                    <div id="svg-preview-favicon" className="w-4 h-4">
                      <Logo size="sm" showText={false} />
                    </div>
                    <span className="font-semibold">XMLHUB — Consulta de NF-e</span>
                    <X className="w-3 h-3 text-slate-500 ml-1" />
                  </div>
                </div>
                <div className="p-3 text-[11px] text-slate-400 flex items-center justify-center gap-2">
                  <span>Já integrado e ativo no arquivo <code className="text-emerald-400 font-mono">/index.html</code></span>
                </div>
              </div>

              <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-400">Formato SVG ultra-leve (1.2 KB)</span>
                <button
                  onClick={() => handleDownloadSvg('favicon.svg', 'favicon')}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-cyan-950/40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Favicon (.SVG)</span>
                </button>
              </div>
            </div>

          </div>

          {/* Color Palette & Specs */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-400" />
              <span>Paleta de Cores & Elementos da Marca</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {colors.map((c) => (
                <div
                  key={c.hex}
                  onClick={() => handleCopy(c.hex, c.name)}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 cursor-pointer transition-all group"
                  title="Clique para copiar código HEX"
                >
                  <div
                    className="h-10 rounded-lg mb-2 shadow-inner border border-white/10 flex items-center justify-end px-2"
                    style={{ backgroundColor: c.hex }}
                  >
                    {copiedColor === c.hex ? (
                      <span className="bg-slate-950/80 text-white text-[10px] px-1.5 py-0.5 rounded font-mono flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-400" /> Copiado!
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-white/70 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                  <div className="font-semibold text-white text-xs">{c.name}</div>
                  <div className="font-mono text-[11px] text-emerald-400">{c.hex}</div>
                  <div className="text-[10px] text-slate-400 mt-1 leading-tight">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Symbolism Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <h4 className="font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Conceito e Simbologia da Logo</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-slate-400 text-[11px] leading-relaxed">
              <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800/80">
                <strong className="text-slate-200 block mb-0.5">1. Escudo Blindado</strong>
                Representa a segurança e a inviolabilidade da guarda fiscal de 5 anos exigida pela legislação federal.
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800/80">
                <strong className="text-slate-200 block mb-0.5">2. Documento com Tags &lt;/&gt;</strong>
                Simboliza a integridade dos dados estruturados em XML e o parsing dos schemas da SEFAZ.
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800/80">
                <strong className="text-slate-200 block mb-0.5">3. Selo de Validação Verde</strong>
                Indica o status 100 de autorização oficial da Receita Estadual e a validação pelo algoritmo Módulo 11.
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 flex items-center justify-between bg-slate-950/60 text-slate-400 text-xs">
          <span>Arquivos prontos para publicação em produção e registro no INPI</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-all"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
