import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  handleDescriptionSuggestion,
  handleHelperQuery,
  handlePriceGuidance,
  isGeminiConfigured,
} from './geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load .env manually if present (no extra dependency required)
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) {
  const rawEnv = fs.readFileSync(envPath, 'utf8');
  for (const line of rawEnv.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex > 0) {
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  const configured = isGeminiConfigured();
  res.json({
    ok: true,
    geminiConfigured: configured,
    mode: configured ? 'gemini-live' : 'faq-fallback',
  });
});

app.post('/api/gemini/helper', async (req, res) => {
  const result = await handleHelperQuery(req.body);
  res.status(result.status).json(result.payload);
});

app.post('/api/gemini/description', async (req, res) => {
  const result = await handleDescriptionSuggestion(req.body);
  res.status(result.status).json(result.payload);
});

app.post('/api/gemini/price-guidance', async (req, res) => {
  const result = await handlePriceGuidance(req.body);
  res.status(result.status).json(result.payload);
});

// Serve built frontend if dist/ exists
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(
    `LoopLane API server running on http://localhost:${PORT} (${isGeminiConfigured() ? 'Gemini connected' : 'FAQ fallback mode'})`
  );
});
