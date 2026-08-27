import React, { useState } from 'react';
import { UF_MAP, calculateModulo11, generateCompliantNFCeXML } from '../utils/nfceValidator';
import { NFCeDocument } from '../types/nfce';
import { X, Sparkles, PlusCircle, CheckCircle2 } from 'lucide-react';

interface GenerateSampleModalProps {
  onAddSampleDocs: (docs: NFCeDocument[]) => void;
  onClose: () => void;
}

export const GenerateSampleModal: React.FC<GenerateSampleModalProps> = ({
  onAddSampleDocs,
  onClose,
}) => {
  const [uf, setUf] = useState('SP');
  const [count, setCount] = useState(5);
  const [type, setType] = useState<'supermercado' | 'posto' | 'farmacia' | 'restaurante'>('supermercado');

  const handleGenerate = () => {
    const newDocs: NFCeDocument[] = [];
    const ufCode = Object.entries(UF_MAP).find(([_, info]) => info.name.includes(`(${uf})`))?.[0] || '35';

    const segmentTemplates = {
      supermercado: {
        name: `SUPERMERCADO E ATACADO ${uf} LTDA`,
        cnpj: '45890123000188',
        items: [
          { nItem: 1, cProd: '78910001', xProd: 'CAFÉ MOÍDO PREMIUM 500G', NCM: '09012100', CFOP: '5102', uCom: 'UN', qCom: 2, vUnCom: 19.50, vProd: 39.00, icms: { origem: '0', cst: '00' } },
          { nItem: 2, cProd: '78910002', xProd: 'AÇÚCAR REFINADO 1KG', NCM: '17019900', CFOP: '5102', uCom: 'UN', qCom: 3, vUnCom: 4.50, vProd: 13.50, icms: { origem: '0', cst: '00' } },
        ]
      },
      posto: {
        name: `REDE DE POSTOS E CONVENIÊNCIA ${uf}`,
        cnpj: '78901234000199',
        items: [
          { nItem: 1, cProd: '00000001', xProd: 'GASOLINA ADITIVADA GRID (LITROS)', NCM: '27101259', CFOP: '5656', uCom: 'LT', qCom: 30, vUnCom: 5.99, vProd: 179.70, icms: { origem: '0', cst: '60' } },
        ]
      },
      farmacia: {
        name: `DROGARIA E MANIPULAÇÃO ${uf} S.A.`,
        cnpj: '12903487000122',
        items: [
          { nItem: 1, cProd: '78980001', xProd: 'VITAMINA C 1000MG EFERVESCENTE', NCM: '30049099', CFOP: '5405', uCom: 'CX', qCom: 2, vUnCom: 22.90, vProd: 45.80, icms: { origem: '0', cst: '60' } },
        ]
      },
      restaurante: {
        name: `RESTAURANTE E BAR TRADICIONAL ${uf}`,
        cnpj: '34870129000133',
        items: [
          { nItem: 1, cProd: 'REFEICAO', xProd: 'ALMOÇO BUFFET POR KILO', NCM: '21069090', CFOP: '5102', uCom: 'KG', qCom: 0.550, vUnCom: 79.90, vProd: 43.95, icms: { origem: '0', cst: '00' } },
          { nItem: 2, cProd: 'SUCO', xProd: 'SUCO NATURAL ABACAXI C/ HORTELÃ', NCM: '20091200', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 11.00, vProd: 11.00, icms: { origem: '0', cst: '00' } },
        ]
      }
    };

    const tpl = segmentTemplates[type];

    for (let i = 0; i < count; i++) {
      const num = 10000 + Math.floor(Math.random() * 89999);
      const serie = 1;
      const yy = '26';
      const mm = '08';
      const cNF = (num * 31245).toString().slice(-8).padStart(8, '9');
      const base43 = `${ufCode}${yy}${mm}${tpl.cnpj}${ '65' }${serie.toString().padStart(3, '0')}${num.toString().padStart(9, '0')}1${cNF}`;
      const dv = calculateModulo11(base43);
      const chave = `${base43}${dv}`;

      const vProdTotal = tpl.items.reduce((acc, item) => acc + item.vProd, 0);
      const isoDate = new Date(Date.now() - i * 3600000 * 4).toISOString();

      const doc: NFCeDocument = {
        id: chave,
        chave,
        numero: num,
        serie,
        modelo: '65',
        dataEmissao: isoDate,
        uf,
        codigoUF: ufCode,
        status: '100',
        statusDescricao: 'Autorizado o uso da NFC-e',
        protocolo: `1${ufCode}${Math.floor(100000000000 + Math.random() * 899999999999)}`,
        dataProtocolo: isoDate,
        digestValue: 'aW50ZWdyaWRhZGVTZWZhek5GQ2U=',
        emitente: {
          cnpj: tpl.cnpj,
          xNome: tpl.name,
          ie: '1029384751',
          crt: '1',
          endereco: {
            xLgr: 'Rua das Flores',
            nro: `${(i + 1) * 10}`,
            xBairro: 'Centro',
            cMun: `${ufCode}00000`,
            xMun: `Cidade ${uf}`,
            uf,
            cep: '01000-000'
          }
        },
        destinatario: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
        itens: tpl.items as any,
        total: {
          vProd: vProdTotal,
          vDesc: 0,
          vNF: vProdTotal,
          vICMS: vProdTotal * 0.18,
          vPIS: vProdTotal * 0.0165,
          vCOFINS: vProdTotal * 0.076,
          vTotTrib: vProdTotal * 0.22,
        },
        pagamentos: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: vProdTotal }],
        qrCodeUrl: `https://www.sefaz.${uf.toLowerCase()}.gov.br/nfce/qrcode?p=${chave}`,
        xmlContent: '',
        origemRecuperacao: 'SEFAZ_ONLINE',
        tamanhoBytes: 3300
      };

      doc.xmlContent = generateCompliantNFCeXML(doc);
      newDocs.push(doc);
    }

    onAddSampleDocs(newDocs);
    onClose();
  };

  return (
    <div id="generate-sample-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full flex flex-col shadow-2xl text-slate-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Gerador de XMLs NFC-e para Testes</h3>
              <p className="text-xs text-slate-400">Gere novos documentos com chaves e esquemas fiscais válidos</p>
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
        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Estado (UF da SEFAZ):</label>
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {Object.entries(UF_MAP).map(([code, info]) => (
                <option key={code} value={info.name.slice(-3, -1)}>
                  {info.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Ramo do Estabelecimento Comercial:</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="supermercado">Supermercado / Atacado</option>
              <option value="posto">Posto de Combustíveis (Gasolina)</option>
              <option value="farmacia">Drogaria e Farmácia</option>
              <option value="restaurante">Restaurante e Alimentação</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Quantidade de XMLs a Gerar:</label>
            <input
              type="number"
              min="1"
              max="50"
              value={count}
              onChange={(e) => setCount(Math.max(1, parseInt(e.target.value || '1', 10)))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-semibold flex items-center gap-1.5 shadow-lg shadow-amber-950/40"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Gerar {count} XML(s)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
