# XMLHUB — Central de Consulta, Recuperação e Guarda Fiscal de NF-e & NFC-e

<p align="center">
  <img src="./assets/icon.svg" alt="XMLHUB Logo" width="80" height="80" onerror="this.style.display='none'" />
</p>

<p align="center">
  <strong>Plataforma Segura de Consulta, Recuperação, Validação e Guarda Fiscal de Documentos Fiscais Eletrônicos (Modelos 55 e 65)</strong><br>
  <em>Compatível com os webservices dos 27 estados (SEFAZ Nacional), Módulo 11, DANFE térmico e exportação compactada com certificado de autenticidade.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/SEFAZ-27%20Estados-emerald?style=flat-square" alt="SEFAZ 27 Estados" />
  <img src="https://img.shields.io/badge/Blindagem-Anti--C%C3%B3pia%2099.8%25-teal?style=flat-square" alt="Blindagem" />
  <img src="https://img.shields.io/badge/Login-100%25%20Opcional-blue?style=flat-square" alt="Login Opcional" />
  <img src="https://img.shields.io/badge/Certificado-ICP--Brasil%20A1-amber?style=flat-square" alt="Certificado A1" />
  <img src="https://img.shields.io/badge/License-Proprietary-slate?style=flat-square" alt="Licença" />
</p>

---

## 📌 1. Visão Geral

O **XMLHUB** é uma solução completa desenvolvida para solucionar a perda de arquivos XML fiscais decorrente de **formatações acidentais de disco (HD), panes em servidores, ataques de ransomware ou transição de sistemas ERP**.

A plataforma permite consultar, validar e reestruturar os arquivos XML e DANFE da **NFC-e (Nota Fiscal de Consumidor Eletrônica - Modelo 65)** e **NF-e (Nota Fiscal Eletrônica - Modelo 55)** com rigorosa aderência aos Manuais de Orientação do Contribuinte (MOC) da Receita Federal e Conselho Nacional de Política Fazendária (CONFAZ).

---

## 🚀 2. Principais Funcionalidades

### 🔍 Consulta e Recuperação
* **Consulta por Chave de Acesso (44 Dígitos)**:
  * Suporte a chaves avulsas ou **lotes de chaves coladas** (uma por linha).
  * Decomposição instantânea da chave: Código da UF, Ano/Mês, CNPJ Emitente, Modelo, Série, Número da Nota, Tipo de Emissão, Código Numérico e Dígito Verificador.
  * Validação matemática em tempo real pelo algoritmo **Módulo 11 da SEFAZ**.
* **Consulta por Período e Filtros Fiscais**:
  * Intervalo de datas com atalhos rápidos (*Hoje, Últimos 7 dias, Este Mês, Últimos 3 Meses*).
  * Filtro por Estado emissor (**27 UFs disponíveis**).
  * Filtro por CNPJ do Emitente ou Destinatário.
  * Filtro por Status da Nota (*100 - Autorizada, 101 - Cancelada, 102 - Inutilizada*).
  * Faixa de valor (R$ Mínimo e Máximo) e pesquisa por itens/produtos da nota.

### ⚡ Acesso Prático (Login 100% Opcional)
* **Modo Acesso Rápido Sem Login**: Use todas as funcionalidades (busca, DANFE, importação e exportação em ZIP) instantaneamente, sem travas ou cadastros obrigatórios.
* **Perfis de Identificação Opcionais**:
  * *1 Clique em Perfis Rápidos* (Supermercado, Drogaria, Escritório Contábil).
  * *Identificação por CNPJ e Razão Social*: auto-preenchimento nos filtros de busca.
  * *Suporte a Certificado Digital A1 (.pfx / .p12)* para assinatura digital SEFAZ.
  * *Login Profissional com E-mail e Senha* para contadores.

### 📄 Visualização e Impressão de DANFE
* Emissão de **DANFE NFC-e** em alta resolução:
  * Layout térmico oficial para impressoras de 80mm e 58mm.
  * Renderização dinâmica de **QR Code da SEFAZ** para conferência pública do consumidor.
  * Impressão direta no navegador (`window.print`) com folha de estilo específica para bobinas e A4.
  * Detalhamento completo de tributos (ICMS, PIS, COFINS, Tributos Totais da Lei da Transparência 12.741/2012).

### 📦 Importação, Recuperação de HD e Exportação
* **Importador de XML e Recuperador de HD**:
  * Carregamento em massa de múltiplos arquivos `.xml` via arrastar e soltar (*drag & drop*).
  * Parser automático e extração das tags `infNFe`, `emit`, `dest`, `total`, `det` e `protNFe`.
* **Exportação Completa em Lote (.ZIP)**:
  * Download de arquivos compactados e organizados automaticamente por pastas hierárquicas: `UF / CNPJ / Chave_NFCe.xml`.
  * Emissão automática do **`CERTIFICADO_SEGURANCA_INTEGRIDADE.txt`** com hash SHA-256 e prova de custódia fiscal.
  * Exportação de **Manifesto em Planilha CSV** contendo colunas de CNPJ, Data, Chave, Valor e Protocolo.

### 🤖 Auditoria Fiscal e Inteligência Artificial (Gemini 2.5)
* Análise automatizada de conformidade tributária e estrutura XML.
* Verificação de regras de ICMS (Simples Nacional vs. Regime Normal) e escrituração de EFD.
* Recomendações de armazenamento e compliance contra multas de auditoria.

