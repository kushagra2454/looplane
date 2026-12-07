import { GoogleGenAI } from '@google/genai';

const LOOPLANE_KNOWLEDGE_BASE = `
LoopLane is a campus-only second-hand marketplace for students ("Buy smart. Sell easily. Stay on campus.").
Rules & Help Guide:
1. Campus Verification:
   - Students create an account with name, college email, university, campus, and course/year, verify their email, and submit campus proof: (a) Student ID card image showing name & institution, (b) approved college-issued email domain, or (c) admin-reviewed enrolment proof.
   - Statuses: "Not submitted", "Under review", "Verified" (shows "Campus verified" badge), "Needs resubmission".
   - Email verification alone proves email access, not current enrolment. In Demo Mode, quick demo verification is simulated for presentation; AI never approves verification.
2. Selling an Item:
   - Go to "Sell an item", enter title, category, condition (Like New, Very Good, Good, Fair), price in INR (₹), description, photos, and preferred public campus meetup point.
   - Confirm ownership & legality checkbox before publishing.
   - You can use the Product Value Predictor (rule-based fair value estimator) and AI Description Helper, and edit any price or text before publishing.
3. Condition Meanings:
   - Like New: Barely used, no visible marks, works/functions completely.
   - Very Good: Lightly used, minimal cosmetic wear, full functionality.
   - Good: Normal campus use, minor wear/notes/scratches, fully usable.
   - Fair: Noticeable wear or minor flaws clearly disclosed in description, priced accordingly.
4. Safe Meetups & Payments:
   - Always meet in public, well-lit campus locations (Central Library steps, Student Union Cafe, Main Gate security plaza, Hostel common area).
   - Inspect the item before paying. LoopLane prototype does not process online payments or hold funds — students pay directly at meetup ("Pay the seller at meetup").
   - Never share personal phone numbers or student ID card photos publicly.
5. Reporting & Blocking:
   - Use "Report listing" on any listing page or "Report / Block" inside chat to flag scams, prohibited items, or suspicious behaviour for moderator review.
`.trim();

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
}

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function buildFaqFallback(question) {
  const q = (question || '').toLowerCase();

  if (q.includes('verif') || q.includes('id card') || q.includes('badge')) {
    return (
      'To get campus verified on LoopLane:\n' +
      '1. Sign in and open the **Verify** page.\n' +
      '2. Verify your college email address.\n' +
      '3. Submit one proof option: a Student ID card image (with name and institution visible), an approved college-issued email, or enrolment proof for moderator review.\n' +
      '4. Track your status: Not submitted → Under review → Verified (or Needs resubmission).\n\n' +
      '_Note: In Demo Mode, you can test a simulated demo verification. Real verification requires an authorised campus moderator._'
    );
  }

  if (q.includes('list') || q.includes('sell') || q.includes('book')) {
    return (
      'To list your old books or items:\n' +
      '1. Open **Sell an item** from the navigation bar.\n' +
      '2. Enter the item title, select a category (e.g., Books), and pick the condition.\n' +
      '3. Optionally use the **Product Value Predictor** to get a fair price estimate in ₹, then click **Use this price** or set your own price.\n' +
      '4. Add photos, a description, a public campus meetup point, confirm ownership, and preview before publishing.'
    );
  }

  if (q.includes('condition') || q.includes('good') || q.includes('fair') || q.includes('like new')) {
    return (
      'LoopLane condition guide:\n' +
      '• **Like New**: Barely used, looks almost brand new, all parts/accessories intact.\n' +
      '• **Very Good**: Lightly used with minimal wear and full functionality.\n' +
      '• **Good**: Normal student use (e.g., minor pencil notes or light scuffs), works properly.\n' +
      '• **Fair**: Visible wear or minor flaws that must be clearly described.'
    );
  }

  if (q.includes('safe') || q.includes('meet') || q.includes('pay') || q.includes('scam')) {
    return (
      'Stay safe on campus meetups:\n' +
      '• Meet in busy, well-lit public campus areas (Central Library, Cafeteria, Main Gate plaza).\n' +
      '• Inspect books, electronics, or cycles thoroughly before paying.\n' +
      '• Keep your phone number and private ID documents out of public listings.\n' +
      '• Pay the seller directly at meetup (LoopLane prototype does not hold payments).'
    );
  }

  if (q.includes('report') || q.includes('suspicious') || q.includes('block')) {
    return (
      'To report a suspicious listing or user:\n' +
      '1. Open the listing details page and click **Report listing**, or use the **Report / Block** menu inside Chat.\n' +
      '2. Choose the reason and add brief details.\n' +
      '3. Our moderator queue reviews reported listings and can remove misleading or prohibited items.'
    );
  }

  if (q.includes('price') || q.includes('predict') || q.includes('estimate') || q.includes('value')) {
    return (
      'LoopLane includes a **Product Value Predictor** in the Sell an Item form. Enter your original purchase price in ₹, item age, condition, and category details to get an estimated fair value, suggested range, and quick-sale price. These are demo estimates for guidance — not live market prices.'
    );
  }

  return (
    'Hi! I am **LoopLane Helper** (running in local FAQ fallback mode).\n\n' +
    'I can help with:\n' +
    '• **Verification**: How to submit campus proof and track your status\n' +
    '• **Selling**: How to list books, electronics, or hostel items and use the Product Value Predictor\n' +
    '• **Conditions**: What Like New, Very Good, Good, and Fair mean\n' +
    '• **Safety & Reporting**: Safe public meetup tips and reporting suspicious listings\n\n' +
    'Try asking: _"How do I get verified?"_ or _"How can I stay safe when meeting a buyer?"_'
  );
}

