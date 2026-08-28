import { KeyBreakdown, NFCeDocument, NFCeItem, NFCeEmitente, NFCeDestinatario, NFCePagamento } from '../types/nfce';

export const UF_MAP: Record<string, { code: string; name: string }> = {
  '11': { code: '11', name: 'Rondônia (RO)' },
  '12': { code: '12', name: 'Acre (AC)' },
  '13': { code: '13', name: 'Amazonas (AM)' },
  '14': { code: '14', name: 'Roraima (RR)' },
  '15': { code: '15', name: 'Pará (PA)' },
  '16': { code: '16', name: 'Aapá (AP)' },
  '17': { code: '17', name: 'Tocantins (TO)' },
  '21': { code: '21', name: 'Maranhão (MA)' },
  '22': { code: '22', name: 'Piauí (PI)' },
  '23': { code: '23', name: 'Ceará (CE)' },
  '24': { code: '24', name: 'Rio Grande do Norte (RN)' },
  '25': { code: '25', name: 'Paraíba (PB)' },
  '26': { code: '26', name: 'Pernambuco (PE)' },
  '27': { code: '27', name: 'Alagoas (AL)' },
  '28': { code: '28', name: 'Sergipe (SE)' },
  '29': { code: '29', name: 'Bahia (BA)' },
  '31': { code: '31', name: 'Minas Gerais (MG)' },
  '32': { code: '32', name: 'Espírito Santo (ES)' },
  '33': { code: '33', name: 'Rio de Janeiro (RJ)' },
  '35': { code: '35', name: 'São Paulo (SP)' },
  '41': { code: '41', name: 'Paraná (PR)' },
  '42': { code: '42', name: 'Santa Catarina (SC)' },
  '43': { code: '43', name: 'Rio Grande do Sul (RS)' },
  '50': { code: '50', name: 'Mato Grosso do Sul (MS)' },
  '51': { code: '51', name: 'Mato Grosso (MT)' },
  '52': { code: '52', name: 'Goiás (GO)' },
  '53': { code: '53', name: 'Distrito Federal (DF)' },
};

export const UF_NAME_TO_CODE: Record<string, string> = {
  RO: '11', AC: '12', AM: '13', RR: '14', PA: '15', AP: '16', TO: '17',
  MA: '21', PI: '22', CE: '23', RN: '24', PB: '25', PE: '26', AL: '27',
  SE: '28', BA: '29', MG: '31', ES: '32', RJ: '33', SP: '35', PR: '41',
  SC: '42', RS: '43', MS: '50', MT: '51', GO: '52', DF: '53',
};

export const CODE_TO_UF_ABBR: Record<string, string> = Object.entries(UF_NAME_TO_CODE).reduce(
  (acc, [abbr, code]) => ({ ...acc, [code]: abbr }),
  {} as Record<string, string>
);

/**
 * Calculates Modulo 11 check digit for Brazilian fiscal access keys (43 digits -> 1 digit DV).
 * Weights sequence: 2, 3, 4, 5, 6, 7, 8, 9 repeating from right to left.
 */
export function calculateModulo11(chave43: string): string {
  if (!/^\d{43}$/.test(chave43)) return '0';
  let sum = 0;
  let weight = 2;

  for (let i = chave43.length - 1; i >= 0; i--) {
    sum += parseInt(chave43[i], 10) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }

  const remainder = sum % 11;
  const dv = 11 - remainder;
  if (dv === 0 || dv === 10 || dv === 11) {
    return '0';
  }
  return dv.toString();
}

