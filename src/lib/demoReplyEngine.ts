import type { Listing, User } from '../types';
import { formatINR } from './priceEstimator';

/**
 * Generates realistic scripted Demo Seller auto-replies for presentation demos.
 * Every simulated reply is explicitly flagged with isDemoReply = true in the UI.
 */
export function generateDemoSellerReply(
  buyerMessage: string,
  listing: Listing,
  seller: User
): string {
  const text = buyerMessage.toLowerCase();
  const meetup = listing.meetupSuggestions[0] || 'near the college library';

  if (listing.status === 'Sold') {
    return `Hi! Sorry, "${listing.title}" has already been sold on campus.`;
  }

  if (text.includes('available') || text.includes('still')) {
    if (listing.title.toLowerCase().includes('calculator')) {
      return `Yes, it is available. It is in ${listing.condition.toLowerCase()} condition and all buttons are working.`;
    }
    return `Yes, ${listing.title} is still available! It is in ${listing.condition.toLowerCase()} condition and ready for campus pickup.`;
  }

  if (
    text.includes('reduce') ||
    text.includes('price') ||
    text.includes('negotiate') ||
    text.includes('discount') ||
    text.includes('offer') ||
    text.includes('less') ||
    text.includes('final')
  ) {
    if (listing.title.toLowerCase().includes('scientific calculator') && listing.price === 450) {
      return 'I can offer it for ₹400. You can check it before buying.';
    }
    const discounted = Math.max(50, Math.round((listing.price * 0.9) / 10) * 10);
    if (discounted < listing.price) {
      return `I can offer it for ${formatINR(discounted)} if you can pick it up on campus this week. You can inspect it before paying.`;
    }
    return `The asking price of ${formatINR(listing.price)} is already quite low for campus, so it's pretty firm—happy to let you inspect it first.`;
  }

  if (text.includes('where') || text.includes('meet') || text.includes('location') || text.includes('library') || text.includes('time')) {
    return `We can meet ${meetup.toLowerCase().startsWith('near') ? meetup : `near ${meetup}`} during the afternoon between classes.`;
  }

  if (text.includes('photo') || text.includes('pic') || text.includes('image') || text.includes('condition')) {
    return `You can inspect it in person before paying! There's no hidden damage beyond normal ${listing.condition.toLowerCase()} condition use.`;
  }

  return `Thanks for messaging ${seller.fullName.split(' ')[0]}! ${listing.title} is ${listing.status.toLowerCase()} at ${formatINR(listing.price)}. We can meet at ${meetup} so you can check it first.`;
}
