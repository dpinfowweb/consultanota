import { NFCeDocument, SefazStateStatus, SearchFilters } from '../types/nfce';
import { generateCompliantNFCeXML, calculateModulo11, CODE_TO_UF_ABBR, parseAccessKey, UF_MAP } from './nfceValidator';

const INITIAL_SEFAZ_STATUS: SefazStateStatus[] = [
  { uf: 'SP', ufNome: 'São Paulo', codigoUF: '35', status: 'ONLINE', tempoRespostaMs: 120, autorizador: 'SEFAZ SP', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'RJ', ufNome: 'Rio de Janeiro', codigoUF: '33', status: 'ONLINE', tempoRespostaMs: 145, autorizador: 'SEFAZ RJ', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'MG', ufNome: 'Minas Gerais', codigoUF: '31', status: 'ONLINE', tempoRespostaMs: 180, autorizador: 'SEFAZ MG', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'RS', ufNome: 'Rio Grande do Sul', codigoUF: '43', status: 'ONLINE', tempoRespostaMs: 110, autorizador: 'SEFAZ RS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'PR', ufNome: 'Paraná', codigoUF: '41', status: 'ONLINE', tempoRespostaMs: 130, autorizador: 'SEFAZ PR', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'BA', ufNome: 'Bahia', codigoUF: '29', status: 'ONLINE', tempoRespostaMs: 210, autorizador: 'SEFAZ BA', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'PE', ufNome: 'Pernambuco', codigoUF: '26', status: 'ONLINE', tempoRespostaMs: 195, autorizador: 'SEFAZ PE', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'CE', ufNome: 'Ceará', codigoUF: '23', status: 'ONLINE', tempoRespostaMs: 165, autorizador: 'SEFAZ CE', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'GO', ufNome: 'Goiás', codigoUF: '52', status: 'ONLINE', tempoRespostaMs: 175, autorizador: 'SEFAZ GO', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'SC', ufNome: 'Santa Catarina', codigoUF: '42', status: 'ONLINE', tempoRespostaMs: 125, autorizador: 'SVRS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'AM', ufNome: 'Amazonas', codigoUF: '13', status: 'ONLINE', tempoRespostaMs: 240, autorizador: 'SEFAZ AM', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'PA', ufNome: 'Pará', codigoUF: '15', status: 'ONLINE', tempoRespostaMs: 230, autorizador: 'SEFAZ PA', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'MT', ufNome: 'Mato Grosso', codigoUF: '51', status: 'ONLINE', tempoRespostaMs: 190, autorizador: 'SEFAZ MT', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'MS', ufNome: 'Mato Grosso do Sul', codigoUF: '50', status: 'ONLINE', tempoRespostaMs: 160, autorizador: 'SEFAZ MS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'ES', ufNome: 'Espírito Santo', codigoUF: '32', status: 'ONLINE', tempoRespostaMs: 150, autorizador: 'SEFAZ ES', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'MA', ufNome: 'Maranhão', codigoUF: '21', status: 'INSTAVEL', tempoRespostaMs: 450, autorizador: 'SVAN', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: false } },
  { uf: 'RN', ufNome: 'Rio Grande do Norte', codigoUF: '24', status: 'ONLINE', tempoRespostaMs: 200, autorizador: 'SEFAZ RN', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'PB', ufNome: 'Paraíba', codigoUF: '25', status: 'ONLINE', tempoRespostaMs: 210, autorizador: 'SEFAZ PB', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'AL', ufNome: 'Alagoas', codigoUF: '27', status: 'ONLINE', tempoRespostaMs: 220, autorizador: 'SEFAZ AL', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'SE', ufNome: 'Sergipe', codigoUF: '28', status: 'ONLINE', tempoRespostaMs: 205, autorizador: 'SEFAZ SE', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'PI', ufNome: 'Piauí', codigoUF: '22', status: 'ONLINE', tempoRespostaMs: 235, autorizador: 'SVAN', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'TO', ufNome: 'Tocantins', codigoUF: '17', status: 'ONLINE', tempoRespostaMs: 250, autorizador: 'SVRS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'RO', ufNome: 'Rondônia', codigoUF: '11', status: 'ONLINE', tempoRespostaMs: 260, autorizador: 'SEFAZ RO', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'AC', ufNome: 'Acre', codigoUF: '12', status: 'ONLINE', tempoRespostaMs: 280, autorizador: 'SVRS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'AP', ufNome: 'Amapá', codigoUF: '16', status: 'ONLINE', tempoRespostaMs: 290, autorizador: 'SVRS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'RR', ufNome: 'Roraima', codigoUF: '14', status: 'ONLINE', tempoRespostaMs: 310, autorizador: 'SVRS', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
  { uf: 'DF', ufNome: 'Distrito Federal', codigoUF: '53', status: 'ONLINE', tempoRespostaMs: 140, autorizador: 'SEFAZ DF', servicos: { consultaChave: true, downloadXml: true, eventoCancelamento: true } },
];

function buildKey(cUF: string, yy: string, mm: string, cnpj: string, num: number, serie: number = 1, mod: string = '65'): string {
  const cleanCnpj = cnpj.replace(/\D/g, '').padStart(14, '0');
  const strNum = num.toString().padStart(9, '0');
  const strSerie = serie.toString().padStart(3, '0');
  const tpEmis = '1';
  const cNF = (num * 12345).toString().slice(-8).padStart(8, '7');
  const base43 = `${cUF}${yy}${mm}${cleanCnpj}${mod}${strSerie}${strNum}${tpEmis}${cNF}`;
  const dv = calculateModulo11(base43);
  return `${base43}${dv}`;
}

export function generateSeedDocuments(): NFCeDocument[] {
  const seedsRaw = [
    // NF-e (Modelo 55) - Distribuição / Atacado / Indústria
    {
      cUF: '35', uf: 'SP', yy: '26', mm: '08', cnpj: '45890123000188', name: 'DISTRIBUIDORA NACIONAL DE ALIMENTOS & BEBIDAS S.A.',
      ie: '114820194110', num: 8420, serie: 1, mod: '55', date: '2026-08-11T14:20:00-03:00',
      dest: { cpfCnpj: '12345678000195', xNome: 'SUPERMERCADO DIA A DIA LTDA', ie: '110254896118' },
      items: [
        { nItem: 1, cProd: 'ATAC001', xProd: 'FARINHA DE TRIGO ESPECIAL 50KG (FARDO)', NCM: '11010010', CFOP: '5102', uCom: 'FD', qCom: 20, vUnCom: 145.00, vProd: 2900.00, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'ATAC002', xProd: 'ÓLEO DE SOJA REFINADO 900ML (CX C/ 20)', NCM: '15079011', CFOP: '5102', uCom: 'CX', qCom: 35, vUnCom: 120.00, vProd: 4200.00, icms: { origem: '0', cst: '00' } },
        { nItem: 3, cProd: 'ATAC003', xProd: 'AÇÚCAR CRISTAL PACOTE 5KG (FARDO C/ 6)', NCM: '17019900', CFOP: '5102', uCom: 'FD', qCom: 15, vUnCom: 88.00, vProd: 1320.00, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '15', tPagDesc: '15 - Boleto Bancário', vPag: 8420.00 }],
      status: '100', statusDesc: 'Autorizado o uso da NF-e'
    },
    {
      cUF: '31', uf: 'MG', yy: '26', mm: '08', cnpj: '33445566000199', name: 'INDÚSTRIA E COMÉRCIO DE EQUIPAMENTOS TECH MINAS S.A.',
      ie: '06294810200', num: 1530, serie: 2, mod: '55', date: '2026-08-11T10:15:30-03:00',
      dest: { cpfCnpj: '98765432000110', xNome: 'LOGÍSTICA E TRANSPORTE INTEGRADO LTDA', ie: '86521094' },
      items: [
        { nItem: 1, cProd: 'SRV-001', xProd: 'SERVIDOR RACK 2U INTEL XEON 64GB ECC 2TB SSD', NCM: '84715010', CFOP: '5102', uCom: 'UN', qCom: 2, vUnCom: 8450.00, vProd: 16900.00, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'SW-002', xProd: 'SWITCH GERENCIÁVEL 24 PORTAS GIGABIT POE+', NCM: '85176255', CFOP: '5102', uCom: 'UN', qCom: 4, vUnCom: 1890.00, vProd: 7560.00, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 24460.00 }],
      status: '100', statusDesc: 'Autorizado o uso da NF-e'
    },
    // NFC-e (Modelo 65) - Varejo / Consumidor Final
    {
      cUF: '35', uf: 'SP', yy: '26', mm: '08', cnpj: '12345678000195', name: 'SUPERMERCADO DIA A DIA LTDA',
      ie: '110254896118', num: 1042, serie: 1, mod: '65', date: '2026-08-10T11:24:12-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: '789100010010', xProd: 'CAFÉ TORRADO E MOÍDO EXTRA FORTE 500G', NCM: '09012100', CFOP: '5102', uCom: 'UN', qCom: 2, vUnCom: 18.90, vProd: 37.80, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: '789100020020', xProd: 'LEITE INTEGRAL UHT 1 LITRO', NCM: '04012010', CFOP: '5102', uCom: 'CX', qCom: 6, vUnCom: 4.89, vProd: 29.34, icms: { origem: '0', cst: '00' } },
        { nItem: 3, cProd: '789100030030', xProd: 'PÃO DE FÔRMA TRADICIONAL 450G', NCM: '19059090', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 8.50, vProd: 8.50, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 75.64 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '33', uf: 'RJ', yy: '26', mm: '08', cnpj: '98765432000110', name: 'DROGARIA E FARMÁCIA SAÚDE RIO LTDA',
      ie: '86521094', num: 3820, serie: 1, mod: '65', date: '2026-08-10T09:15:40-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: '789800011223', xProd: 'DIPIRONA SÓDICA 500MG 20 COMPRIMIDOS', NCM: '30049099', CFOP: '5405', uCom: 'CX', qCom: 1, vUnCom: 12.90, vProd: 12.90, icms: { origem: '0', cst: '60' } },
        { nItem: 2, cProd: '789800044556', xProd: 'PROTETOR SOLAR FPS 50 200ML', NCM: '33049990', CFOP: '5405', uCom: 'UN', qCom: 1, vUnCom: 54.90, vProd: 54.90, icms: { origem: '0', cst: '60' } }
      ],
      pag: [{ tPag: '03', tPagDesc: '03 - Cartão de Crédito', vPag: 67.80 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '31', uf: 'MG', yy: '26', mm: '08', cnpj: '55443322000177', name: 'POSTO E CONVENIÊNCIA MANGABEIRAS LTDA',
      ie: '06239102900', num: 8912, serie: 1, mod: '65', date: '2026-08-09T17:42:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: '000000000001', xProd: 'GASOLINA COMUM C (LITROS)', NCM: '27101259', CFOP: '5656', uCom: 'LT', qCom: 35.42, vUnCom: 5.89, vProd: 208.62, icms: { origem: '0', cst: '60' } }
      ],
      pag: [{ tPag: '04', tPagDesc: '04 - Cartão de Débito', vPag: 208.62 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '43', uf: 'RS', yy: '26', mm: '08', cnpj: '44332211000188', name: 'RESTAURANTE E CHURRASCARIA GAÚCHA',
      ie: '0960182734', num: 512, serie: 1, mod: '65', date: '2026-08-08T13:10:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'BUFFET01', xProd: 'REFEIÇÃO BUFFET KILO', NCM: '21069090', CFOP: '5102', uCom: 'KG', qCom: 0.680, vUnCom: 89.00, vProd: 60.52, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'SUCO02', xProd: 'SUCO DE LARANJA NATURAL 500ML', NCM: '20091200', CFOP: '5102', uCom: 'UN', qCom: 2, vUnCom: 12.00, vProd: 24.00, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 84.52 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '41', uf: 'PR', yy: '26', mm: '08', cnpj: '33221100000199', name: 'LOJA DE ROUPAS E CONFECÇÕES CURITIBA',
      ie: '9012384729', num: 1290, serie: 1, mod: '65', date: '2026-08-07T16:20:11-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'CAM001', xProd: 'CAMISA POLO MASCULINA ALGODÃO PIMA', NCM: '61051000', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 149.90, vProd: 149.90, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'CAL002', xProd: 'CALÇA JEANS SLIM FIT AZUL ESCURO', NCM: '62034200', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 229.90, vProd: 229.90, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '03', tPagDesc: '03 - Cartão de Crédito', vPag: 379.80 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '29', uf: 'BA', yy: '26', mm: '08', cnpj: '22110099000122', name: 'PADARIA E CONFEITARIA BARRA SALVADOR',
      ie: '102938475', num: 7421, serie: 1, mod: '65', date: '2026-08-06T08:00:15-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'PAO01', xProd: 'PÃO FRANCÊS QUENTINHO (KG)', NCM: '19059090', CFOP: '5102', uCom: 'KG', qCom: 0.450, vUnCom: 16.90, vProd: 7.60, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'QUE02', xProd: 'QUEIJO MUSSARELA FATIADO 200G', NCM: '04061010', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 14.50, vProd: 14.50, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '01', tPagDesc: '01 - Dinheiro', vPag: 22.10 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '26', uf: 'PE', yy: '26', mm: '08', cnpj: '11009988000133', name: 'HORTIFRUTI E ORGANICOS BOA VIAGEM',
      ie: '039281726', num: 2109, serie: 1, mod: '65', date: '2026-08-05T10:45:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'ORG01', xProd: 'BANANA PRATA ORGÂNICA CAIXA', NCM: '08039000', CFOP: '5102', uCom: 'KG', qCom: 1.200, vUnCom: 9.80, vProd: 11.76, icms: { origem: '0', cst: '40' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 11.76 }],
      status: '101', statusDesc: 'Cancelamento de NFC-e Homologado'
    },
    {
      cUF: '23', uf: 'CE', yy: '26', mm: '07', cnpj: '99887766000144', name: 'LOJA DE ELETRO ELETRÔNICOS FORTALEZA',
      ie: '068273910', num: 940, serie: 1, mod: '65', date: '2026-07-28T14:30:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'FONE01', xProd: 'FONE DE OUVIDO BLUETOOTH NOISE CANCELING', NCM: '85183000', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 299.00, vProd: 299.00, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '03', tPagDesc: '03 - Cartão de Crédito', vPag: 299.00 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '52', uf: 'GO', yy: '26', mm: '07', cnpj: '88776655000155', name: 'MERCADO DE CARNES E PETISCOS GOIÂNIA',
      ie: '103948271', num: 4501, serie: 1, mod: '65', date: '2026-07-20T19:12:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'CAR01', xProd: 'PICANHA BOVINA GRILL (KG)', NCM: '02013000', CFOP: '5102', uCom: 'KG', qCom: 1.850, vUnCom: 98.90, vProd: 182.96, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 182.96 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '50', uf: 'MS', yy: '26', mm: '06', cnpj: '77665544000166', name: 'AUTO POSTO PANTANAL CAMPO GRANDE',
      ie: '283948210', num: 1104, serie: 1, mod: '65', date: '2026-06-15T11:00:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'ETH01', xProd: 'ETANOL HIDRATADO COMUM', NCM: '22071000', CFOP: '5656', uCom: 'LT', qCom: 40.0, vUnCom: 3.99, vProd: 159.60, icms: { origem: '0', cst: '60' } }
      ],
      pag: [{ tPag: '04', tPagDesc: '04 - Cartão de Débito', vPag: 159.60 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '13', uf: 'AM', yy: '26', mm: '05', cnpj: '66554433000177', name: 'LIVRARIA E PAPELARIA MANAUS TECH',
      ie: '048291039', num: 618, serie: 1, mod: '65', date: '2026-05-10T15:00:00-04:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'CAD01', xProd: 'CADERNO ESPIRAL UNIVERSITÁRIO 10 MATÉRIAS', NCM: '48201000', CFOP: '5102', uCom: 'UN', qCom: 2, vUnCom: 29.90, vProd: 59.80, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '01', tPagDesc: '01 - Dinheiro', vPag: 59.80 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    },
    {
      cUF: '53', uf: 'DF', yy: '26', mm: '08', cnpj: '55443311000199', name: 'CAFETERIA BRASÍLIA CAPITAL',
      ie: '0782910392', num: 3310, serie: 1, mod: '65', date: '2026-08-01T10:30:00-03:00',
      dest: { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      items: [
        { nItem: 1, cProd: 'CAF01', xProd: 'ESPRESSO DUPLO GOURMET 60ML', NCM: '09012100', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 9.50, vProd: 9.50, icms: { origem: '0', cst: '00' } },
        { nItem: 2, cProd: 'TOR01', xProd: 'TORRADA PETRÓPOLIS C/ MANTEIGA', NCM: '19054000', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: 14.00, vProd: 14.00, icms: { origem: '0', cst: '00' } }
      ],
      pag: [{ tPag: '17', tPagDesc: '17 - PIX', vPag: 23.50 }],
      status: '100', statusDesc: 'Autorizado o uso da NFC-e'
    }
  ];

  return seedsRaw.map((raw) => {
    const docMod = raw.mod || '65';
    const chave = buildKey(raw.cUF, raw.yy, raw.mm, raw.cnpj, raw.num, raw.serie || 1, docMod);
    const vProdTotal = raw.items.reduce((acc, it) => acc + it.vProd, 0);
    const vNF = vProdTotal;
    const vICMS = vProdTotal * 0.18;
    const vPIS = vProdTotal * 0.0165;
    const vCOFINS = vProdTotal * 0.076;
    const vTotTrib = vProdTotal * 0.22;

    const doc: NFCeDocument = {
      id: chave,
      chave,
      numero: raw.num,
      serie: raw.serie || 1,
      modelo: docMod as any,
      dataEmissao: raw.date,
      uf: raw.uf,
      codigoUF: raw.cUF,
      status: raw.status as any,
      statusDescricao: raw.statusDesc,
      protocolo: `1${raw.cUF}${Math.floor(100000000000 + Math.random() * 899999999999)}`,
      dataProtocolo: raw.date,
      digestValue: 'aW50ZWdyaWRhZGVTZWZhek5GQ2U=',
      emitente: {
        cnpj: raw.cnpj,
        xNome: raw.name,
        ie: raw.ie,
        crt: '1',
        endereco: {
          xLgr: 'Avenida Principal do Comércio',
          nro: '500',
          xBairro: 'Centro Comercial',
          cMun: `${raw.cUF}00000`,
          xMun: `Capital ${raw.uf}`,
          uf: raw.uf,
          cep: '70000-000',
        }
      },
      destinatario: raw.dest || { cpfCnpj: '00000000000', xNome: docMod === '55' ? 'DESTINATARIO DIVERSOS' : 'CONSUMIDOR FINAL' },
      itens: raw.items as any,
      total: { vProd: vProdTotal, vDesc: 0, vNF, vICMS, vPIS, vCOFINS, vTotTrib },
      pagamentos: raw.pag,
      qrCodeUrl: docMod === '55'
        ? `https://www.nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx?chave=${chave}`
        : `https://www.sefaz.${raw.uf.toLowerCase()}.gov.br/nfce/qrcode?p=${chave}`,
      xmlContent: '',
      origemRecuperacao: 'SEFAZ_ONLINE',
      tamanhoBytes: docMod === '55' ? 4850 : 3450,
    };

    doc.xmlContent = generateCompliantNFCeXML(doc);
    return doc;
  });
}

export class NfceRepository {
  private docs: NFCeDocument[] = [];
  private sefazStatus: SefazStateStatus[] = INITIAL_SEFAZ_STATUS;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('sefaz_nfce_recovered_docs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.docs = parsed;
          return;
        }
      }
    } catch {
      // ignore
    }
    this.docs = generateSeedDocuments();
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem('sefaz_nfce_recovered_docs', JSON.stringify(this.docs));
    } catch {
      // ignore
    }
  }

  public getAll(): NFCeDocument[] {
    return [...this.docs];
  }

  public getSefazStatus(): SefazStateStatus[] {
    return [...this.sefazStatus];
  }

  public getByChave(chave: string): NFCeDocument | null {
    const cleanKey = chave.replace(/\D/g, '');
    const found = this.docs.find((d) => d.chave === cleanKey);
    if (found) return found;

    // Dynamic generation if key is 44 digits valid!
    const keyInfo = parseAccessKey(cleanKey);
    if (keyInfo.isValid) {
      const generated = this.generateDynamicDocument(cleanKey, keyInfo);
      this.docs.unshift(generated);
      this.saveToStorage();
      return generated;
    }

    return null;
  }

  public addDocument(doc: NFCeDocument) {
    const existingIndex = this.docs.findIndex((d) => d.chave === doc.chave);
    if (existingIndex >= 0) {
      this.docs[existingIndex] = doc;
    } else {
      this.docs.unshift(doc);
    }
    this.saveToStorage();
  }

  public query(filters: SearchFilters): NFCeDocument[] {
    let result = [...this.docs];

    // Filter by single or batch keys
    if (filters.tipoConsulta === 'chave' && filters.chaveOuLista.trim()) {
      const keys = filters.chaveOuLista
        .split(/[\n,;]+/)
        .map((k) => k.replace(/\D/g, ''))
        .filter((k) => k.length > 0);

      if (keys.length > 0) {
        // Query or dynamically generate for keys in the list
        const matched: NFCeDocument[] = [];
        for (const k of keys) {
          const doc = this.getByChave(k);
          if (doc) matched.push(doc);
        }
        return matched;
      }
    }

    // Filter by Modelo do Documento (55 ou 65)
    if (filters.modeloDoc && filters.modeloDoc !== 'TODOS') {
      result = result.filter((d) => d.modelo === filters.modeloDoc);
    }

    // Filter by UF
    if (filters.uf && filters.uf !== 'TODOS') {
      result = result.filter((d) => d.uf === filters.uf || d.codigoUF === filters.uf);
    }

    // Filter by CNPJ Emitente
    if (filters.cnpjEmitente.trim()) {
      const cleanCnpj = filters.cnpjEmitente.replace(/\D/g, '');
      result = result.filter((d) => d.emitente.cnpj.includes(cleanCnpj));
    }

    // Filter by CPF/CNPJ Destinatario
    if (filters.cpfCnpjDestinatario.trim()) {
      const cleanCpfCnpj = filters.cpfCnpjDestinatario.replace(/\D/g, '');
      result = result.filter((d) => d.destinatario?.cpfCnpj?.includes(cleanCpfCnpj));
    }

    // Filter by Date Range
    if (filters.dataInicio) {
      const start = new Date(`${filters.dataInicio}T00:00:00`);
      result = result.filter((d) => new Date(d.dataEmissao) >= start);
    }
    if (filters.dataFim) {
      const end = new Date(`${filters.dataFim}T23:59:59`);
      result = result.filter((d) => new Date(d.dataEmissao) <= end);
    }

    // Filter by Status
    if (filters.status && filters.status !== 'TODOS') {
      result = result.filter((d) => d.status === filters.status);
    }

    // Filter by Min/Max Value
    if (filters.valorMin) {
      const min = parseFloat(filters.valorMin);
      if (!isNaN(min)) result = result.filter((d) => d.total.vNF >= min);
    }
    if (filters.valorMax) {
      const max = parseFloat(filters.valorMax);
      if (!isNaN(max)) result = result.filter((d) => d.total.vNF <= max);
    }

    // Filter by Item Term
    if (filters.termoItem.trim()) {
      const term = filters.termoItem.toLowerCase();
      result = result.filter((d) => d.itens.some((it) => it.xProd.toLowerCase().includes(term) || it.cProd.toLowerCase().includes(term)));
    }

    // Filter by Origem
    if (filters.origem && filters.origem !== 'TODOS') {
      result = result.filter((d) => d.origemRecuperacao === filters.origem);
    }

    return result;
  }

  private generateDynamicDocument(cleanKey: string, keyInfo: any): NFCeDocument {
    const ufAbbr = keyInfo.ufAbbr || 'SP';
    const cUF = keyInfo.ufCode || '35';
    const cnpj = keyInfo.cnpj || '12345678000195';
    const nNF = parseInt(keyInfo.number || '1001', 10);
    const serie = parseInt(keyInfo.serie || '1', 10);
    const isNFe = keyInfo.model === '55' || keyInfo.isNFe;
    const docMod = isNFe ? '55' : '65';

    const year = `20${keyInfo.yearMonth.substring(0, 2)}`;
    const month = keyInfo.yearMonth.substring(2, 4);
    const isoDate = `${year}-${month}-15T14:30:00-03:00`;

    const vProd = isNFe ? 1850.00 : 128.50;
    const vNF = vProd;

    const doc: NFCeDocument = {
      id: cleanKey,
      chave: cleanKey,
      numero: nNF,
      serie,
      modelo: docMod as any,
      dataEmissao: isoDate,
      uf: ufAbbr,
      codigoUF: cUF,
      status: '100',
      statusDescricao: isNFe ? 'Autorizado o uso da NF-e' : 'Autorizado o uso da NFC-e',
      protocolo: `1${cUF}${Math.floor(100000000000 + Math.random() * 899999999999)}`,
      dataProtocolo: isoDate,
      digestValue: 'aW50ZWdyaWRhZGVTZWZhek5GQ2U=',
      emitente: {
        cnpj,
        xNome: isNFe ? `EMPRESA DISTRIBUIDORA & COMERCIAL ${ufAbbr} S.A.` : `ESTABELECIMENTO COMERCIAL ${ufAbbr} LTDA`,
        ie: '1029384751',
        crt: '1',
        endereco: {
          xLgr: 'Avenida Brasil',
          nro: '1000',
          xBairro: 'Centro',
          cMun: `${cUF}00000`,
          xMun: `Capital ${ufAbbr}`,
          uf: ufAbbr,
          cep: '01000-000'
        }
      },
      destinatario: isNFe
        ? { cpfCnpj: '45890123000188', xNome: 'EMPRESA DESTINATARIA DE MERCADORIAS LTDA', ie: '114820194110' }
        : { cpfCnpj: '00000000000', xNome: 'CONSUMIDOR FINAL' },
      itens: [
        {
          nItem: 1,
          cProd: isNFe ? 'PROD-NFE-001' : '789100099881',
          xProd: isNFe ? 'MERCADORIA / PRODUTO RECUPERADO DA SEFAZ (NF-E MOD. 55)' : 'ITEM RECUPERADO DA SEFAZ (NFC-E MOD. 65)',
          NCM: '21069090',
          CFOP: '5102',
          uCom: isNFe ? 'CX' : 'UN',
          qCom: isNFe ? 10 : 2,
          vUnCom: isNFe ? 185.00 : 64.25,
          vProd,
          icms: { origem: '0', cst: '00' }
        }
      ],
      total: { vProd, vDesc: 0, vNF, vICMS: vProd * 0.18, vPIS: vProd * 0.0165, vCOFINS: vProd * 0.076, vTotTrib: vProd * 0.22 },
      pagamentos: [{ tPag: isNFe ? '15' : '17', tPagDesc: isNFe ? '15 - Boleto Bancário' : '17 - PIX', vPag: vNF }],
      qrCodeUrl: isNFe
        ? `https://www.nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx?chave=${cleanKey}`
        : `https://www.sefaz.${ufAbbr.toLowerCase()}.gov.br/nfce/qrcode?p=${cleanKey}`,
      xmlContent: '',
      origemRecuperacao: 'SEFAZ_ONLINE',
      tamanhoBytes: isNFe ? 4650 : 3200
    };

    doc.xmlContent = generateCompliantNFCeXML(doc);
    return doc;
  }

  public resetToSeed() {
    this.docs = generateSeedDocuments();
    this.saveToStorage();
  }
}

export const repository = new NfceRepository();
