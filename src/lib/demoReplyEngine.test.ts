import { describe, expect, it } from 'vitest';
import { SEED_LISTINGS, SEED_USERS } from '../data/seedData';
import { generateDemoSellerReply } from './demoReplyEngine';

describe('demoReplyEngine', () => {
  const calcListing = SEED_LISTINGS.find((l) => l.listingId === 'listing-4')!;
  const nehaSeller = SEED_USERS.find((u) => u.uid === 'demo-seller-neha')!;

  it('replies to availability questions for the calculator listing', () => {
    const reply = generateDemoSellerReply(
      'Hi, is the calculator still available?',
      calcListing,
      nehaSeller
    );
    expect(reply.toLowerCase()).toContain('available');
    expect(reply.toLowerCase()).toContain('buttons are working');
  });

  it('replies to price negotiation questions', () => {
    const reply = generateDemoSellerReply('Can you reduce the price?', calcListing, nehaSeller);
    expect(reply).toContain('₹400');
  });

  it('replies to meetup location questions', () => {
    const reply = generateDemoSellerReply('Where can we meet?', calcListing, nehaSeller);
    expect(reply.toLowerCase()).toContain('library');
  });
});
