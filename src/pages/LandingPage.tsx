import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Cpu,
  Lamp,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sofa,
  Trophy,
  Bike,
  FileText,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { useLoopLane } from '../context/LoopLaneContext';
import type { AppRoute } from '../components/Navbar';
import type { ListingCategory } from '../types';

interface LandingPageProps {
  navigate: (next: AppRoute) => void;
}

const CATEGORY_ICONS: Record<ListingCategory, React.ReactNode> = {
  Books: <BookOpen className="h-5 w-5" />,
  Notes: <FileText className="h-5 w-5" />,
  'Study tools': <Calculator className="h-5 w-5" />,
  Electronics: <Cpu className="h-5 w-5" />,
  Furniture: <Sofa className="h-5 w-5" />,
  'Hostel essentials': <Lamp className="h-5 w-5" />,
  Transport: <Bike className="h-5 w-5" />,
  Sports: <Trophy className="h-5 w-5" />,
};

export const LandingPage: React.FC<LandingPageProps> = ({ navigate }) => {
  const { currentUser, listings, categories, startConversation, signInAsDemoRole } =
    useLoopLane();
  const [searchQuery, setSearchQuery] = useState('');

  const featuredListings = listings
    .filter((l) => l.status !== 'Removed')
    .slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ page: 'marketplace', query: searchQuery.trim() });
  };

  const handleChat = (listingId: string) => {
    const convId = startConversation(listingId);
    if (convId) {
      navigate({ page: 'chat', conversationId: convId });
    } else if (!currentUser) {
      navigate({ page: 'auth', mode: 'login' });
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-indigo-950 text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-lime-400/15 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/40 bg-lime-400/10 px-3 py-1 text-xs font-semibold text-lime-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Campus-only student marketplace • Demo prototype
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Buy smart. Sell easily.{' '}
              <span className="text-lime-400">Stay on campus.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base text-indigo-100 sm:text-lg leading-relaxed">
              LoopLane connects students within the same college community to buy and sell
              second-hand textbooks, calculators, electronics, hostel essentials, and cycles —
              with campus verification and safe public meetups.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center rounded-2xl bg-white p-2 shadow-xl max-w-2xl"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search books, electronics, furniture..."
                  className="w-full py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-lime-300"
              >
                Search campus
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Primary CTA Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'marketplace' })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-950 shadow-sm hover:bg-indigo-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Browse marketplace
              </button>

              {!currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'auth', mode: 'login' })}
                    className="inline-flex items-center rounded-xl border border-indigo-400/50 bg-indigo-900/50 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'auth', mode: 'signup' })}
                    className="inline-flex items-center rounded-xl border border-lime-400/50 px-5 py-2.5 text-sm font-semibold text-lime-300 hover:bg-lime-400/10"
                  >
                    Create account
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'sell' })}
                  className="inline-flex items-center gap-2 rounded-xl border border-lime-400/60 bg-lime-400/15 px-5 py-2.5 text-sm font-semibold text-lime-300 hover:bg-lime-400/25"
                >
                  Sell an item
                </button>
              )}
            </div>

            {/* Presentation Demo Quick Entry */}
            {!currentUser && (
              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-indigo-200">
                <span className="font-semibold text-indigo-100">Quick demo entry:</span>
                <button
                  type="button"
                  onClick={() => {
                    signInAsDemoRole('buyer');
                    navigate({ page: 'marketplace' });
                  }}
                  className="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/20"
                >
                  Continue as Demo Buyer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signInAsDemoRole('seller');
                    navigate({ page: 'chat' });
                  }}
                  className="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/20"
                >
                  Continue as Demo Seller
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signInAsDemoRole('admin');
                    navigate({ page: 'admin' });
                  }}
                  className="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/20"
                >
                  Continue as Demo Admin
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category Shortcuts */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Browse by campus category
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'marketplace' })}
            className="text-xs font-semibold text-indigo-900 hover:underline"
          >
            View all {listings.filter((l) => l.status !== 'Removed').length} listings →
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => navigate({ page: 'marketplace', category: cat })}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs transition hover:border-indigo-400 hover:bg-indigo-50/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-900">
                {CATEGORY_ICONS[cat] ?? <ShoppingBag className="h-5 w-5" />}
              </span>
              <span className="text-xs font-semibold text-slate-800">{cat}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Featured campus listings
            </h2>
            <p className="text-sm text-slate-600">
              Sample student listings with illustrative demo prices in ₹.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'marketplace' })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Explore all items
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredListings.map((listing) => (
            <ListingCard
              key={listing.listingId}
              listing={listing}
              onViewDetails={(id) => navigate({ page: 'listing', listingId: id })}
              onChatWithSeller={handleChat}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs">
          <div className="max-w-xl mb-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              How LoopLane works
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Designed for quick, trustworthy handovers right inside your campus.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-5 border border-slate-100">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-950 text-lime-400 font-display font-bold">
                1
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                Verify
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Sign up with your college details and submit campus ID or email proof so
                students know they are dealing with classmates.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5 border border-slate-100">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-950 text-lime-400 font-display font-bold">
                2
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Search className="h-5 w-5 text-indigo-700" />
                Discover
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Search textbooks, calculators, electronics, and room items. Compare condition
                and our Product Value Predictor guidance.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5 border border-slate-100">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-950 text-lime-400 font-display font-bold">
                3
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-lime-600" />
                Chat &amp; meet
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Ask questions in LoopLane Chat, agree on a well-lit public campus spot like
                the Central Library, inspect the item, and pay directly at meetup.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
