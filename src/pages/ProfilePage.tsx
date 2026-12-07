import React, { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Edit3,
  LogOut,
  Package,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { useLoopLane } from '../context/LoopLaneContext';
import type { AppRoute } from '../components/Navbar';

interface ProfilePageProps {
  userId?: string;
  navigate: (next: AppRoute) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ userId, navigate }) => {
  const {
    currentUser,
    listings,
    reviews,
    getUserById,
    updateProfile,
    signOut,
    startConversation,
    signInAsDemoRole,
  } = useLoopLane();

  const targetUser = userId ? getUserById(userId) : currentUser;
  const isOwnProfile = Boolean(currentUser && targetUser && currentUser.uid === targetUser.uid);

  const [tab, setTab] = useState<'active' | 'sold' | 'saved'>('active');
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(targetUser?.fullName ?? '');
  const [campus, setCampus] = useState(targetUser?.campus ?? '');
  const [course, setCourse] = useState(targetUser?.course ?? '');
  const [year, setYear] = useState(targetUser?.year ?? '');
  const [bio, setBio] = useState(targetUser?.bio ?? '');

  if (!targetUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Sign in to view your profile
          </h1>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => signInAsDemoRole('buyer')}
              className="rounded-xl bg-indigo-950 px-4 py-2.5 text-xs font-bold text-lime-300"
            >
              Continue as Demo Buyer
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'auth', mode: 'login' })}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800"
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userListings = listings.filter(
    (l) => l.sellerId === targetUser.uid && l.status !== 'Removed'
  );
  const activeListings = userListings.filter((l) => l.status !== 'Sold');
  const soldListings = userListings.filter((l) => l.status === 'Sold');
  const savedListings = isOwnProfile
    ? listings.filter(
        (l) =>
          targetUser.savedListingIds.includes(l.listingId) && l.status !== 'Removed'
      )
    : [];
  const userReviews = reviews.filter((r) => r.reviewedUserId === targetUser.uid);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, campus, course, year, bio });
    setEditing(false);
  };

  const handleChat = (listingId: string) => {
    const convId = startConversation(listingId);
    if (convId) navigate({ page: 'chat', conversationId: convId });
    else if (!currentUser) navigate({ page: 'auth', mode: 'login' });
  };

  const displayedListings =
    tab === 'active' ? activeListings : tab === 'sold' ? soldListings : savedListings;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {targetUser.isDemoAccount && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                  {targetUser.role === 'seller' ? 'DEMO SELLER' : 'DEMO ACCOUNT'}
                </span>
              )}
              {targetUser.verificationStatus === 'Verified' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Campus verified (Demo)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verification: {targetUser.verificationStatus}
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              {targetUser.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              {targetUser.university} • {targetUser.campus}
            </p>
            <p className="text-xs font-medium text-indigo-900">
              {targetUser.course} • {targetUser.year}
            </p>
            {targetUser.bio && (
              <p className="pt-1 text-sm text-slate-700 max-w-2xl">{targetUser.bio}</p>
            )}
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'verify' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-950"
              >
                <ShieldCheck className="h-4 w-4" />
                Verification status
              </button>
              <button
                type="button"
                onClick={() => {
                  setFullName(targetUser.fullName);
                  setCampus(targetUser.campus);
                  setCourse(targetUser.course);
                  setYear(targetUser.year);
                  setBio(targetUser.bio ?? '');
                  setEditing((e) => !e);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Edit3 className="h-4 w-4" />
                Edit profile
              </button>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate({ page: 'landing' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>

        {editing && isOwnProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 border-t border-slate-100 pt-5 grid gap-3 sm:grid-cols-2"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Campus</label>
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-950 px-4 py-2 text-xs font-bold text-lime-300"
              >
                Save profile
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Listings Tabs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'active'
                ? 'bg-indigo-950 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Active listings ({activeListings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('sold')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === 'sold'
                ? 'bg-indigo-950 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            Sold items ({soldListings.length})
          </button>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                tab === 'saved'
                  ? 'bg-indigo-950 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Saved items ({savedListings.length})
            </button>
          )}
        </div>

        {displayedListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No items in this tab yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedListings.map((listing) => (
              <ListingCard
                key={listing.listingId}
                listing={listing}
                onViewDetails={(id) => navigate({ page: 'listing', listingId: id })}
                onChatWithSeller={handleChat}
              />
            ))}
          </div>
        )}
      </section>

      {/* Demo Ratings & Feedback */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            Demo ratings &amp; feedback
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            Labelled Demo rating (not live reviews)
          </span>
        </div>

        {userReviews.length === 0 ? (
          <p className="text-xs text-slate-500">
            No demo ratings yet. Complete a handover in Chat to leave feedback.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {userReviews.map((rev) => (
              <div
                key={rev.reviewId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                    {rev.rating} ★ • Demo rating
                  </span>
                </div>
                <p className="text-xs text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
