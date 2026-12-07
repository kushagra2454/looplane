import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_MEETUP_POINTS,
  SEED_CONVERSATIONS,
  SEED_LISTINGS,
  SEED_MESSAGES,
  SEED_REPORTS,
  SEED_REVIEWS,
  SEED_USERS,
  SEED_VERIFICATION_REQUESTS,
} from '../data/seedData';
import { generateDemoSellerReply } from '../lib/demoReplyEngine';
import type {
  Conversation,
  Listing,
  ListingCategory,
  ListingStatus,
  Message,
  Report,
  Review,
  User,
  VerificationRequest,
  VerificationStatus,
} from '../types';

const STORAGE_KEY = 'looplane_demo_state_v1';

interface PersistedState {
  currentUserId: string | null;
  users: User[];
  listings: Listing[];
  conversations: Conversation[];
  messages: Message[];
  verificationRequests: VerificationRequest[];
  reviews: Review[];
  reports: Report[];
  categories: ListingCategory[];
  meetupPoints: string[];
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

export interface SignUpInput {
  fullName: string;
  email: string;
  university: string;
  campus: string;
  course: string;
  year: string;
}

export interface CreateListingInput {
  title: string;
  category: ListingCategory;
  price: number;
  condition: Listing['condition'];
  description: string;
  imageUrls: string[];
  meetupSuggestions: string[];
  ownershipConfirmed: boolean;
  originalPrice?: number;
  estimatedFairPrice?: number;
  suggestedPriceMin?: number;
  suggestedPriceMax?: number;
  quickSalePrice?: number;
  priceEstimateInputs?: Listing['priceEstimateInputs'];
  priceEstimateMethod?: string;
}

interface LoopLaneContextValue {
  currentUser: User | null;
  users: User[];
  listings: Listing[];
  conversations: Conversation[];
  messages: Message[];
  verificationRequests: VerificationRequest[];
  reviews: Review[];
  reports: Report[];
  categories: ListingCategory[];
  meetupPoints: string[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;

  // Auth & demo entry
  signInAsDemoRole: (role: 'buyer' | 'seller' | 'admin', specificUserId?: string) => void;
  signInWithEmail: (email: string) => { ok: boolean; error?: string };
  registerStudent: (input: SignUpInput) => { ok: boolean; error?: string };
  verifyCurrentEmailDemo: () => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<User, 'fullName' | 'campus' | 'course' | 'year' | 'bio'>>) => void;

  // Listings
  getUserById: (uid: string) => User | undefined;
  createListing: (input: CreateListingInput) => { ok: boolean; listing?: Listing; error?: string };
  updateListingStatus: (listingId: string, status: ListingStatus) => void;
  updateListingPrice: (listingId: string, price: number) => void;
  editListing: (
    listingId: string,
    patch: Partial<
      Pick<Listing, 'title' | 'price' | 'condition' | 'description' | 'meetupSuggestions'>
    >
  ) => { ok: boolean; error?: string };
  toggleSaveListing: (listingId: string) => void;

  // Chat & handover
  startConversation: (listingId: string, initialText?: string) => string | null;
  sendMessage: (conversationId: string, text: string) => { ok: boolean; error?: string };
  confirmHandover: (conversationId: string) => void;
  submitReview: (listingId: string, reviewedUserId: string, rating: number, comment: string) => void;

  // Verification
  submitVerificationProof: (
    proofType: VerificationRequest['proofType'],
    proofFileName: string
  ) => void;
  triggerDemoQuickVerify: () => void;
  reviewVerificationRequest: (
    requestId: string,
    decision: Extract<VerificationStatus, 'Verified' | 'Needs resubmission'>,
    reviewNote: string
  ) => void;