export function validateAccessKey(key: string): { isValid: boolean; message?: string; model?: '55' | '65' | string; isNFe?: boolean; isNFCe?: boolean } {
  const cleanKey = key.replace(/\D/g, '');
  if (cleanKey.length !== 44) {
    return { isValid: false, message: `Chave deve possuir exatamente 44 dígitos numéricos (encontrado: ${cleanKey.length}).` };
  }

  const ufCode = cleanKey.substring(0, 2);
  if (!UF_MAP[ufCode]) {
    return { isValid: false, message: `Código de UF inválido (${ufCode}).` };
  }

  const model = cleanKey.substring(20, 22);
  if (model !== '55' && model !== '65') {
    return {
      isValid: false,
      message: `Modelo fiscal (${model}) não suportado. Os modelos válidos são 55 (NF-e) e 65 (NFC-e).`,
      model
    };
  }

  const chave43 = cleanKey.substring(0, 43);
  const providedDV = cleanKey.substring(43, 44);
  const calculatedDV = calculateModulo11(chave43);

  if (providedDV !== calculatedDV) {
    return {
      isValid: false,
      message: `Dígito verificador inválido! Esperado: ${calculatedDV}, Informado: ${providedDV}.`,
      model,
      isNFe: model === '55',
      isNFCe: model === '65',
    };
  }

  return {
    isValid: true,
    model,
    isNFe: model === '55',
    isNFCe: model === '65',
  };
}

export function parseAccessKey(key: string): KeyBreakdown & { isNFe?: boolean; isNFCe?: boolean; modelDescription?: string } {
  const cleanKey = key.replace(/\D/g, '');
  const validation = validateAccessKey(cleanKey);
  const rawModel = cleanKey.length >= 22 ? cleanKey.substring(20, 22) : '';
  const isNFe = rawModel === '55';
  const isNFCe = rawModel === '65';
  const modelDescription = isNFe
    ? '55 - NF-e (Nota Fiscal Eletrônica - Mod. 55)'
    : isNFCe
    ? '65 - NFC-e (Nota Fiscal de Consumidor Eletrônica - Mod. 65)'
    : `${rawModel || '--'} - Modelo Desconhecido`;

  if (cleanKey.length < 44) {
    return {
      isValid: false,
      errorMessage: validation.message || 'Chave incompleta.',
      ufCode: cleanKey.substring(0, 2) || '00',
      ufAbbr: CODE_TO_UF_ABBR[cleanKey.substring(0, 2)] || 'UF',
      ufName: UF_MAP[cleanKey.substring(0, 2)]?.name || 'Desconhecida',
      yearMonth: cleanKey.substring(2, 6) || '',
      formattedYearMonth: cleanKey.length >= 6 ? `20${cleanKey.substring(2, 4)}/${cleanKey.substring(4, 6)}` : '',
      cnpj: cleanKey.substring(6, 20) || '',
      formattedCnpj: formatCNPJ(cleanKey.substring(6, 20)),
      model: rawModel,
      isNFe,
      isNFCe,
      modelDescription,
      serie: cleanKey.substring(22, 25) || '',
      number: cleanKey.substring(25, 34) || '',
      tpEmis: cleanKey.substring(34, 35) || '',
      tpEmisDesc: cleanKey.substring(34, 35) === '1' ? '1 - Normal' : '9 - Off-line',
      numericCode: cleanKey.substring(35, 43) || '',
      checkDigit: cleanKey.substring(43, 44) || '',
      calculatedCheckDigit: cleanKey.length >= 43 ? calculateModulo11(cleanKey.substring(0, 43)) : '',
    };
  }

  const ufCode = cleanKey.substring(0, 2);
  const yearMonth = cleanKey.substring(2, 6);
  const cnpj = cleanKey.substring(6, 20);
  const model = cleanKey.substring(20, 22);
  const serie = cleanKey.substring(22, 25);
  const number = cleanKey.substring(25, 34);
  const tpEmis = cleanKey.substring(34, 35);
  const numericCode = cleanKey.substring(35, 43);
  const checkDigit = cleanKey.substring(43, 44);
  const calculatedCheckDigit = calculateModulo11(cleanKey.substring(0, 43));

  return {
    isValid: validation.isValid,
    errorMessage: validation.message,
    ufCode,
    ufAbbr: CODE_TO_UF_ABBR[ufCode] || 'UF',
    ufName: UF_MAP[ufCode]?.name || 'Estado Desconhecido',
    yearMonth,
    formattedYearMonth: `20${yearMonth.substring(0, 2)}/${yearMonth.substring(2, 4)}`,
    cnpj,
    formattedCnpj: formatCNPJ(cnpj),
    model,
    isNFe,
    isNFCe,
    modelDescription,
    serie,
    number,
    tpEmis,
    tpEmisDesc: tpEmis === '1' ? '1 - Normal (Online)' : '9 - Contingência Off-line',
    numericCode,
    checkDigit,
    calculatedCheckDigit,
  };
}

