import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { useLoopLane } from '../context/LoopLaneContext';
import type { AppRoute } from '../components/Navbar';
import type { ListingCondition, ListingStatus } from '../types';

interface MarketplacePageProps {
  initialQuery?: string;
  initialCategory?: string;
  navigate: (next: AppRoute) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc';

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  initialQuery = '',
  initialCategory = 'All',
  navigate,
}) => {
  const { currentUser, listings, categories, startConversation } = useLoopLane();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedCondition, setSelectedCondition] = useState<ListingCondition | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ListingStatus | 'All'>('All');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    return listings
      .filter((item) => item.status !== 'Removed')
      .filter((item) => {
        if (q) {
          const hay = `${item.title} ${item.category} ${item.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
        if (selectedCondition !== 'All' && item.condition !== selectedCondition) return false;
        if (selectedStatus !== 'All' && item.status !== selectedStatus) return false;
        if (min !== null && Number.isFinite(min) && item.price < min) return false;
        if (max !== null && Number.isFinite(max) && item.price > max) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [
    listings,
    query,
    selectedCategory,
    selectedCondition,
    selectedStatus,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedCondition('All');
    setSelectedStatus('All');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Campus Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {filtered.length} sample campus listings • Prices are in Indian Rupees (₹).
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'sell' })}
          className="rounded-xl bg-indigo-950 px-4 py-2.5 text-xs font-bold text-lime-300 hover:bg-indigo-900"
        >
          + Sell an item
        </button>
      </div>

      {/* Search & Filter Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs mb-6 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items (e.g., calculator, textbook, table)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-3 py-2.5 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            >
              <option value="All">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by condition"
              value={selectedCondition}
              onChange={(e) =>
                setSelectedCondition(e.target.value as ListingCondition | 'All')
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            >
              <option value="All">Any condition</option>
              <option value="Like New">Like New</option>
              <option value="Very Good">Very Good</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Price range (₹):
            </span>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
            />

            <select
              aria-label="Filter by availability"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as ListingStatus | 'All')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="All">All statuses</option>
              <option value="Available">Available only</option>
              <option value="Reserved">Reserved</option>
              <option value="Sold">Sold</option>
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-900 hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Filter className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            No matching campus listings found
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Try clearing some filters or searching for another item like &ldquo;calculator&rdquo;,
            &ldquo;textbook&rdquo;, or &ldquo;table&rdquo;.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show all listings
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.listingId}
              listing={listing}
              onViewDetails={(id) => navigate({ page: 'listing', listingId: id })}
              onChatWithSeller={handleChat}
            />
          ))}
        </div>
      )}
    </div>
  );
};