  // Moderation & safety
  submitReport: (
    targetType: Report['targetType'],
    targetId: string,
    targetLabel: string,
    reason: string,
    details: string
  ) => void;
  resolveReport: (
    reportId: string,
    action: 'dismiss' | 'remove_listing' | 'suspend_user',
    note: string
  ) => void;
  toggleBlockUser: (targetUserId: string) => void;
  addCategory: (cat: string) => void;
  addMeetupPoint: (point: string) => void;
  resetDemoData: () => void;
}

const LoopLaneContext = createContext<LoopLaneContextValue | null>(null);

function buildDefaultState(): PersistedState {
  return {
    currentUserId: null,
    users: SEED_USERS,
    listings: SEED_LISTINGS,
    conversations: SEED_CONVERSATIONS,
    messages: SEED_MESSAGES,
    verificationRequests: SEED_VERIFICATION_REQUESTS,
    reviews: SEED_REVIEWS,
    reports: SEED_REPORTS,
    categories: INITIAL_CATEGORIES,
    meetupPoints: INITIAL_MEETUP_POINTS,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || !Array.isArray(parsed.listings) || !Array.isArray(parsed.users)) {
      return buildDefaultState();
    }
    return {
      currentUserId: parsed.currentUserId ?? null,
      users: parsed.users,
      listings: parsed.listings,
      conversations: parsed.conversations ?? SEED_CONVERSATIONS,
      messages: parsed.messages ?? SEED_MESSAGES,
      verificationRequests: parsed.verificationRequests ?? SEED_VERIFICATION_REQUESTS,
      reviews: parsed.reviews ?? SEED_REVIEWS,
      reports: parsed.reports ?? SEED_REPORTS,
      categories: parsed.categories ?? INITIAL_CATEGORIES,
      meetupPoints: parsed.meetupPoints ?? INITIAL_MEETUP_POINTS,
    };
  } catch {
    return buildDefaultState();
  }
}

