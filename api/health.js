import { isGeminiConfigured } from '../server/geminiService.js';

export default function handler(_req, res) {
  const configured = isGeminiConfigured();
  res.status(200).json({
    ok: true,
    geminiConfigured: configured,
    mode: configured ? 'gemini-live' : 'faq-fallback',
  });
}