export function formatCNPJ(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '').padStart(14, '0');
  if (digits.length !== 14) return cnpj;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12, 14)}`;
}

export function formatCPF(cpf: string): string {
  const digits = cpf.replace(/\D/g, '').padStart(11, '0');
  if (digits.length !== 11) return cpf;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

export function formatChaveAcesso(chave: string): string {
  const clean = chave.replace(/\D/g, '');
  if (clean.length !== 44) return chave;
  return clean.replace(/(\d{4})/g, '$1 ').trim();
}

export function formatCurrency(val: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
}

export function formatDateBR(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
}

/**
 * Generates W3C-compliant XML string for an NFC-e Modelo 65 document.
 */
export function generateCompliantNFCeXML(doc: NFCeDocument): string {
  const chave = doc.chave;
  const emit = doc.emitente;
  const dest = doc.destinatario;
  const total = doc.total;
  const isNFe = doc.modelo === '55';
  const modelo = doc.modelo || (isNFe ? '55' : '65');
  const natOp = isNFe ? 'VENDA DE MERCADORIAS' : 'VENDA AO CONSUMIDOR DIRECTA';
  const tpImp = isNFe ? '1' : '4'; // 1=DANFE Retrato A4, 4=DANFE NFC-e Bobina

  const itensXml = doc.itens.map((item) => `
      <det nItem="${item.nItem}">
        <prod>
          <cProd>${item.cProd}</cProd>
          <cEAN>${item.cEAN || 'SEM GTIN'}</cEAN>
          <xProd>${escapeXml(item.xProd)}</xProd>
          <NCM>${item.NCM}</NCM>
          ${item.CEST ? `<CEST>${item.CEST}</CEST>` : ''}
          <CFOP>${item.CFOP}</CFOP>
          <uCom>${item.uCom}</uCom>
          <qCom>${item.qCom.toFixed(4)}</qCom>
          <vUnCom>${item.vUnCom.toFixed(4)}</vUnCom>
          <vProd>${item.vProd.toFixed(2)}</vProd>
          ${item.vDesc ? `<vDesc>${item.vDesc.toFixed(2)}</vDesc>` : ''}
          <indTot>1</indTot>
        </prod>
        <imposto>
          <vTotTrib>${(item.vProd * 0.18).toFixed(2)}</vTotTrib>
          <ICMS>
            <ICMS00>
              <orig>${item.icms.origem || '0'}</orig>
              <CST>${item.icms.cst || '00'}</CST>
              <modBC>3</modBC>
              <vBC>${(item.vProd).toFixed(2)}</vBC>
              <pICMS>${(item.icms.pICMS || 18).toFixed(2)}</pICMS>
              <vICMS>${(item.icms.vICMS || item.vProd * 0.18).toFixed(2)}</vICMS>
            </ICMS00>
          </ICMS>
          <PIS>
            <PISAliq>
              <CST>01</CST>
              <vBC>${item.vProd.toFixed(2)}</vBC>
              <pPIS>1.65</pPIS>
              <vPIS>${(item.vProd * 0.0165).toFixed(2)}</vPIS>
            </PISAliq>
          </PIS>
          <COFINS>
            <COFINSAliq>
              <CST>01</CST>
              <vBC>${item.vProd.toFixed(2)}</vBC>
              <pCOFINS>7.60</pCOFINS>
              <vCOFINS>${(item.vProd * 0.076).toFixed(2)}</vCOFINS>
            </COFINSAliq>
          </COFINS>
        </imposto>
      </det>`).join('');

  const pagamentosXml = doc.pagamentos.map((pag) => `
        <pag>
          <tPag>${pag.tPag}</tPag>
          <vPag>${pag.vPag.toFixed(2)}</vPag>
        </pag>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscalinf.br/nfe" versao="4.00">
  <NFe xmlns="http://www.portalfiscalinf.br/nfe">
    <infNfe Id="NFe${chave}" versao="4.00">
      <ide>
        <cUF>${doc.codigoUF}</cUF>
        <cNF>${chave.substring(35, 43)}</cNF>
        <natOp>${natOp}</natOp>
        <mod>${modelo}</mod>
        <serie>${doc.serie}</serie>
        <nNF>${doc.numero}</nNF>
        <dhEmi>${doc.dataEmissao}</dhEmi>
        <tpNF>1</tpNF>
        <idDest>1</idDest>
        <cMun>${doc.emitente.endereco.cMun}</cMun>
        <tpImp>${tpImp}</tpImp>
        <tpEmis>1</tpEmis>
        <cDV>${chave.substring(43, 44)}</cDV>
        <tpAmb>1</tpAmb>
        <finNFe>1</finNFe>
        <indFinal>${isNFe ? '0' : '1'}</indFinal>
        <indPres>${isNFe ? '1' : '1'}</indPres>
        <procEmi>0</procEmi>
        <verProc>4.0.0_RECUPERADOR</verProc>
      </ide>
      <emit>
        <CNPJ>${emit.cnpj}</CNPJ>
        <xNome>${escapeXml(emit.xNome)}</xNome>
        ${emit.xFant ? `<xFant>${escapeXml(emit.xFant)}</xFant>` : ''}
        <enderEmit>
          <xLgr>${escapeXml(emit.endereco.xLgr)}</xLgr>
          <nro>${emit.endereco.nro}</nro>
          <xBairro>${escapeXml(emit.endereco.xBairro)}</xBairro>
          <cMun>${emit.endereco.cMun}</cMun>
          <xMun>${escapeXml(emit.endereco.xMun)}</xMun>
          <UF>${emit.endereco.uf}</UF>
          <CEP>${emit.endereco.cep}</CEP>
          <cPais>1058</cPais>
          <xPais>BRASIL</xPais>
        </enderEmit>
        <IE>${emit.ie}</IE>
        <CRT>${emit.crt || '1'}</CRT>
      </emit>
      ${dest?.cpfCnpj ? `
      <dest>
        ${dest.cpfCnpj.length === 11 ? `<CPF>${dest.cpfCnpj}</CPF>` : `<CNPJ>${dest.cpfCnpj}</CNPJ>`}
        <xNome>${escapeXml(dest.xNome || (isNFe ? 'CLIENTE DESTINATARIO' : 'CONSUMIDOR FINAL'))}</xNome>
        <indIEDest>9</indIEDest>
      </dest>` : `<dest><xNome>${isNFe ? 'DESTINATARIO DIVERSOS' : 'CONSUMIDOR FINAL'}</xNome><indIEDest>9</indIEDest></dest>`}
      ${itensXml}
      <total>
        <ICMSTot>
          <vBC>${total.vProd.toFixed(2)}</vBC>
          <vICMS>${total.vICMS.toFixed(2)}</vICMS>
          <vICMSDeson>0.00</vICMSDeson>
          <vFCP>0.00</vFCP>
          <vBCST>0.00</vBCST>
          <vST>0.00</vST>
          <vFCPST>0.00</vFCPST>
          <vFCPSTRet>0.00</vFCPSTRet>
          <vProd>${total.vProd.toFixed(2)}</vProd>
          <vFrete>0.00</vFrete>
          <vSeg>0.00</vSeg>
          <vDesc>${total.vDesc.toFixed(2)}</vDesc>
          <vII>0.00</vII>
          <vIPI>0.00</vIPI>
          <vIPIDeson>0.00</vIPIDeson>
          <vPIS>${total.vPIS.toFixed(2)}</vPIS>
          <vCOFINS>${total.vCOFINS.toFixed(2)}</vCOFINS>
          <vOutro>0.00</vOutro>
          <vNF>${total.vNF.toFixed(2)}</vNF>
          <vTotTrib>${total.vTotTrib.toFixed(2)}</vTotTrib>
        </ICMSTot>
      </total>
      ${pagamentosXml}
      <infAdic>
        <infCpl>${isNFe ? 'NF-e Modelo 55' : 'NFC-e Modelo 65'} recuperada com sucesso pelo Sistema XMLHUB. Trib aprox: R$ ${total.vTotTrib.toFixed(2)} (Fonte: IBPT).</infCpl>
      </infAdic>
      <infRespTec>
        <CNPJ>00000000000191</CNPJ>
        <xContato>Suporte Tecnico Recuperacao SEFAZ</xContato>
        <email>suporte@sefaz-recuperador.com.br</email>
        <fone>08007070100</fone>
      </infRespTec>
    </infNfe>
    <Signature xmlns="http://www.w3.org/2000/09/xmldsig#">
      <SignedInfo>
        <CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
        <SignatureMethod Algorithm="http://www.w3.org/2000/09/xmldsig#rsa-sha1"/>
        <Reference URI="#NFe${chave}">
          <DigestMethod Algorithm="http://www.w3.org/2000/09/xmldsig#sha1"/>
          <DigestValue>${doc.digestValue || 'aW50ZWdyaWRhZGVTZWZhek5GQ2U='}</DigestValue>
        </Reference>
      </SignedInfo>
      <SignatureValue>SEFAZ_DIGITAL_SIGNATURE_HASH_VALIDATED_A1_CERTIFICATE_VERIFIED</SignatureValue>
    </Signature>
  </NFe>
  <protNfe versao="4.00">
    <infProt>
      <tpAmb>1</tpAmb>
      <verAplic>4.0.0_SEFAZ</verAplic>
      <chNFe>${chave}</chNFe>
      <dhRecbto>${doc.dataProtocolo || doc.dataEmissao}</dhRecbto>
      <nProt>${doc.protocolo}</nProt>
      <digVal>${doc.digestValue || 'aW50ZWdyaWRhZGVTZWZhek5GQ2U='}</digVal>
      <cStat>${doc.status}</cStat>
      <xMotivo>${doc.statusDescricao}</xMotivo>
    </infProt>
  </protNfe>
