import React from 'react';
import {
  BadgeCheck,
  Bookmark,
  Calendar,
  MessageCircle,
  Eye,
} from 'lucide-react';
import type { Listing } from '../types';
import { useLoopLane } from '../context/LoopLaneContext';
import { formatINR } from '../lib/priceEstimator';

interface ListingCardProps {
  listing: Listing;
  onViewDetails: (listingId: string) => void;
  onChatWithSeller: (listingId: string) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onViewDetails,
  onChatWithSeller,
}) => {
  const { currentUser, getUserById, toggleSaveListing } = useLoopLane();
  const seller = getUserById(listing.sellerId);
  const isSaved = currentUser?.savedListingIds.includes(listing.listingId) ?? false;

  const formattedDate = new Date(listing.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  const statusClasses =
    listing.status === 'Available'
      ? 'bg-lime-100 text-lime-900 border-lime-300'
      : listing.status === 'Reserved'
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : 'bg-slate-200 text-slate-700 border-slate-300';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-300 hover:shadow-md">
      <div className="relative aspect-[16/11] overflow-hidden bg-slate-100">
        <img
          src={listing.imageUrls[0]}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClasses}`}
          >
            {listing.status}
          </span>
          {listing.isDemoListing && (
            <span className="inline-flex items-center rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-medium text-lime-300 backdrop-blur-xs">
              Sample listing
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleSaveListing(listing.listingId)}
          aria-label={isSaved ? 'Remove from saved items' : 'Save item'}
          className={`absolute top-2.5 right-2.5 rounded-full p-2 shadow-sm transition ${
            isSaved
              ? 'bg-indigo-950 text-lime-400'
              : 'bg-white/90 text-slate-700 hover:bg-white hover:text-indigo-950'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800">
            {listing.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {formattedDate}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-1 font-display text-base font-bold text-slate-900">
          {listing.title}
        </h3>

        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <p className="text-xl font-extrabold text-indigo-950">{formatINR(listing.price)}</p>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {listing.conditionLabel ?? listing.condition}
          </span>
        </div>

        {seller && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-medium text-slate-800 truncate">{seller.fullName}</span>
            {seller.verificationStatus === 'Verified' && (
              <span
                title="Demo campus verification badge"
                className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 border border-emerald-200 shrink-0"
              >
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                Campus verified (Demo)
              </span>
            )}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(listing.listingId)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            View details
          </button>
          <button
            type="button"
            onClick={() => onChatWithSeller(listing.listingId)}
            disabled={listing.status === 'Removed'}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-900 disabled:opacity-50"
          >
            <MessageCircle className="h-3.5 w-3.5 text-lime-400" />
            Chat with seller
          </button>
        </div>
      </div>
    </article>
  );
};
