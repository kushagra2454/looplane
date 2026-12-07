export function buildClientFaqFallback(question: string): string {
  const q = (question || '').toLowerCase();

  if (q.includes('verif') || q.includes('id card') || q.includes('badge')) {
    return (
      'To get campus verified on LoopLane:\n' +
      '1. Sign in and open the **Verify** page.\n' +
      '2. Verify your college email address.\n' +
      '3. Submit one proof option: a Student ID card image (with name and institution visible), an approved college-issued email, or enrolment proof for moderator review.\n' +
      '4. Track your status: Not submitted → Under review → Verified (or Needs resubmission).\n\n' +
      'Note: In Demo Mode, you can test a simulated demo verification. Real verification requires an authorised campus moderator.'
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
    'Hi! I am **LoopLane Helper** (FAQ fallback mode).\n\n' +
    'I can help with:\n' +
    '• **Verification**: How to submit campus proof and track your status\n' +
    '• **Selling**: How to list books, electronics, or hostel items and use the Product Value Predictor\n' +
    '• **Conditions**: What Like New, Very Good, Good, and Fair mean\n' +
    '• **Safety & Reporting**: Safe public meetup tips and reporting suspicious listings'
  );
}

export function buildClientDescriptionFallback(input: {
  title: string;
  category: string;
  condition: string;
  notes?: string;
  meetupPoint?: string;
}): string {
  const cleanTitle = input.title.trim() || 'Campus item';
  const cleanNotes = input.notes?.trim() || '';
  const cleanMeetup = input.meetupPoint?.trim() || 'Central Library Steps';
  const conditionPhrase =
    input.condition === 'Like New'
      ? 'barely used and in Like New condition'
      : input.condition === 'Very Good'
        ? 'well cared for and in Very Good condition'
        : input.condition === 'Fair'
          ? 'in Fair, usable condition with honest wear reflected in the price'
          : 'in Good working condition with normal student use';

  return [
    `${cleanTitle} (${input.category}) — ${conditionPhrase}.`,
    cleanNotes
      ? `Details: ${cleanNotes}`
      : 'Ready for immediate campus pickup and inspection before payment.',
    `Preferred meetup: ${cleanMeetup}. Message in LoopLane chat if you would like to check it in person.`,
  ].join('\n\n');
}