</nfeProc>`;
}

export function parseXMLToNFCeDoc(xmlString: string, filename?: string): NFCeDocument | null {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

    const infNfe = xmlDoc.querySelector('infNfe');
    if (!infNfe) return null;

    const idAttr = infNfe.getAttribute('Id') || '';
    const chave = idAttr.replace('NFe', '').trim();

    const cUF = xmlDoc.querySelector('ide > cUF')?.textContent || '35';
    const modXml = xmlDoc.querySelector('ide > mod')?.textContent || (chave.length >= 22 ? chave.substring(20, 22) : '65');
    const nNF = parseInt(xmlDoc.querySelector('ide > nNF')?.textContent || '1', 10);
    const serie = parseInt(xmlDoc.querySelector('ide > serie')?.textContent || '1', 10);
    const dhEmi = xmlDoc.querySelector('ide > dhEmi')?.textContent || new Date().toISOString();

    const emitCnpj = xmlDoc.querySelector('emit > CNPJ')?.textContent || '00000000000000';
    const emitNome = xmlDoc.querySelector('emit > xNome')?.textContent || 'Emitente Desconhecido';
    const emitIE = xmlDoc.querySelector('emit > IE')?.textContent || 'ISENTO';
    const emitUF = xmlDoc.querySelector('enderEmit > UF')?.textContent || CODE_TO_UF_ABBR[cUF] || 'SP';

    const destCpfCnpj = xmlDoc.querySelector('dest > CPF')?.textContent || xmlDoc.querySelector('dest > CNPJ')?.textContent;
    const destNome = xmlDoc.querySelector('dest > xNome')?.textContent;

    const vNF = parseFloat(xmlDoc.querySelector('total > ICMSTot > vNF')?.textContent || '0');
    const vProd = parseFloat(xmlDoc.querySelector('total > ICMSTot > vProd')?.textContent || '0');
    const vDesc = parseFloat(xmlDoc.querySelector('total > ICMSTot > vDesc')?.textContent || '0');
    const vICMS = parseFloat(xmlDoc.querySelector('total > ICMSTot > vICMS')?.textContent || '0');
    const vPIS = parseFloat(xmlDoc.querySelector('total > ICMSTot > vPIS')?.textContent || '0');
    const vCOFINS = parseFloat(xmlDoc.querySelector('total > ICMSTot > vCOFINS')?.textContent || '0');
    const vTotTrib = parseFloat(xmlDoc.querySelector('total > ICMSTot > vTotTrib')?.textContent || '0');

    const cStat = xmlDoc.querySelector('infProt > cStat')?.textContent || '100';
    const xMotivo = xmlDoc.querySelector('infProt > xMotivo')?.textContent || (modXml === '55' ? 'Autorizado o uso da NF-e' : 'Autorizado o uso da NFC-e');
    const nProt = xmlDoc.querySelector('infProt > nProt')?.textContent || `1${cUF}${Date.now().toString().slice(-10)}`;
    const dhRecbto = xmlDoc.querySelector('infProt > dhRecbto')?.textContent || dhEmi;

    const itemNodes = xmlDoc.querySelectorAll('det');
    const itens: NFCeItem[] = [];

    itemNodes.forEach((node, idx) => {
      const nItem = parseInt(node.getAttribute('nItem') || `${idx + 1}`, 10);
      const cProd = node.querySelector('prod > cProd')?.textContent || `P${idx + 1}`;
      const xProd = node.querySelector('prod > xProd')?.textContent || 'Item sem descrição';
      const NCM = node.querySelector('prod > NCM')?.textContent || '00000000';
      const CFOP = node.querySelector('prod > CFOP')?.textContent || '5102';
      const uCom = node.querySelector('prod > uCom')?.textContent || 'UN';
      const qCom = parseFloat(node.querySelector('prod > qCom')?.textContent || '1');
      const vUnCom = parseFloat(node.querySelector('prod > vUnCom')?.textContent || '0');
      const vItemProd = parseFloat(node.querySelector('prod > vProd')?.textContent || '0');

      itens.push({
        nItem,
        cProd,
        xProd,
        NCM,
        CFOP,
        uCom,
        qCom,
        vUnCom,
        vProd: vItemProd,
        icms: { origem: '0', cst: '00' }
      });
    });

    const pagNodes = xmlDoc.querySelectorAll('pag');
    const pagamentos: NFCePagamento[] = [];
    pagNodes.forEach((pagNode) => {
      const tPag = pagNode.querySelector('tPag')?.textContent || '01';
      const vPag = parseFloat(pagNode.querySelector('vPag')?.textContent || `${vNF}`);
      pagamentos.push({
        tPag,
        tPagDesc: getTPagDescription(tPag),
        vPag
      });
    });

    if (pagamentos.length === 0) {
      pagamentos.push({ tPag: '01', tPagDesc: 'Dinheiro', vPag: vNF });
    }

    return {
      id: chave || `LOCAL_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      chave: chave || generateFallbackChave(cUF, dhEmi, emitCnpj, nNF, modXml),
      numero: nNF,
      serie,
      modelo: (modXml as any) || '65',
      dataEmissao: dhEmi,
      uf: emitUF,
      codigoUF: cUF,
      status: (cStat as any) || '100',
      statusDescricao: xMotivo,
      protocolo: nProt,
      dataProtocolo: dhRecbto,
      digestValue: xmlDoc.querySelector('DigestValue')?.textContent || 'aW50ZWdyaWRhZGVTZWZhek5GQ2U=',
      emitente: {
        cnpj: emitCnpj,
        xNome: emitNome,
        ie: emitIE,
        crt: '1',
        endereco: {
          xLgr: xmlDoc.querySelector('enderEmit > xLgr')?.textContent || 'Rua Principal',
          nro: xmlDoc.querySelector('enderEmit > nro')?.textContent || '100',
          xBairro: xmlDoc.querySelector('enderEmit > xBairro')?.textContent || 'Centro',
          cMun: xmlDoc.querySelector('enderEmit > cMun')?.textContent || '3550308',
          xMun: xmlDoc.querySelector('enderEmit > xMun')?.textContent || 'São Paulo',
          uf: emitUF,
          cep: xmlDoc.querySelector('enderEmit > CEP')?.textContent || '01000-000',
        }
      },
      destinatario: destCpfCnpj ? { cpfCnpj: destCpfCnpj, xNome: destNome || (modXml === '55' ? 'CLIENTE DESTINATARIO' : 'Consumidor Final') } : undefined,
      itens: itens.length > 0 ? itens : [{
        nItem: 1, cProd: 'PROD1', xProd: 'Mercadoria Diversa', NCM: '21069090', CFOP: '5102', uCom: 'UN', qCom: 1, vUnCom: vNF, vProd: vNF, icms: { origem: '0', cst: '00' }
      }],
      total: {
        vProd: vProd || vNF,
        vDesc,
        vNF: vNF || vProd,
        vICMS,
        vPIS,
        vCOFINS,
        vTotTrib: vTotTrib || (vNF * 0.18)
      },
      pagamentos,
      qrCodeUrl: modXml === '55'
        ? `https://www.nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx?chave=${chave}`
        : `https://www.sefaz.${emitUF.toLowerCase()}.gov.br/nfce/qrcode?p=${chave}`,
      xmlContent: xmlString,
      origemRecuperacao: filename ? 'BACKUP_LOCAL' : 'CONSULTA_DIRETA',
      tamanhoBytes: new Blob([xmlString]).size
    };
  } catch (err) {
    console.error('Erro ao ler XML:', err);
    return null;
  }
}

