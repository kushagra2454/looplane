export type UserRole = 'buyer' | 'seller' | 'admin';

export type VerificationStatus =
  | 'Not submitted'
  | 'Under review'
  | 'Verified'
  | 'Needs resubmission';

export type ListingCondition = 'Like New' | 'Very Good' | 'Good' | 'Fair';

export type ListingStatus = 'Available' | 'Reserved' | 'Sold' | 'Removed';

export type ItemAgeBand =
  | 'Under 6 months'
  | '6–12 months'
  | '1–2 years'
  | '2–3 years'
  | 'More than 3 years';

export type ListingCategory =
  | 'Books'
  | 'Notes'
  | 'Study tools'
  | 'Electronics'
  | 'Furniture'
  | 'Hostel essentials'
  | 'Transport'
  | 'Sports';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  university: string;
  campus: string;
  course: string;
  year: string;
  role: UserRole;
  bio?: string;
  verificationStatus: VerificationStatus;
  isDemoAccount: boolean;
  isSuspended?: boolean;
  emailVerified: boolean;
  demoRating?: number;
  demoRatingCount?: number;
  savedListingIds: string[];
  blockedUserIds: string[];
  createdAt: string;
}

export interface BookEstimateDetails {
  bookTitle?: string;
  editionOrYear?: string;
  editionStatus?: 'current' | 'older' | 'outdated';
  courseDemand?: 'high' | 'normal' | 'low';
  missingOrTornPages?: boolean;
  highlightedOrAnnotated?: boolean;
}

export interface ElectronicsEstimateDetails {
  workingStatus?: 'fully_working' | 'minor_issue' | 'not_working';
  batteryHealth?: 'good' | 'average' | 'weak' | 'na';
  accessoriesIncluded?: 'all' | 'partial' | 'none';
  visibleDamage?: 'none' | 'minor_scratches' | 'dents_or_cracks';
}

export interface FurnitureEstimateDetails {
  stability?: 'solid' | 'minor_wobble' | 'needs_repair';
  completeness?: 'complete' | 'missing_parts';
  visibleWear?: 'minimal' | 'moderate' | 'heavy';
}

export interface PriceEstimateInputs {
  category: ListingCategory | string;
  productName: string;
  originalPrice: number;
  age: ItemAgeBand;
  condition: ListingCondition;
  bookDetails?: BookEstimateDetails;
  electronicsDetails?: ElectronicsEstimateDetails;
  furnitureDetails?: FurnitureEstimateDetails;
}

export interface Listing {
  listingId: string;
  sellerId: string;
  title: string;
  category: ListingCategory;
  description: string;
  /** Seller's actual asking price in INR (always kept separate from estimates) */
  price: number;
  /** Optional seller-entered original purchase price */
  originalPrice?: number;
  /** Optional calculated fair value estimate */
  estimatedFairPrice?: number;
  suggestedPriceMin?: number;
  suggestedPriceMax?: number;
  quickSalePrice?: number;
  priceEstimateInputs?: PriceEstimateInputs;
  priceEstimateMethod?: string;
  condition: ListingCondition;
  /** Optional display label (e.g. "Used, good" or "Used, clean") */
  conditionLabel?: string;
  imageUrls: string[];
  status: ListingStatus;
  meetupSuggestions: string[];
  ownershipConfirmed: boolean;
  isDemoListing: boolean;
  createdAt: string;
}

export interface Conversation {
  conversationId: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  lastMessage: string;
  updatedAt: string;
  buyerConfirmedHandover?: boolean;
  sellerConfirmedHandover?: boolean;
}

export interface Message {
  messageId: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  isDemoReply: boolean;
}

export interface VerificationRequest {
  requestId: string;
  userId: string;
  userName: string;
  university: string;
  campus: string;
  proofType: 'Student ID Card' | 'College Email' | 'Enrolment Proof';
  proofFileName?: string;
  proofStoragePath: string;
  status: VerificationStatus;
  reviewNote?: string;
  reviewedBy?: string;
  isDemoRequest: boolean;
  createdAt: string;
}

export interface Review {
  reviewId: string;
  listingId: string;
  reviewerId: string;
  reviewerName: string;
  reviewedUserId: string;
  rating: number;
  comment: string;
  isDemoReview: boolean;
  createdAt: string;
}

export interface Report {
  reportId: string;
  targetType: 'listing' | 'user';
  targetId: string;
  targetLabel: string;
  reporterId: string;
  reason: string;
  details: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  resolutionNote?: string;
  createdAt: string;
}
