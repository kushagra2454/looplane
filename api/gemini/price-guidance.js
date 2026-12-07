import { handlePriceGuidance } from '../../server/geminiService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const result = await handlePriceGuidance(req.body);
  return res.status(result.status).json(result.payload);
}
