import JSZip from 'jszip';
import { NFCeDocument } from '../types/nfce';
import { formatCurrency, formatDateBR, formatCNPJ, generateCompliantNFCeXML } from './nfceValidator';

export async function exportXMLsToZip(
  docs: NFCeDocument[],
  organizeFolders: boolean = true,
  zipFilename: string = 'NFCe_Recuperados_SEFAZ.zip'
): Promise<void> {
  if (!docs || docs.length === 0) return;

  const zip = new JSZip();
  const summaryRows: string[] = [];
  summaryRows.push('Chave de Acesso;Número;Série;Data Emissão;UF;CNPJ Emitente;Razão Social;Valor Total (R$);Status;Protocolo');

  docs.forEach((doc) => {
    const xml = doc.xmlContent || generateCompliantNFCeXML(doc);
    const cleanChave = doc.chave.replace(/\D/g, '');
    const filename = `NFCe_${cleanChave}.xml`;

    if (organizeFolders) {
      const folderPath = `${doc.uf}/${doc.emitente.cnpj}`;
      zip.folder(folderPath)?.file(filename, xml);
    } else {
      zip.file(filename, xml);
    }

    summaryRows.push([
      cleanChave,
      doc.numero,
      doc.serie,
      formatDateBR(doc.dataEmissao),
      doc.uf,
      doc.emitente.cnpj,
      `"${doc.emitente.xNome.replace(/"/g, '""')}"`,
      doc.total.vNF.toFixed(2).replace('.', ','),
      doc.statusDescricao,
      doc.protocolo
    ].join(';'));
  });

  zip.file('MANIFESTO_EXCEL_RESUMO.csv', '\uFEFF' + summaryRows.join('\n'));

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportManifestToCSV(docs: NFCeDocument[], filename: string = 'Manifesto_NFCe.csv'): void {
  if (!docs || docs.length === 0) return;

  const headers = [
    'Chave de Acesso',
    'Número Nota',
    'Série',
    'Modelo',
    'Data/Hora Emissão',
    'UF',
    'CNPJ Emitente',
    'Razão Social Emitente',
    'Inscrição Estadual',
    'CPF/CNPJ Destinatário',
    'Nome Destinatário',
    'Valor Produtos (R$)',
    'Desconto (R$)',
    'Valor Total NFC-e (R$)',
    'ICMS Total (R$)',
    'Tributos IBPT (R$)',
    'Forma Pagamento Principal',
    'Status SEFAZ',
    'Protocolo Autorização',
    'Data Protocolo',
    'Origem Recuperação'
  ];

  const rows = docs.map((doc) => [
    doc.chave,
    doc.numero,
    doc.serie,
    doc.modelo,
    formatDateBR(doc.dataEmissao),
    doc.uf,
    formatCNPJ(doc.emitente.cnpj),
    `"${doc.emitente.xNome.replace(/"/g, '""')}"`,
    doc.emitente.ie,
    doc.destinatario?.cpfCnpj || 'Consumidor',
    `"${(doc.destinatario?.xNome || 'Consumidor Final').replace(/"/g, '""')}"`,
    doc.total.vProd.toFixed(2).replace('.', ','),
    doc.total.vDesc.toFixed(2).replace('.', ','),
    doc.total.vNF.toFixed(2).replace('.', ','),
    doc.total.vICMS.toFixed(2).replace('.', ','),
    doc.total.vTotTrib.toFixed(2).replace('.', ','),
    doc.pagamentos[0]?.tPagDesc || 'Dinheiro',
    doc.statusDescricao,
    doc.protocolo,
    formatDateBR(doc.dataProtocolo || doc.dataEmissao),
    doc.origemRecuperacao
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSingleXML(doc: NFCeDocument): void {
  const xml = doc.xmlContent || generateCompliantNFCeXML(doc);
  const cleanChave = doc.chave.replace(/\D/g, '');
  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NFCe_${cleanChave}.xml`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportManifestToJSON(docs: NFCeDocument[], filename: string = 'NFCe_Recuperadas.json'): void {
  const jsonStr = JSON.stringify(docs, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
