export interface NFCeItem {
  nItem: number;
  cProd: string;
  cEAN?: string;
  xProd: string;
  NCM: string;
  CEST?: string;
  CFOP: string;
  uCom: string;
  qCom: number;
  vUnCom: number;
  vProd: number;
  vDesc?: number;
  icms: {
    origem: string; // 0 - Nacional
    cst: string; // 00, 20, 40, 60, etc or CSOSN 102, 500
    vBC?: number;
    pICMS?: number;
    vICMS?: number;
  };
}

export interface NFCeEmitente {
  cnpj: string;
  xNome: string;
  xFant?: string;
  ie: string;
  crt: string; // 1 - Simples Nacional, 3 - Regime Normal
  endereco: {
    xLgr: string;
    nro: string;
    xBairro: string;
    cMun: string;
    xMun: string;
    uf: string;
    cep: string;
    fone?: string;
  };
}

export interface NFCeDestinatario {
  cpfCnpj?: string;
  xNome?: string;
  ie?: string;
  email?: string;
  endereco?: {
    xLgr?: string;
    nro?: string;
    xBairro?: string;
    xMun?: string;
    uf?: string;
  };
}

export interface NFCePagamento {
  tPag: string; // 01-Dinheiro, 03-Cartão Crédito, 04-Cartão Débito, 17-PIX
  tPagDesc: string;
  vPag: number;
}

export interface NFCeTotal {
  vProd: number;
  vDesc: number;
  vNF: number;
  vICMS: number;
  vPIS: number;
  vCOFINS: number;
  vTotTrib: number; // IBPT aproximado
}

export interface NFCeDocument {
  id: string;
  chave: string; // 44 dígitos
  numero: number;
  serie: number;
  modelo: '55' | '65' | string;
  dataEmissao: string; // ISO string
  uf: string;
  codigoUF: string;
  status: '100' | '101' | '102' | '135';
  statusDescricao: string;
  protocolo: string;
  dataProtocolo: string;
  digestValue: string;
  emitente: NFCeEmitente;
  destinatario?: NFCeDestinatario;
  itens: NFCeItem[];
  total: NFCeTotal;
  pagamentos: NFCePagamento[];
  qrCodeUrl: string;
  xmlContent: string;
  origemRecuperacao: 'SEFAZ_ONLINE' | 'BACKUP_LOCAL' | 'CONSULTA_DIRETA' | 'LOG_CONTRIBUINTE';
  tamanhoBytes: number;
}

export interface SefazStateStatus {
  uf: string;
  ufNome: string;
  codigoUF: string;
  status: 'ONLINE' | 'INSTAVEL' | 'OFFLINE';
  tempoRespostaMs: number;
  autorizador: string;
  servicos: {
    consultaChave: boolean;
    downloadXml: boolean;
    eventoCancelamento: boolean;
  };
}

export interface SearchFilters {
  tipoConsulta: 'chave' | 'periodo' | 'todos';
  chaveOuLista: string;
  dataInicio: string;
  dataFim: string;
  cnpjEmitente: string;
  cpfCnpjDestinatario: string;
  uf: string;
  modeloDoc?: 'TODOS' | '55' | '65';
  status: string;
  valorMin: string;
  valorMax: string;
  termoItem: string;
  origem: string;
}

export interface KeyBreakdown {
  isValid: boolean;
  errorMessage?: string;
  ufCode: string;
  ufAbbr: string;
  ufName: string;
  yearMonth: string;
  formattedYearMonth: string;
  cnpj: string;
  formattedCnpj: string;
  model: string;
  serie: string;
  number: string;
  tpEmis: string;
  tpEmisDesc: string;
  numericCode: string;
  checkDigit: string;
  calculatedCheckDigit: string;
}