export function buildDescriptionFallback({ title, category, condition, notes, meetupPoint }) {
  const cleanTitle = (title || 'Campus item').trim();
  const cleanCat = (category || 'Student item').trim();
  const cleanCond = (condition || 'Good').trim();
  const cleanNotes = (notes || '').trim();
  const cleanMeetup = (meetupPoint || 'Central Library / Main Campus').trim();

  const conditionPhrase =
    cleanCond === 'Like New'
      ? 'barely used and in Like New condition'
      : cleanCond === 'Very Good'
        ? 'well cared for and in Very Good condition'
        : cleanCond === 'Fair'
          ? 'in Fair, usable condition with honest wear reflected in the price'
          : 'in Good working condition with normal student use';

  const lines = [
    `${cleanTitle} (${cleanCat}) — ${conditionPhrase}.`,
    cleanNotes ? `Details: ${cleanNotes}` : 'Ready for immediate campus pickup and inspection before payment.',
    `Preferred meetup: ${cleanMeetup}. Message in LoopLane chat if you would like to check it in person.`,
  ];
  return lines.join('\n\n');
}

export async function handleHelperQuery(body) {
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question) {
    return { status: 400, payload: { error: 'Please enter a question for LoopLane Helper.' } };
  }
  if (question.length > 600) {
    return { status: 400, payload: { error: 'Question is too long (max 600 characters).' } };
  }

  const aiClient = getAiClient();
  if (!aiClient) {
    return {
      status: 200,
      payload: {
        answer: buildFaqFallback(question),
        source: 'fallback',
        disclaimer: 'FAQ fallback response (GEMINI_API_KEY is not configured on the server).',
      },
    };
  }

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Student question: ${question}`,
      config: {
        systemInstruction:
          `${LOOPLANE_KNOWLEDGE_BASE}\n\n` +
          'Safety rules: Never approve student verification, never guarantee an item is genuine or a seller is trustworthy, never process payments or make binding deals, and keep answers concise, helpful, and student-friendly.',
      },
    });
    const text = response.text?.trim();
    if (!text) throw new Error('Empty Gemini response');
    return {
      status: 200,
      payload: {
        answer: text,
        source: 'gemini',
        disclaimer: 'AI assistant guidance — does not replace official verification or meetup inspection.',
      },
    };
  } catch (err) {
    console.error('Gemini helper error:', err instanceof Error ? err.message : err);
    return {
      status: 200,
      payload: {
        answer: buildFaqFallback(question),
        source: 'fallback',
        disclaimer: 'Returned FAQ fallback because Gemini API could not be reached.',
      },
    };
  }
}

export async function handleDescriptionSuggestion(body) {
  const { title, category, condition, notes, meetupPoint } = body || {};
  if (!title || typeof title !== 'string' || !title.trim()) {
    return { status: 400, payload: { error: 'Item title is required to suggest a description.' } };
  }

  const sanitized = {
    title: title.trim().slice(0, 120),
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'Books',
    condition: typeof condition === 'string' ? condition.trim().slice(0, 30) : 'Good',
    notes: typeof notes === 'string' ? notes.trim().slice(0, 400) : '',
    meetupPoint: typeof meetupPoint === 'string' ? meetupPoint.trim().slice(0, 80) : 'Campus Library',
  };

  const aiClient = getAiClient();
  if (!aiClient) {
    return {
      status: 200,
      payload: {
        description: buildDescriptionFallback(sanitized),
        source: 'fallback',
        disclaimer: 'Template suggestion (GEMINI_API_KEY not configured). Please review and edit before publishing.',
      },
    };
  }

  try {
    const prompt = [
      'Write a clear, honest, friendly 2-3 sentence campus marketplace listing description for a student seller.',
      `Item: ${sanitized.title}`,
      `Category: ${sanitized.category}`,
      `Condition: ${sanitized.condition}`,
      sanitized.notes ? `Seller notes: ${sanitized.notes}` : '',
      `Meetup location: ${sanitized.meetupPoint}`,
      'Do not invent defects or accessories not mentioned, and do not include phone numbers or external links.',
    ]
      .filter(Boolean)
      .join('\n');

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const text = response.text?.trim();
    if (!text) throw new Error('Empty Gemini response');
    return {
      status: 200,
      payload: {
        description: text,
        source: 'gemini',
        disclaimer: 'AI-drafted description — please review and approve before publishing.',
      },
    };
  } catch (err) {
    console.error('Gemini description error:', err instanceof Error ? err.message : err);
    return {
      status: 200,
      payload: {
        description: buildDescriptionFallback(sanitized),
        source: 'fallback',
        disclaimer: 'Returned template draft because Gemini API was unavailable. Review before publishing.',
      },
    };
  }
}

export async function handlePriceGuidance(body) {
  const {
    productName,
    category,
    originalPrice,
    age,
    condition,
    estimatedFairPrice,
    suggestedPriceMin,
    suggestedPriceMax,
  } = body || {};

  if (!productName || !estimatedFairPrice) {
    return {
      status: 400,
      payload: { error: 'Product name and deterministic estimate are required.' },
    };
  }

  const fallbackText =
    `AI estimate — not a verified market price. For a ${condition || 'used'} ${productName} (${age || 'campus use'}) originally priced around ₹${originalPrice || '—'}, the deterministic calculator places fair campus value around ₹${suggestedPriceMin}–₹${suggestedPriceMax}. Pricing near the lower end helps if exams are over or you want a faster pickup.`;

  const aiClient = getAiClient();
  if (!aiClient) {
    return {
      status: 200,
      payload: {
        guidance: fallbackText,
        source: 'fallback',
        disclaimer: 'AI estimate — not a verified market price. Deterministic rules calculated the numbers.',
      },
    };
  }

  try {
    const prompt = [
      'Explain this second-hand campus price estimate in 2 concise sentences for an Indian college student.',
      `Item: ${String(productName).slice(0, 100)} (${String(category || '').slice(0, 40)})`,
      `Original price: ₹${Number(originalPrice) || 0}`,
      `Age: ${String(age || '').slice(0, 40)}, Condition: ${String(condition || '').slice(0, 30)}`,
      `Deterministic estimate: ₹${Number(estimatedFairPrice)} (range ₹${Number(suggestedPriceMin)}–₹${Number(suggestedPriceMax)})`,
      'Do not recalculate or change the numbers, and do not claim you checked live market listings.',
    ].join('\n');

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const text = response.text?.trim();
    if (!text) throw new Error('Empty response');
    return {
      status: 200,
      payload: {
        guidance: text,
        source: 'gemini',
        disclaimer: 'AI estimate — not a verified market price.',
      },
    };
  } catch (err) {
    console.error('Gemini price guidance error:', err instanceof Error ? err.message : err);
    return {
      status: 200,
      payload: {
        guidance: fallbackText,
        source: 'fallback',
        disclaimer: 'AI estimate — not a verified market price.',
      },
    };
  }
}