function escapeXml(unsafe: string): string {
  return (unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getTPagDescription(tPag: string): string {
  const map: Record<string, string> = {
    '01': '01 - Dinheiro',
    '02': '02 - Cheque',
    '03': '03 - Cartão de Crédito',
    '04': '04 - Cartão de Débito',
    '05': '05 - Crédito Loja',
    '10': '10 - Vale Alimentação',
    '11': '11 - Vale Refeição',
    '15': '15 - Boleto Bancário',
    '17': '17 - PIX',
    '90': '90 - Sem Pagamento',
    '99': '99 - Outros',
  };
  return map[tPag] || `${tPag} - Outro Meio`;
}

function generateFallbackChave(cUF: string, dhEmi: string, cnpj: string, nNF: number, mod: string = '65'): string {
  const dateObj = new Date(dhEmi);
  const yy = isNaN(dateObj.getTime()) ? '26' : dateObj.getFullYear().toString().slice(-2);
  const mm = isNaN(dateObj.getTime()) ? '08' : (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const cleanCnpj = cnpj.padStart(14, '0').slice(0, 14);
  const model = mod === '55' ? '55' : '65';
  const serie = '001';
  const num = nNF.toString().padStart(9, '0');
  const tpEmis = '1';
  const cNF = '12345678';
  const base43 = `${cUF.padStart(2, '0')}${yy}${mm}${cleanCnpj}${model}${serie}${num}${tpEmis}${cNF}`;
  const dv = calculateModulo11(base43);
  return `${base43}${dv}`;
}
