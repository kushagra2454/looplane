import { describe, expect, it } from 'vitest';
import {
  handleDescriptionSuggestion,
  handleHelperQuery,
  handlePriceGuidance,
} from '../../server/geminiService.js';

describe('geminiService fallbacks and validation', () => {
  it('returns 400 on empty helper question and FAQ fallback when key is unset', async () => {
    const bad = await handleHelperQuery({ question: '   ' });
    expect(bad.status).toBe(400);

    const ok = await handleHelperQuery({ question: 'How do I get verified?' });
    expect(ok.status).toBe(200);
    expect(ok.payload.source).toBe('fallback');
    expect(ok.payload.answer).toContain('Verify');
  });

  it('validates title and builds template fallback for listing description', async () => {
    const missing = await handleDescriptionSuggestion({ title: '' });
    expect(missing.status).toBe(400);

    const ok = await handleDescriptionSuggestion({
      title: 'Engineering Mathematics textbook',
      category: 'Books',
      condition: 'Good',
      notes: 'A few highlighted pages',
    });
    expect(ok.status).toBe(200);
    expect(ok.payload.source).toBe('fallback');
    expect(ok.payload.description).toContain('Engineering Mathematics textbook');
  });

  it('returns fallback price guidance with disclaimer', async () => {
    const res = await handlePriceGuidance({
      productName: 'Scientific calculator',
      category: 'Study tools',
      originalPrice: 950,
      age: '1–2 years',
      condition: 'Very Good',
      estimatedFairPrice: 490,
      suggestedPriceMin: 430,
      suggestedPriceMax: 550,
    });
    expect(res.status).toBe(200);
    expect(res.payload.guidance).toContain('AI estimate — not a verified market price');
  });
});
