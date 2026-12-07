import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProductValuePredictor } from '../components/ProductValuePredictor';
import { useLoopLane } from '../context/LoopLaneContext';
import { getDemoProductImages } from '../data/demoImages';
import { buildClientDescriptionFallback } from '../lib/helperFallback';
import { formatINR, type PriceEstimateResult } from '../lib/priceEstimator';
import type { AppRoute } from '../components/Navbar';
import type { ListingCategory, ListingCondition } from '../types';

interface SellPageProps {
  navigate: (next: AppRoute) => void;
}

const MAX_PHOTOS = 4;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export const SellPage: React.FC<SellPageProps> = ({ navigate }) => {
  const { currentUser, categories, meetupPoints, createListing, signInAsDemoRole, notify } =
    useLoopLane();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ListingCategory>('Books');
  const [condition, setCondition] = useState<ListingCondition>('Good');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDisclaimer, setAiDisclaimer] = useState<string | null>(null);

  const [selectedMeetups, setSelectedMeetups] = useState<string[]>([
    meetupPoints[0] ?? 'Central Library Steps',
  ]);
  const [customMeetup, setCustomMeetup] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
  const [appliedEstimate, setAppliedEstimate] = useState<PriceEstimateResult | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Sign in to list an item
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Demo visitors can browse the marketplace, and demo accounts can create and
            preview listings.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => signInAsDemoRole('seller')}
              className="rounded-xl bg-indigo-950 px-5 py-2.5 text-sm font-bold text-lime-300 hover:bg-indigo-900"
            >
              Continue as Demo Seller
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'auth', mode: 'login' })}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Sign in / Create account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    for (const file of files) {
      if (photos.length >= MAX_PHOTOS) break;
      if (!file.type.startsWith('image/')) {
        notify(`Skipped "${file.name}" — only image files are allowed.`, 'error');
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        notify(`"${file.name}" exceeds 2 MB limit.`, 'error');
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) =>
            prev.length < MAX_PHOTOS ? [...prev, reader.result as string] : prev
          );
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleUseDemoPhotos = () => {
    const iconMap: Record<ListingCategory, 'book' | 'notes' | 'calculator' | 'mouse' | 'table' | 'lamp' | 'bicycle' | 'racket'> = {
      Books: 'book',
      Notes: 'notes',
      'Study tools': 'calculator',
      Electronics: 'mouse',
      Furniture: 'table',
      'Hostel essentials': 'lamp',
      Transport: 'bicycle',
      Sports: 'racket',
    };
    setPhotos(getDemoProductImages(category, title || `${category} item`, iconMap[category]));
  };

  const handleGenerateDescription = async () => {
    if (!title.trim()) {
      setFormError('Enter an item title first so AI can draft a matching description.');
      return;
    }
    setFormError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini/description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          category,
          condition,
          notes: aiNotes.trim(),
          meetupPoint: selectedMeetups[0] || 'Central Library Steps',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.description) {
        setDescription(data.description);
        setAiDisclaimer(
          data.disclaimer || 'Review and edit this suggested description before publishing.'
        );
      }
    } catch {
      setDescription(
        buildClientDescriptionFallback({
          title: title.trim(),
          category,
          condition,
          notes: aiNotes.trim(),
          meetupPoint: selectedMeetups[0] || 'Central Library Steps',
        })
      );
      setAiDisclaimer('Template suggestion applied (static/offline mode). Review before publishing.');
    } finally {
      setAiLoading(false);
    }
  };

  const toggleMeetup = (spot: string) => {
    setSelectedMeetups((prev) =>
      prev.includes(spot) ? prev.filter((s) => s !== spot) : [...prev, spot]
    );
  };

  const addCustomMeetup = () => {
    const clean = customMeetup.trim();
    if (!clean) return;
    if (!selectedMeetups.includes(clean)) {
      setSelectedMeetups((prev) => [...prev, clean]);
    }
    setCustomMeetup('');
  };

  const handleApplyEstimate = (estimate: PriceEstimateResult) => {
    setAppliedEstimate(estimate);
    setPrice(String(estimate.estimatedFairPrice));
    notify(`Applied estimated fair price (${formatINR(estimate.estimatedFairPrice)}).`, 'success');
  };

  const resolvedPhotos =
    photos.length > 0
      ? photos
      : getDemoProductImages(category, title || `${category} item`, 'book');

  const validateBeforePublishOrPreview = () => {
    setFormError(null);
    const numPrice = Number(price);
    if (!title.trim() || title.trim().length < 3) {
      setFormError('Please enter an item title (at least 3 characters).');
      return false;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setFormError('Please enter a valid asking price in ₹.');
      return false;
    }
    if (!description.trim() || description.trim().length < 10) {
      setFormError('Please enter a description (at least 10 characters).');
      return false;
    }
    if (selectedMeetups.length === 0) {
      setFormError('Select at least one public campus meetup point.');
      return false;
    }
    if (!ownershipConfirmed) {
      setFormError('Please confirm that this item is legal, accurately described, and owned by you.');
      return false;
    }
    return true;
  };

  const handlePublish = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateBeforePublishOrPreview()) return;

    const res = createListing({
      title,
      category,
      price: Number(price),
      condition,
      description,
      imageUrls: resolvedPhotos,
      meetupSuggestions: selectedMeetups,
      ownershipConfirmed,
      originalPrice: appliedEstimate?.inputs.originalPrice,
      estimatedFairPrice: appliedEstimate?.estimatedFairPrice,
      suggestedPriceMin: appliedEstimate?.suggestedPriceMin,
      suggestedPriceMax: appliedEstimate?.suggestedPriceMax,
      quickSalePrice: appliedEstimate?.quickSalePrice,
      priceEstimateInputs: appliedEstimate?.inputs,
      priceEstimateMethod: appliedEstimate?.methodVersion,
    });

    if (!res.ok || !res.listing) {
      setFormError(res.error ?? 'Could not create listing.');
      return;
    }
    navigate({ page: 'listing', listingId: res.listing.listingId });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Sell an item on LoopLane
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          List books, electronics, calculators, or hostel items for fellow students in minutes.
        </p>
      </div>

      <form onSubmit={handlePublish} className="space-y-6">
        {/* Core Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            1. Item details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Item title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Engineering Mathematics textbook"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ListingCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Condition *
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ListingCondition)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
              >
                <option value="Like New">Like New</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Value Predictor */}
        <ProductValuePredictor
          category={category}
          productName={title}
          condition={condition}
          categories={categories}
          onSyncCategory={setCategory}
          onSyncProductName={setTitle}
          onSyncCondition={setCondition}
          onApplyEstimate={handleApplyEstimate}
        />

        {/* Asking Price + Description + AI Helper */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            2. Asking price &amp; description
          </h2>

          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your asking price (₹) *
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g., 250"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-indigo-950 focus:border-indigo-600 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              You can set any permitted asking price regardless of the predictor suggestion.
            </p>
          </div>

          {/* AI Listing Description Helper */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <Sparkles className="h-4 w-4 text-indigo-700" />
                Gemini Listing Description Helper
              </span>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 px-3 py-1.5 text-xs font-semibold text-lime-300 hover:bg-indigo-900 disabled:opacity-60"
              >
                {aiLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Suggest description
              </button>
            </div>
            <input
              type="text"
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              placeholder="Optional notes for AI (e.g., A few highlighted pages, no missing pages)"
              className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
            />
            {aiDisclaimer && (
              <p className="text-[11px] text-indigo-900">{aiDisclaimer}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description * (review and edit before publishing)
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the condition, included accessories, and any minor wear honestly..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Photos & Meetup Point */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900">
              3. Photos &amp; campus meetup point
            </h2>
            <button
              type="button"
              onClick={handleUseDemoPhotos}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Use sample item photos
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 px-4 py-3 text-xs font-semibold text-indigo-950 hover:bg-indigo-50">
              <Upload className="h-4 w-4" />
              Upload up to {MAX_PHOTOS} photos (max 2 MB each)
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photos.length === 0 && (
              <span className="text-xs text-slate-500">
                If none uploaded, clean sample placeholder illustrations will be used.
              </span>
            )}
          </div>

          {photos.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {photos.map((src, idx) => (
                <div
                  key={idx}
                  className="relative h-24 w-32 overflow-hidden rounded-xl border border-slate-200"
                >
                  <img src={src} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                    aria-label="Remove photo"
                    className="absolute top-1 right-1 rounded-full bg-slate-900/80 p-1 text-white hover:bg-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-slate-100 pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-indigo-700" />
              Preferred public meetup points *
            </label>
            <div className="flex flex-wrap gap-2">
              {meetupPoints.map((spot) => {
                const active = selectedMeetups.includes(spot);
                return (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => toggleMeetup(spot)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-indigo-950 bg-indigo-950 text-lime-300'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {spot}
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex gap-2 max-w-sm">
              <input
                type="text"
                value={customMeetup}
                onChange={(e) => setCustomMeetup(e.target.value)}
                placeholder="Add another public campus spot..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addCustomMeetup}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Add
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={ownershipConfirmed}
                onChange={(e) => setOwnershipConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-950"
              />
              <span>
                I confirm this item is legal on campus, accurately described, and owned by me
                (not stolen, prohibited, or unsafe).
              </span>
            </label>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
          >
            {formError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              if (validateBeforePublishOrPreview()) setPreviewOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" />
            Preview listing
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-6 py-3 text-sm font-bold text-lime-300 shadow-sm hover:bg-indigo-900"
          >
            <CheckCircle2 className="h-4 w-4" />
            Publish listing
          </button>
        </div>
      </form>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Listing preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <img
              src={resolvedPhotos[0]}
              alt="Listing preview"
              className="aspect-[16/10] w-full rounded-xl object-cover border border-slate-200"
            />
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-display text-xl font-bold text-slate-900">{title}</h4>
              <span className="font-display text-2xl font-extrabold text-indigo-950">
                {formatINR(Number(price) || 0)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-900">
                {category}
              </span>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                {condition}
              </span>
              {appliedEstimate && (
                <span className="rounded-md bg-lime-100 px-2.5 py-1 font-semibold text-lime-900">
                  Est. fair value: {formatINR(appliedEstimate.suggestedPriceMin)}–
                  {formatINR(appliedEstimate.suggestedPriceMax)}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-line">{description}</p>
            <p className="text-xs text-slate-500">
              Meetup: {selectedMeetups.join(', ')}
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handlePublish()}
                className="rounded-xl bg-indigo-950 px-5 py-2 text-xs font-bold text-lime-300 hover:bg-indigo-900"
              >
                Confirm &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
