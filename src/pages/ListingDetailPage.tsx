import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Bookmark,
  Calculator,
  Calendar,
  Edit3,
  Flag,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Star,
  Tag,
} from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';
import { estimateProductValue, formatINR } from '../lib/priceEstimator';
import type { AppRoute } from '../components/Navbar';
import type { ListingCondition } from '../types';

interface ListingDetailPageProps {
  listingId: string;
  navigate: (next: AppRoute) => void;
}

export const ListingDetailPage: React.FC<ListingDetailPageProps> = ({
  listingId,
  navigate,
}) => {
  const {
    currentUser,
    listings,
    reviews,
    getUserById,
    toggleSaveListing,
    startConversation,
    submitReport,
    toggleBlockUser,
    updateListingStatus,
    editListing,
    notify,
  } = useLoopLane();

  const listing = listings.find((l) => l.listingId === listingId);
  const seller = listing ? getUserById(listing.sellerId) : undefined;

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspicious pricing or scam');
  const [reportDetails, setReportDetails] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCondition, setEditCondition] = useState<ListingCondition>('Good');
  const [editDescription, setEditDescription] = useState('');

  if (!listing || listing.status === 'Removed') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Listing unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been removed by a moderator or does not exist.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'marketplace' })}
          className="mt-4 rounded-xl bg-indigo-950 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const isSaved = currentUser?.savedListingIds.includes(listing.listingId) ?? false;
  const isOwner = currentUser?.uid === listing.sellerId;
  const isBlocked = seller ? currentUser?.blockedUserIds.includes(seller.uid) ?? false : false;

  // Re-run the shared estimator utility if inputs exist so buyer view uses the exact same logic
  const buyerEstimate = listing.priceEstimateInputs
    ? estimateProductValue(listing.priceEstimateInputs)
    : null;

  const sellerReviews = reviews.filter((r) => r.reviewedUserId === listing.sellerId);

  const handleChatNow = () => {
    const convId = startConversation(listing.listingId);
    if (convId) {
      navigate({ page: 'chat', conversationId: convId });
    } else if (!currentUser) {
      navigate({ page: 'auth', mode: 'login' });
    }
  };

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(offerAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      notify('Enter a valid offer amount in ₹.', 'error');
      return;
    }
    const convId = startConversation(
      listing.listingId,
      `Hi! Would you accept an offer of ${formatINR(numeric)} for "${listing.title}"?`
    );
    if (convId) {
      setOfferOpen(false);
      setOfferAmount('');
      navigate({ page: 'chat', conversationId: convId });
    } else if (!currentUser) {
      navigate({ page: 'auth', mode: 'login' });
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport('listing', listing.listingId, listing.title, reportReason, reportDetails);
    setReportOpen(false);
    setReportDetails('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => navigate({ page: 'marketplace' })}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </button>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Photos */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={listing.imageUrls[activePhotoIndex] ?? listing.imageUrls[0]}
              alt={`${listing.title} view ${activePhotoIndex + 1}`}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-lime-300">
              {listing.isDemoListing ? 'Sample listing' : 'Student listing'}
            </span>
          </div>

          {listing.imageUrls.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto">
              {listing.imageUrls.map((url, idx) => (
                <button
                  key={`${url.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activePhotoIndex === idx
                      ? 'border-indigo-950 ring-2 ring-lime-400'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description & Meetup Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Item description
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-indigo-700" />
                Suggested public campus meetup spots
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {listing.meetupSuggestions.map((spot) => (
                  <span
                    key={spot}
                    className="rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-900"
                  >
                    {spot}
                  </span>
                ))}
              </div>
            </div>

            {/* Safe Meetup & Payment Reminder */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-700" />
                Safe meetup &amp; payment reminder
              </p>
              <p className="leading-relaxed">
                Meet during daylight hours in busy campus areas (library, cafeteria, or main
                gate). Inspect the item carefully before paying.{' '}
                <strong>Pay the seller at meetup</strong> — LoopLane does not hold money or
                guarantee transactions in this prototype.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Pricing, Fair Value Guidance, Seller Profile & Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900">
                <Tag className="h-3.5 w-3.5" />
                {listing.category}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  listing.status === 'Available'
                    ? 'bg-lime-100 text-lime-900'
                    : listing.status === 'Reserved'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-slate-200 text-slate-700'
                }`}
              >
                {listing.status}
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                {listing.title}
              </h1>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Seller&apos;s asking price
                  </p>
                  <p className="font-display text-3xl font-extrabold text-indigo-950">
                    {formatINR(listing.price)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Condition
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {listing.conditionLabel ?? listing.condition}
                  </p>
                </div>
              </div>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Posted {new Date(listing.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>

            {/* Separate Product Value Predictor Guidance for Buyers */}
            {buyerEstimate && buyerEstimate.ok && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                    <Calculator className="h-4 w-4 text-indigo-700" />
                    Estimated fair value: {formatINR(buyerEstimate.suggestedPriceMin)}–
                    {formatINR(buyerEstimate.suggestedPriceMax)}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-900 border border-indigo-200">
                    Guidance
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {buyerEstimate.disclaimer} Kept separate from the seller&apos;s asking price
                  — not a guaranteed market valuation.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            {isOwner ? (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Manage your listing:
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditTitle(listing.title);
                      setEditPrice(String(listing.price));
                      setEditCondition(listing.condition);
                      setEditDescription(listing.description);
                      setEditOpen((o) => !o);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {editOpen ? 'Cancel edit' : 'Edit details'}
                  </button>
                </div>

                {editOpen && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = editListing(listing.listingId, {
                        title: editTitle,
                        price: Number(editPrice),
                        condition: editCondition,
                        description: editDescription,
                      });
                      if (!res.ok) {
                        notify(res.error ?? 'Could not save listing changes.', 'error');
                        return;
                      }
                      setEditOpen(false);
                    }}
                    className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-2.5"
                  >
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Price (₹)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Condition
                        </label>
                        <select
                          value={editCondition}
                          onChange={(e) => setEditCondition(e.target.value as ListingCondition)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="Like New">Like New</option>
                          <option value="Very Good">Very Good</option>
                          <option value="Good">Good</option>
                          <option value="Fair">Fair</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-indigo-950 px-3.5 py-1.5 text-xs font-bold text-lime-300 hover:bg-indigo-900"
                      >
                        Save changes
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {(['Available', 'Reserved', 'Sold'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateListingStatus(listing.listingId, st)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        listing.status === st
                          ? 'border-indigo-950 bg-indigo-950 text-lime-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={handleChatNow}
                  disabled={isBlocked}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-900 disabled:opacity-50"
                >
                  <MessageCircle className="h-4 w-4 text-lime-400" />
                  Chat with seller
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOfferOpen((o) => !o)}
                    disabled={listing.status === 'Sold' || isBlocked}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-950 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    Make an offer
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaveListing(listing.listingId)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      isSaved
                        ? 'border-lime-400 bg-lime-100 text-slate-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    {isSaved ? 'Saved' : 'Save item'}
                  </button>
                </div>

                {offerOpen && (
                  <form
                    onSubmit={handleSendOffer}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2"
                  >
                    <label className="block text-xs font-semibold text-slate-700">
                      Your offer in ₹ (sent in chat)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        placeholder={`e.g., ${Math.max(50, listing.price - 50)}`}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-lime-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-lime-300"
                      >
                        Send offer
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Seller Profile Card (no private phone or email exposed) */}
          {seller && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 mb-1">
                    {seller.isDemoAccount ? 'DEMO SELLER' : 'Student Seller'}
                  </span>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {seller.fullName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {seller.course} • {seller.year} • {seller.campus}
                  </p>
                </div>

                {seller.verificationStatus === 'Verified' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Campus verified (Demo)
                  </span>
                )}
              </div>

              {seller.bio && <p className="text-xs text-slate-600">{seller.bio}</p>}

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {seller.demoRating ? `${seller.demoRating.toFixed(1)} / 5` : 'New seller'}
                  <span className="font-normal text-slate-500">
                    (Demo rating{sellerReviews.length > 0 ? ` • ${sellerReviews.length} review(s)` : ''})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'profile', userId: seller.uid })}
                  className="font-semibold text-indigo-900 hover:underline"
                >
                  View profile →
                </button>
              </div>

              {!isOwner && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setReportOpen((o) => !o)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                  >
                    <Flag className="h-3.5 w-3.5" /> Report listing
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBlockUser(seller.uid)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:underline"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {isBlocked ? 'Unblock seller' : 'Block seller'}
                  </button>
                </div>
              )}

              {reportOpen && (
                <form
                  onSubmit={handleReportSubmit}
                  className="rounded-xl border border-red-200 bg-red-50/70 p-3 space-y-2"
                >
                  <label className="block text-xs font-semibold text-red-900">
                    Reason for report
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option>Suspicious pricing or scam</option>
                    <option>Prohibited or unsafe item</option>
                    <option>Misleading condition or photos</option>
                    <option>Harassment or spam</option>
                  </select>
                  <textarea
                    rows={2}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Brief details for campus moderators..."
                    className="w-full rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="rounded-lg px-2.5 py-1 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
                    >
                      Submit report
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