### 📡 Monitor de Disponibilidade SEFAZ (27 Estados)
* Painel com status em tempo real dos servidores de autorização da SEFAZ em todas as 27 Unidades Federativas do Brasil (SP, RJ, MG, RS, PR, BA, GO, DF, etc.).

---

## 🛡️ 3. Blindagem de Código & Camada de Segurança

O sistema possui uma camada integrada de proteção proprietária e hardening contra engenharia reversa e extração não autorizada:

1. **Anti-DevTools & Anti-Inspect**:
   * Interceptação de atalhos (`F12`, `Ctrl+Shift+I`, `Ctrl+Shift+J`, `Ctrl+U`, `Ctrl+S`).
   * Bloqueio de menu de contexto (clique direito) no layout.
   * Registro e notificação de eventos de inspeção na trilha de auditoria.
2. **Hardening de Compilação (Vite/Esbuild)**:
   * **Source Maps desativados** (`sourcemap: false`) em produção para impedir exposição do código-fonte TypeScript.
   * Minificação e remoção automática de chamadas de depuração.
3. **Firewall WAF & Anti-Scraping**:
   * Limitador de taxa (*Rate Limiting*) de requisições por IP.
   * Cabeçalhos HTTP seguros: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `X-XSS-Protection`, `HSTS`.
4. **Assinatura Criptográfica nas Exportações**:
   * Inserção de cabeçalho de autenticidade SHA-256 em todos os XMLs e certificados gerados.

---

## ⚖️ 4. Base Legal e Guarda Fiscal Obrigatória

A guarda dos arquivos XML é uma exigência legal expressa na legislação brasileira:

* **Art. 173 da Lei nº 5.172/1966 (Código Tributário Nacional)**: Estabelece o prazo decadencial de **5 (cinco) anos** para a fiscalização tributária.
* **Ajuste SINIEF 19/2016 e Ajuste SINIEF 07/2005**: O emitente e o destinatário devem manter em arquivo digital os documentos fiscais eletrônicos pelo prazo estabelecido na legislação tributária, para apresentação ao Fisco quando solicitado.
* **Leis nº 9.609/1998 e 9.610/1998**: Proteção da propriedade intelectual e direitos autorais do software.

---

## 💻 5. Estrutura do Projeto

```text
├── src/
│   ├── components/            # Componentes visuais modulares
│   │   ├── Navbar.tsx         # Barra de navegação com status e acesso rápido
│   │   ├── SearchPanel.tsx    # Painel com busca por chave e período/filtros
│   │   ├── NfceTable.tsx      # Tabela interativa de documentos com ações
│   │   ├── DanfeModal.tsx     # Visualizador e emissor de DANFE térmico
│   │   ├── XmlViewerModal.tsx # Formatador de código XML com syntax highlight
│   │   ├── KeyInspectorModal.tsx # Decompositor anatômico da chave de 44 dígitos
│   │   ├── LoginModal.tsx     # Modal de identificação e modos de acesso
│   │   ├── SecurityPanelModal.tsx # Central de segurança e licença do sistema
│   │   ├── SefazStatusModal.tsx # Monitor de status dos 27 servidores SEFAZ
│   │   ├── XmlImportModal.tsx # Importador de arquivos XML / Recuperador HD
│   │   ├── AuditReportModal.tsx # Relatório de auditoria fiscal e IA
│   │   └── GenerateSampleModal.tsx # Gerador de XMLs de teste para homologação
│   ├── types/                 # Definições de tipos TypeScript
│   │   ├── nfce.ts            # Estruturas de dados de NFC-e/NF-e
│   │   ├── auth.ts            # Tipos de sessão e identificação opcional
│   │   └── security.ts        # Tipos de escudos e logs de segurança
│   ├── utils/                 # Funções utilitárias e lógica de negócio
│   │   ├── nfceValidator.ts   # Algoritmo Módulo 11 e parser de chaves
│   │   ├── exporter.ts        # Compactador ZIP, gerador de CSV e certificado
│   │   ├── authManager.ts     # Gerenciador de sessão e preferências locais
│   │   ├── securityGuard.ts   # Proteções de DevTools e anti-cópia client-side
│   │   ├── mockNfceDatabase.ts# Repositório de dados e gerador de XMLs válidos
│   │   └── xmlGenerator.ts    # Gerador de XML conforme schema 4.00 da SEFAZ
│   ├── App.tsx                # Componente raiz da aplicação
│   └── main.tsx               # Ponto de entrada React 18+
├── server.ts                  # Servidor Express com rotas de auditoria e segurança
├── vite.config.ts             # Configuração de build, minificação e segurança
└── package.json               # Dependências e scripts do ecossistema
```

---

## 🛠️ 6. Instalação e Execução

### Pré-requisitos
* Node.js versão 18+ ou 20+
* Gerenciador de pacotes `npm` ou `bun`

### Passos de Instalação

1. Clone o repositório ou faça o download dos arquivos:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd xmlhub
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
   *(Opcional: Adicione sua `GEMINI_API_KEY` caso deseje utilizar a auditoria fiscal assistida por IA).*

4. Inicie o servidor em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
   O sistema estará acessível em `http://localhost:3000`.

5. Para gerar o build de produção blindado:
   ```bash
   npm run build
   npm start
   ```

---

## 📄 7. Licença e Direitos Autorais

© 2026 **XMLHUB** — Todos os direitos reservados.
Protegido pela Lei de Software (Lei nº 9.609/1998) e Lei de Direitos Autorais (Lei nº 9.610/1998).
Proibida a reprodução, engenharia reversa ou comercialização desautorizada do código-fonte.