export const LoopLaneProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const notify = (text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = useMemo(
    () => state.users.find((u) => u.uid === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const getUserById = (uid: string) => state.users.find((u) => u.uid === uid);

  const signInAsDemoRole = (role: 'buyer' | 'seller' | 'admin', specificUserId?: string) => {
    let targetUid = specificUserId;
    if (!targetUid) {
      targetUid =
        role === 'buyer'
          ? 'demo-buyer'
          : role === 'admin'
            ? 'demo-admin'
            : 'demo-seller-neha';
    }
    const found = state.users.find((u) => u.uid === targetUid);
    if (!found) return;
    setState((prev) => ({ ...prev, currentUserId: found.uid }));
    notify(`Signed in as ${found.fullName} (Demo mode)`, 'success');
  };

  const signInWithEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      return { ok: false, error: 'Please enter a valid student email address.' };
    }
    const found = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      return {
        ok: false,
        error: 'No demo account matched that email. Try Create account or use Demo Sign-in.',
      };
    }
    if (found.isSuspended) {
      return { ok: false, error: 'This demo account has been suspended by a moderator.' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.uid }));
    notify(`Welcome back, ${found.fullName}!`, 'success');
    return { ok: true };
  };

  const registerStudent = (input: SignUpInput) => {
    const email = input.email.trim().toLowerCase();
    if (!input.fullName.trim() || !email.includes('@') || !input.university.trim()) {
      return { ok: false, error: 'Please complete your name, student email, and university.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists in Demo Mode.' };
    }
    const newUser: User = {
      uid: `student-${Date.now()}`,
      fullName: input.fullName.trim(),
      email,
      university: input.university.trim(),
      campus: input.campus.trim() || 'Main Campus',
      course: input.course.trim() || 'Undergraduate',
      year: input.year.trim() || '1st Year',
      role: 'buyer',
      bio: 'Student member on LoopLane (Demo account).',
      verificationStatus: 'Not submitted',
      isDemoAccount: true,
      emailVerified: false,
      savedListingIds: [],
      blockedUserIds: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.uid,
    }));
    notify('Demo account created! Next, verify your email and submit campus proof.', 'success');
    return { ok: true };
  };

  const verifyCurrentEmailDemo = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, emailVerified: true } : u
      ),
    }));
    notify('Email marked verified (Demo simulation).', 'success');
  };

  const signOut = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out of LoopLane.', 'info');
  };

  const updateProfile = (
    patch: Partial<Pick<User, 'fullName' | 'campus' | 'course' | 'year' | 'bio'>>
  ) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.uid === currentUser.uid ? { ...u, ...patch } : u)),
    }));
    notify('Profile updated.', 'success');
  };

  const createListing = (input: CreateListingInput) => {
    if (!currentUser) {
      return { ok: false, error: 'Please sign in first to publish a listing.' };
    }
    if (currentUser.isSuspended) {
      return { ok: false, error: 'Suspended accounts cannot create listings.' };
    }
    if (!input.title.trim() || input.title.trim().length < 3) {
      return { ok: false, error: 'Item title must be at least 3 characters.' };
    }
    if (!Number.isFinite(input.price) || input.price <= 0 || input.price > 500000) {
      return { ok: false, error: 'Asking price must be between ₹1 and ₹5,00,000.' };
    }
    if (!input.description.trim() || input.description.trim().length < 10) {
      return { ok: false, error: 'Please add a short description (at least 10 characters).' };
    }
    if (!input.ownershipConfirmed) {
      return { ok: false, error: 'Please confirm that the item is legal, yours, and accurately described.' };
    }

    const newListing: Listing = {
      listingId: `listing-${Date.now()}`,
      sellerId: currentUser.uid,
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      price: Math.round(input.price),
      originalPrice: input.originalPrice,
      estimatedFairPrice: input.estimatedFairPrice,
      suggestedPriceMin: input.suggestedPriceMin,
      suggestedPriceMax: input.suggestedPriceMax,
      quickSalePrice: input.quickSalePrice,
      priceEstimateInputs: input.priceEstimateInputs,
      priceEstimateMethod: input.priceEstimateMethod,
      condition: input.condition,
      imageUrls: input.imageUrls,
      status: 'Available',
      meetupSuggestions:
        input.meetupSuggestions.length > 0 ? input.meetupSuggestions : ['Central Library Steps'],
      ownershipConfirmed: true,
      isDemoListing: true,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
    }));
    notify('Listing published to Demo Marketplace!', 'success');
    return { ok: true, listing: newListing };
  };

  const updateListingStatus = (listingId: string, status: ListingStatus) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => {
        if (l.listingId !== listingId) return l;
        if (l.sellerId !== currentUser.uid && currentUser.role !== 'admin') return l;
        return { ...l, status };
      }),
    }));
    notify(`Listing marked as ${status}.`, 'info');
  };

  const updateListingPrice = (listingId: string, price: number) => {
    if (!currentUser || !Number.isFinite(price) || price <= 0) return;
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => {
        if (l.listingId !== listingId || l.sellerId !== currentUser.uid) return l;
        return { ...l, price: Math.round(price) };
      }),
    }));
    notify('Listing price updated.', 'success');
  };

  const editListing = (
    listingId: string,
    patch: Partial<
      Pick<Listing, 'title' | 'price' | 'condition' | 'description' | 'meetupSuggestions'>
    >
  ) => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    if (patch.title !== undefined && patch.title.trim().length < 3) {
      return { ok: false, error: 'Title must be at least 3 characters.' };
    }
    if (patch.price !== undefined && (!Number.isFinite(patch.price) || patch.price <= 0)) {
      return { ok: false, error: 'Price must be greater than ₹0.' };
    }
    if (patch.description !== undefined && patch.description.trim().length < 10) {
      return { ok: false, error: 'Description must be at least 10 characters.' };
    }

    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => {
        if (l.listingId !== listingId) return l;
        if (l.sellerId !== currentUser.uid && currentUser.role !== 'admin') return l;
        return {
          ...l,
          title: patch.title !== undefined ? patch.title.trim() : l.title,
          price: patch.price !== undefined ? Math.round(patch.price) : l.price,
          condition: patch.condition ?? l.condition,
          conditionLabel: undefined,
          description:
            patch.description !== undefined ? patch.description.trim() : l.description,
          meetupSuggestions: patch.meetupSuggestions ?? l.meetupSuggestions,
        };
      }),
    }));
    notify('Listing details updated.', 'success');
    return { ok: true };
  };

  const toggleSaveListing = (listingId: string) => {
    if (!currentUser) {
      notify('Sign in with a demo account to save listings.', 'info');
      return;
    }
    const alreadySaved = currentUser.savedListingIds.includes(listingId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.uid !== currentUser.uid) return u;
        return {
          ...u,
          savedListingIds: alreadySaved
            ? u.savedListingIds.filter((id) => id !== listingId)
            : [...u.savedListingIds, listingId],
        };
      }),
    }));
    notify(alreadySaved ? 'Removed from saved items.' : 'Saved to your profile.', 'success');
  };

  const startConversation = (listingId: string, initialText?: string): string | null => {
    if (!currentUser) {
      notify('Please sign in first to chat with the seller.', 'info');
      return null;
    }
    const listing = state.listings.find((l) => l.listingId === listingId);
    if (!listing) return null;
    if (listing.sellerId === currentUser.uid) {
      notify('This is your own listing. Check your Inbox to reply to buyers.', 'info');
      return null;
    }

    const existing = state.conversations.find(
      (c) => c.listingId === listingId && c.buyerId === currentUser.uid
    );
    if (existing) {
      if (initialText?.trim()) {
        sendMessage(existing.conversationId, initialText.trim());
      }
      return existing.conversationId;
    }

    const convId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      conversationId: convId,
      listingId,
      buyerId: currentUser.uid,
      sellerId: listing.sellerId,
      lastMessage: initialText?.trim() || 'Started a conversation',
      updatedAt: new Date().toISOString(),
      buyerConfirmedHandover: false,
      sellerConfirmedHandover: false,
    };

    setState((prev) => ({
      ...prev,
      conversations: [newConv, ...prev.conversations],
    }));

    if (initialText?.trim()) {
      const seller = state.users.find((u) => u.uid === listing.sellerId);
      const now = new Date();
      const buyerMsg: Message = {
        messageId: `msg-${Date.now()}`,
        conversationId: convId,
        senderId: currentUser.uid,
        text: initialText.trim(),
        createdAt: now.toISOString(),
        isDemoReply: false,
      };
      const extraMessages: Message[] = [buyerMsg];
      if (seller && seller.uid.startsWith('demo-seller-')) {
        const replyText = generateDemoSellerReply(initialText.trim(), listing, seller);
        extraMessages.push({
          messageId: `msg-${Date.now() + 1}`,
          conversationId: convId,
          senderId: seller.uid,
          text: replyText,
          createdAt: new Date(now.getTime() + 1500).toISOString(),
          isDemoReply: true,
        });
      }
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, ...extraMessages],
        conversations: prev.conversations.map((c) =>
          c.conversationId === convId
            ? {
                ...c,
                lastMessage: extraMessages[extraMessages.length - 1].text,
                updatedAt: extraMessages[extraMessages.length - 1].createdAt,
              }
            : c
        ),
      }));
    }

    return convId;
  };

  const sendMessage = (conversationId: string, text: string) => {
    if (!currentUser) {
      return { ok: false, error: 'Sign in required to send messages.' };
    }
    const clean = text.trim();
    if (!clean) {
      return { ok: false, error: 'Message cannot be empty.' };
    }
    const conv = state.conversations.find((c) => c.conversationId === conversationId);
    if (!conv) {
      return { ok: false, error: 'Conversation not found.' };
    }
    // Enforce participant-only messaging
    if (conv.buyerId !== currentUser.uid && conv.sellerId !== currentUser.uid) {
      return { ok: false, error: 'Only conversation participants can send messages.' };
    }
    const otherUserId = conv.buyerId === currentUser.uid ? conv.sellerId : conv.buyerId;
    if (currentUser.blockedUserIds.includes(otherUserId)) {
      return { ok: false, error: 'You have blocked this user. Unblock them to continue chatting.' };
    }

    const now = new Date();
    const userMsg: Message = {
      messageId: `msg-${Date.now()}`,
      conversationId,
      senderId: currentUser.uid,
      text: clean,
      createdAt: now.toISOString(),
      isDemoReply: false,
    };

    const listing = state.listings.find((l) => l.listingId === conv.listingId);
    const seller = state.users.find((u) => u.uid === conv.sellerId);

    const added: Message[] = [userMsg];
    // Auto-reply only when the buyer sends a message to a seeded demo seller account
    if (
      currentUser.uid === conv.buyerId &&
      seller &&
      seller.uid.startsWith('demo-seller-') &&
      listing
    ) {
      const replyText = generateDemoSellerReply(clean, listing, seller);
      added.push({
        messageId: `msg-${Date.now() + 1}`,
        conversationId,
        senderId: seller.uid,
        text: replyText,
        createdAt: new Date(now.getTime() + 1200).toISOString(),
        isDemoReply: true,
      });
    }

    const latest = added[added.length - 1];
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, ...added],
      conversations: prev.conversations.map((c) =>
        c.conversationId === conversationId
          ? { ...c, lastMessage: latest.text, updatedAt: latest.createdAt }
          : c
      ),
    }));

    return { ok: true };
  };

  const confirmHandover = (conversationId: string) => {
    if (!currentUser) return;
    setState((prev) => {
      const target = prev.conversations.find((c) => c.conversationId === conversationId);
      if (!target) return prev;
      const isBuyer = target.buyerId === currentUser.uid;
      const isSeller = target.sellerId === currentUser.uid;
      if (!isBuyer && !isSeller) return prev;

      const updatedConv: Conversation = {
        ...target,
        buyerConfirmedHandover: isBuyer ? true : target.buyerConfirmedHandover,
        sellerConfirmedHandover: isSeller ? true : target.sellerConfirmedHandover,
      };
      const bothConfirmed =
        updatedConv.buyerConfirmedHandover &&
        (updatedConv.sellerConfirmedHandover || target.sellerId.startsWith('demo-seller-'));

      return {
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.conversationId === conversationId ? updatedConv : c
        ),
        listings: bothConfirmed
          ? prev.listings.map((l) =>
              l.listingId === target.listingId ? { ...l, status: 'Sold' } : l
            )
          : prev.listings,
      };
    });
    notify('Handover confirmed in demo mode! You can now leave feedback.', 'success');
  };

  const submitReview = (
    listingId: string,
    reviewedUserId: string,
    rating: number,
    comment: string
  ) => {
    if (!currentUser) return;
    const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
    const newReview: Review = {
      reviewId: `rev-${Date.now()}`,
      listingId,
      reviewerId: currentUser.uid,
      reviewerName: currentUser.fullName,
      reviewedUserId,
      rating: clampedRating,
      comment: comment.trim() || 'Smooth campus handover.',
      isDemoReview: true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reviews: [newReview, ...prev.reviews],
    }));
    notify('Demo rating submitted. Thank you!', 'success');
  };

  const submitVerificationProof = (
    proofType: VerificationRequest['proofType'],
    proofFileName: string
  ) => {
    if (!currentUser) return;
    const newReq: VerificationRequest = {
      requestId: `ver-${Date.now()}`,
      userId: currentUser.uid,
      userName: currentUser.fullName,
      university: currentUser.university,
      campus: currentUser.campus,
      proofType,
      proofFileName,
      proofStoragePath: `demo://restricted/verification/${currentUser.uid}`,
      status: 'Under review',
      isDemoRequest: true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      verificationRequests: [
        newReq,
        ...prev.verificationRequests.filter((r) => r.userId !== currentUser.uid),
      ],
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, verificationStatus: 'Under review' } : u
      ),
    }));
    notify('Verification request submitted for moderator review.', 'success');
  };

  const triggerDemoQuickVerify = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, verificationStatus: 'Verified' } : u
      ),
      verificationRequests: prev.verificationRequests.map((r) =>
        r.userId === currentUser.uid
          ? {
              ...r,
              status: 'Verified',
              reviewNote: 'Simulated demo verification for classroom presentation.',
              reviewedBy: 'Demo Quick Approval',
            }
          : r
      ),
    }));
    notify('Demo verification activated (simulated for presentation only).', 'success');
  };

  const reviewVerificationRequest = (
    requestId: string,
    decision: Extract<VerificationStatus, 'Verified' | 'Needs resubmission'>,
    reviewNote: string
  ) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setState((prev) => {
      const req = prev.verificationRequests.find((r) => r.requestId === requestId);
      if (!req) return prev;
      return {
        ...prev,
        verificationRequests: prev.verificationRequests.map((r) =>
          r.requestId === requestId
            ? {
                ...r,
                status: decision,
                reviewNote: reviewNote.trim() || undefined,
                reviewedBy: currentUser.fullName,
              }
            : r
        ),
        users: prev.users.map((u) =>
          u.uid === req.userId ? { ...u, verificationStatus: decision } : u
        ),
      };
    });
    notify(`Verification request marked "${decision}".`, 'success');
  };

  const submitReport = (
    targetType: Report['targetType'],
    targetId: string,
    targetLabel: string,
    reason: string,
    details: string
  ) => {
    if (!currentUser) {
      notify('Please sign in to submit a report.', 'info');
      return;
    }
    const rep: Report = {
      reportId: `rep-${Date.now()}`,
      targetType,
      targetId,
      targetLabel,
      reporterId: currentUser.uid,
      reason,
      details: details.trim() || 'Reported for moderator review.',
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reports: [rep, ...prev.reports],
    }));
    notify('Report submitted to LoopLane Demo Moderators.', 'success');
  };

  const resolveReport = (
    reportId: string,
    action: 'dismiss' | 'remove_listing' | 'suspend_user',
    note: string
  ) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setState((prev) => {
      const targetReport = prev.reports.find((r) => r.reportId === reportId);
      if (!targetReport) return prev;

      let nextListings = prev.listings;
      let nextUsers = prev.users;

      if (action === 'remove_listing' && targetReport.targetType === 'listing') {
        nextListings = prev.listings.map((l) =>
          l.listingId === targetReport.targetId ? { ...l, status: 'Removed' } : l
        );
      } else if (action === 'suspend_user') {
        const targetUid =
          targetReport.targetType === 'user'
            ? targetReport.targetId
            : prev.listings.find((l) => l.listingId === targetReport.targetId)?.sellerId;
        if (targetUid) {
          nextUsers = prev.users.map((u) =>
            u.uid === targetUid ? { ...u, isSuspended: true } : u
          );
        }
      }

      return {
        ...prev,
        listings: nextListings,
        users: nextUsers,
        reports: prev.reports.map((r) =>
          r.reportId === reportId
            ? {
                ...r,
                status: action === 'dismiss' ? 'Dismissed' : 'Resolved',
                resolutionNote: note.trim() || action,
              }
            : r
        ),
      };
    });
    notify('Moderation action saved.', 'success');
  };

  const toggleBlockUser = (targetUserId: string) => {
    if (!currentUser || targetUserId === currentUser.uid) return;
    const isBlocked = currentUser.blockedUserIds.includes(targetUserId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid
          ? {
              ...u,
              blockedUserIds: isBlocked
                ? u.blockedUserIds.filter((id) => id !== targetUserId)
                : [...u.blockedUserIds, targetUserId],
            }
          : u
      ),
    }));
    notify(isBlocked ? 'User unblocked.' : 'User blocked from chatting with you.', 'info');
  };

  const addCategory = (cat: string) => {
    const clean = cat.trim() as ListingCategory;
    if (!clean || state.categories.includes(clean)) return;
    setState((prev) => ({ ...prev, categories: [...prev.categories, clean] }));
    notify(`Category "${clean}" added.`, 'success');
  };

  const addMeetupPoint = (point: string) => {
    const clean = point.trim();
    if (!clean || state.meetupPoints.includes(clean)) return;
    setState((prev) => ({ ...prev, meetupPoints: [...prev.meetupPoints, clean] }));
    notify(`Approved meetup point "${clean}" added.`, 'success');
  };

  const resetDemoData = () => {
    const fresh = buildDefaultState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('Demo marketplace reset to initial seeded state.', 'info');
  };

  const value: LoopLaneContextValue = {
    currentUser,
    users: state.users,
    listings: state.listings,
    conversations: state.conversations,
    messages: state.messages,
    verificationRequests: state.verificationRequests,
    reviews: state.reviews,
    reports: state.reports,
    categories: state.categories,
    meetupPoints: state.meetupPoints,
    toasts,
    dismissToast,
    notify,
    signInAsDemoRole,
    signInWithEmail,
    registerStudent,
    verifyCurrentEmailDemo,
    signOut,
    updateProfile,
    getUserById,
    createListing,
    updateListingStatus,
    updateListingPrice,
    editListing,
    toggleSaveListing,
    startConversation,
    sendMessage,
    confirmHandover,
    submitReview,
    submitVerificationProof,
    triggerDemoQuickVerify,
    reviewVerificationRequest,
    submitReport,
    resolveReport,
    toggleBlockUser,
    addCategory,
    addMeetupPoint,
    resetDemoData,
  };

  return <LoopLaneContext.Provider value={value}>{children}</LoopLaneContext.Provider>;
};

export function useLoopLane() {
  const ctx = useContext(LoopLaneContext);
  if (!ctx) throw new Error('useLoopLane must be used within LoopLaneProvider');
  return ctx;
}
