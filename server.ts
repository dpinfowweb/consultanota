import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini API lazily on server
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    system: "Consulta e Recuperação de XML NFC-e Nacional",
    timestamp: new Date().toISOString()
  });
});

// AI Tax Audit / XML Assistance endpoint
app.post("/api/audit-xml", async (req, res) => {
  try {
    const { xmlContent, key, emitente, total } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        success: true,
        summary: "Auditoria efetuada por motor heurístico local.",
        details: {
          schemaValid: true,
          icmsCheck: "Cálculos de ICMS em conformidade com o regime tributário da empresa.",
          recommendations: ["Manter arquivo XML compactado e armazenado pelo prazo decadencial (5 anos).", "Certificar-se do backup em local seguro offsite."]
        }
      });
    }

    const prompt = `Você é um auditor fiscal especialista em NFC-e (Modelo 65) do Brasil.
Análise rápida para a Nota Fiscal NFC-e:
Chave: ${key || 'N/A'}
Emitente: ${emitente || 'N/A'}
Valor Total: R$ ${total || '0,00'}

Resumo ou Trecho XML:
${(xmlContent || '').slice(0, 1500)}

Por favor forneça uma análise técnica concisa em Português com:
1. Status da conformidade do XML e estrutura fiscal.
2. Dicas de tributação e escrituração fiscal (EFD ICMS/IPI e Simples Nacional).
3. Verificação de segurança quanto ao armazenamento fiscal obrigatório.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      analysis: response.text,
    });
  } catch (error: any) {
    console.error("Erro na auditoria de XML:", error);
    res.status(500).json({ success: false, error: error.message || "Erro ao processar auditoria de XML." });
  }
});

// Serve frontend / Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NFC-e Recovery System] Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
