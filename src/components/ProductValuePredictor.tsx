import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  Check,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  PRICE_ESTIMATOR_CONFIG,
  estimateProductValue,
  formatINR,
  type PriceEstimateResult,
} from '../lib/priceEstimator';
import type {
  BookEstimateDetails,
  ElectronicsEstimateDetails,
  FurnitureEstimateDetails,
  ItemAgeBand,
  ListingCategory,
  ListingCondition,
} from '../types';

const AGE_BANDS = Object.keys(PRICE_ESTIMATOR_CONFIG.ageMultipliers) as ItemAgeBand[];
const CONDITIONS = Object.keys(PRICE_ESTIMATOR_CONFIG.conditionMultipliers) as ListingCondition[];

interface ProductValuePredictorProps {
  category: ListingCategory;
  productName: string;
  condition: ListingCondition;
  onSyncCategory?: (cat: ListingCategory) => void;
  onSyncProductName?: (name: string) => void;
  onSyncCondition?: (cond: ListingCondition) => void;
  onApplyEstimate: (estimate: PriceEstimateResult) => void;
  categories: ListingCategory[];
}

export const ProductValuePredictor: React.FC<ProductValuePredictorProps> = ({
  category,
  productName,
  condition,
  onSyncCategory,
  onSyncProductName,
  onSyncCondition,
  onApplyEstimate,
  categories,
}) => {
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [age, setAge] = useState<ItemAgeBand | ''>('6–12 months');

  // Category-specific details
  const [bookDetails, setBookDetails] = useState<BookEstimateDetails>({
    bookTitle: '',
    editionOrYear: '',
    editionStatus: 'current',
    courseDemand: 'normal',
    missingOrTornPages: false,
    highlightedOrAnnotated: false,
  });
  const [electronicsDetails, setElectronicsDetails] = useState<ElectronicsEstimateDetails>({
    workingStatus: 'fully_working',
    batteryHealth: 'good',
    accessoriesIncluded: 'all',
    visibleDamage: 'none',
  });
  const [furnitureDetails, setFurnitureDetails] = useState<FurnitureEstimateDetails>({
    stability: 'solid',
    completeness: 'complete',
    visibleWear: 'minimal',
  });

  const [isEstimating, setIsEstimating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [result, setResult] = useState<PriceEstimateResult | null>(null);
  const [applied, setApplied] = useState(false);

  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const isBookCategory = category === 'Books' || category === 'Notes';
  const isElectronicsCategory = category === 'Electronics' || category === 'Study tools';

  const handleEstimate = () => {
    setErrorMsg(null);
    setFieldErrors({});
    setApplied(false);
    setAiNote(null);
    setIsEstimating(true);

    // Brief micro-delay so the loading indicator is clear and intentional
    setTimeout(() => {
      const response = estimateProductValue({
        category,
        productName,
        originalPrice,
        age,
        condition,
        bookDetails: isBookCategory ? bookDetails : undefined,
        electronicsDetails: isElectronicsCategory ? electronicsDetails : undefined,
        furnitureDetails: !isBookCategory && !isElectronicsCategory ? furnitureDetails : undefined,
      });

      setIsEstimating(false);

      if (!response.ok) {
        setResult(null);
        setFieldErrors(response.errors as Record<string, string | undefined>);
        setErrorMsg(response.message);
        return;
      }

      setResult(response);
    }, 180);
  };

  const handleUsePrice = () => {
    if (!result) return;
    onApplyEstimate(result);
    setApplied(true);
  };

  const handleAskAiGuidance = async () => {
    if (!result) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/gemini/price-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: result.inputs.productName,
          category: result.inputs.category,
          originalPrice: result.inputs.originalPrice,
          age: result.inputs.age,
          condition: result.inputs.condition,
          estimatedFairPrice: result.estimatedFairPrice,
          suggestedPriceMin: result.suggestedPriceMin,
          suggestedPriceMax: result.suggestedPriceMax,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setAiNote(data.guidance || null);
    } catch {
      setAiNote(
        `AI estimate — not a verified market price. For a ${result.inputs.condition} ${result.inputs.productName} (${result.inputs.age}), the deterministic calculator suggests ${formatINR(result.suggestedPriceMin)}–${formatINR(result.suggestedPriceMax)}.`
      );
    } finally {
      setAiLoading(false);
    }
  };

  const confidenceBadgeClass =
    result?.confidence === 'High'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : result?.confidence === 'Medium'
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : 'bg-slate-200 text-slate-800 border-slate-300';

  return (
    <section
      aria-label="Product Value Predictor"
      className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-lime-50/60 p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-950 text-lime-400">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-indigo-950">
              Product Value Predictor
            </h3>
            <p className="text-xs text-slate-600">
              Estimate a fair campus resale price from original price, age, condition &amp; details.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900">
          Rule-based ({PRICE_ESTIMATOR_CONFIG.methodVersion})
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => onSyncCategory?.(e.target.value as ListingCategory)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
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
            Product name
          </label>
          <input
            type="text"
            value={productName}
            onChange={(e) => onSyncProductName?.(e.target.value)}
            placeholder="e.g., Scientific calculator"
            className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none ${
              fieldErrors.productName
                ? 'border-red-400 focus:border-red-500'
                : 'border-slate-300 focus:border-indigo-600'
            }`}
          />
          {fieldErrors.productName && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.productName}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Original purchase price (₹) *
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            placeholder="e.g., 600"
            className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none ${
              fieldErrors.originalPrice
                ? 'border-red-400 focus:border-red-500'
                : 'border-slate-300 focus:border-indigo-600'
            }`}
          />
          {fieldErrors.originalPrice && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.originalPrice}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            How long ago was it purchased? *
          </label>
          <select
            value={age}
            onChange={(e) => setAge(e.target.value as ItemAgeBand | '')}
            className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none ${
              fieldErrors.age
                ? 'border-red-400 focus:border-red-500'
                : 'border-slate-300 focus:border-indigo-600'
            }`}
          >
            <option value="">Select item age</option>
            {AGE_BANDS.map((band) => (
              <option key={band} value={band}>
                {band}
              </option>
            ))}
          </select>
          {fieldErrors.age && <p className="mt-1 text-xs text-red-600">{fieldErrors.age}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Current condition *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CONDITIONS.map((cond) => {
              const active = condition === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => onSyncCondition?.(cond)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-indigo-950 bg-indigo-950 text-lime-300 shadow-xs'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cond}
                </button>
              );
            })}
          </div>
          {fieldErrors.condition && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.condition}</p>
          )}
        </div>
      </div>

      {/* Category-specific extra questions */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-white/90 p-3.5">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
          {isBookCategory
            ? 'Book & notes details'
            : isElectronicsCategory
              ? 'Electronics & gadget details'
              : 'Furniture & item details'}
        </p>

        {isBookCategory && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Book title / subject
              </label>
              <input
                type="text"
                value={bookDetails.bookTitle ?? ''}
                onChange={(e) =>
                  setBookDetails((prev) => ({ ...prev, bookTitle: e.target.value }))
                }
                placeholder="e.g., Higher Engineering Mathematics"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Edition / publication year
              </label>
              <input
                type="text"
                value={bookDetails.editionOrYear ?? ''}
                onChange={(e) =>
                  setBookDetails((prev) => ({ ...prev, editionOrYear: e.target.value }))
                }
                placeholder="e.g., 2024 (8th ed.)"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Edition relevance
              </label>
              <select
                value={bookDetails.editionStatus ?? 'current'}
                onChange={(e) =>
                  setBookDetails((prev) => ({
                    ...prev,
                    editionStatus: e.target.value as BookEstimateDetails['editionStatus'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="current">Current syllabus edition</option>
                <option value="older">Older edition (still usable)</option>
                <option value="outdated">Outdated syllabus edition</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Campus course demand
              </label>
              <select
                value={bookDetails.courseDemand ?? 'normal'}
                onChange={(e) =>
                  setBookDetails((prev) => ({
                    ...prev,
                    courseDemand: e.target.value as BookEstimateDetails['courseDemand'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="high">High (core 1st/2nd year subject)</option>
                <option value="normal">Normal</option>
                <option value="low">Low (niche elective)</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(bookDetails.highlightedOrAnnotated)}
                  onChange={(e) =>
                    setBookDetails((prev) => ({
                      ...prev,
                      highlightedOrAnnotated: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300 text-indigo-950"
                />
                Pages highlighted or annotated
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(bookDetails.missingOrTornPages)}
                  onChange={(e) =>
                    setBookDetails((prev) => ({
                      ...prev,
                      missingOrTornPages: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300 text-indigo-950"
                />
                Missing or torn pages
              </label>
            </div>
          </div>
        )}

        {isElectronicsCategory && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Working condition
              </label>
              <select
                value={electronicsDetails.workingStatus ?? 'fully_working'}
                onChange={(e) =>
                  setElectronicsDetails((prev) => ({
                    ...prev,
                    workingStatus: e.target.value as ElectronicsEstimateDetails['workingStatus'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="fully_working">Fully working</option>
                <option value="minor_issue">Minor functional quirk</option>
                <option value="not_working">Not working (for parts/repair)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Battery health
              </label>
              <select
                value={electronicsDetails.batteryHealth ?? 'good'}
                onChange={(e) =>
                  setElectronicsDetails((prev) => ({
                    ...prev,
                    batteryHealth: e.target.value as ElectronicsEstimateDetails['batteryHealth'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="good">Good battery</option>
                <option value="average">Average battery</option>
                <option value="weak">Weak / drains quickly</option>
                <option value="na">Not applicable (wired / passive)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Accessories included
              </label>
              <select
                value={electronicsDetails.accessoriesIncluded ?? 'all'}
                onChange={(e) =>
                  setElectronicsDetails((prev) => ({
                    ...prev,
                    accessoriesIncluded: e.target.value as ElectronicsEstimateDetails['accessoriesIncluded'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="all">All original accessories / box</option>
                <option value="partial">Partial accessories</option>
                <option value="none">Item only (no box/cable)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Visible damage
              </label>
              <select
                value={electronicsDetails.visibleDamage ?? 'none'}
                onChange={(e) =>
                  setElectronicsDetails((prev) => ({
                    ...prev,
                    visibleDamage: e.target.value as ElectronicsEstimateDetails['visibleDamage'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="none">None</option>
                <option value="minor_scratches">Minor scratches</option>
                <option value="dents_or_cracks">Visible dents or cracks</option>
              </select>
            </div>
          </div>
        )}

        {!isBookCategory && !isElectronicsCategory && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Stability / structure
              </label>
              <select
                value={furnitureDetails.stability ?? 'solid'}
                onChange={(e) =>
                  setFurnitureDetails((prev) => ({
                    ...prev,
                    stability: e.target.value as FurnitureEstimateDetails['stability'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="solid">Solid &amp; sturdy</option>
                <option value="minor_wobble">Minor wobble / creak</option>
                <option value="needs_repair">Needs minor repair</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Completeness
              </label>
              <select
                value={furnitureDetails.completeness ?? 'complete'}
                onChange={(e) =>
                  setFurnitureDetails((prev) => ({
                    ...prev,
                    completeness: e.target.value as FurnitureEstimateDetails['completeness'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="complete">All parts present</option>
                <option value="missing_parts">Missing minor parts</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Visible wear
              </label>
              <select
                value={furnitureDetails.visibleWear ?? 'minimal'}
                onChange={(e) =>
                  setFurnitureDetails((prev) => ({
                    ...prev,
                    visibleWear: e.target.value as FurnitureEstimateDetails['visibleWear'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              >
                <option value="minimal">Minimal wear</option>
                <option value="moderate">Moderate wear</option>
                <option value="heavy">Heavy wear</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleEstimate}
          disabled={isEstimating}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-900 disabled:opacity-60"
        >
          {isEstimating ? (
            <Loader2 className="h-4 w-4 animate-spin text-lime-400" />
          ) : (
            <Calculator className="h-4 w-4 text-lime-400" />
          )}
          {isEstimating ? 'Calculating...' : 'Estimate Price'}
        </button>

        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
          <Info className="h-3.5 w-3.5" />
          Demo estimate — based on item age and condition, not live market data.
        </span>
      </div>

      {/* Estimate Output Card */}
      {result && (
        <div className="mt-4 rounded-2xl border border-lime-400/70 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                Suggested Fair Price
              </p>
              <p className="font-display text-3xl font-extrabold text-indigo-950">
                {formatINR(result.estimatedFairPrice)}
              </p>
            </div>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${confidenceBadgeClass}`}
            >
              Confidence: {result.confidence}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200">
              <p className="text-[11px] font-medium text-slate-500">Recommended range</p>
              <p className="text-sm font-bold text-slate-900">
                {formatINR(result.suggestedPriceMin)} – {formatINR(result.suggestedPriceMax)}
              </p>
            </div>
            <div className="rounded-xl bg-lime-50 p-2.5 border border-lime-200">
              <p className="text-[11px] font-medium text-lime-900">Quick-sale price</p>
              <p className="text-sm font-bold text-lime-950">
                {formatINR(result.quickSalePrice)}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-700">{result.explanation}</p>

          <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
            {result.disclaimer} You can always set any asking price you prefer.
          </p>

          {aiNote && (
            <div className="mt-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-950">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
                Gemini Price Guidance
              </p>
              <p className="leading-relaxed">{aiNote}</p>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUsePrice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-lime-300"
            >
              {applied ? <Check className="h-4 w-4" /> : null}
              {applied ? 'Applied to asking price' : 'Use this price'}
            </button>

            <button
              type="button"
              onClick={handleAskAiGuidance}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-50 disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Explain with AI
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
