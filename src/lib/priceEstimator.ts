import type {
  ItemAgeBand,
  ListingCategory,
  ListingCondition,
  PriceEstimateInputs,
} from '../types';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface PriceEstimatorConfig {
  methodVersion: string;
  disclaimer: string;
  conditionMultipliers: Record<ListingCondition, number>;
  ageMultipliers: Record<ItemAgeBand, number>;
  rangeSpreadRatio: number;
  quickSaleMultiplier: number;
  minFloorRatio: number;
  minAbsolutePrice: number;
  categoryAdjustments: {
    books: {
      olderEditionDelta: number;
      outdatedEditionDelta: number;
      highDemandDelta: number;
      lowDemandDelta: number;
      missingOrTornPagesDelta: number;
      missingOrTornPagesFairDelta: number;
    };
    electronics: {
      minorIssueDelta: number;
      notWorkingDelta: number;
      weakBatteryDelta: number;
      allAccessoriesDelta: number;
      noAccessoriesDelta: number;
      dentsOrCracksHighConditionDelta: number;
    };
    furniture: {
      minorWobbleHighConditionDelta: number;
      needsRepairDelta: number;
      missingPartsDelta: number;
    };
  };
}

/**
 * Single editable configuration object for all Product Value Predictor rules.
 * Adjust multipliers or category deltas here after collecting real campus sales.
 */
export const PRICE_ESTIMATOR_CONFIG: PriceEstimatorConfig = {
  methodVersion: 'demo-rule-v1',
  disclaimer: 'Demo estimate — based on item age and condition, not live market data.',
  conditionMultipliers: {
    'Like New': 0.75,
    'Very Good': 0.65,
    Good: 0.50,
    Fair: 0.35,
  },
  ageMultipliers: {
    'Under 6 months': 1.00,
    '6–12 months': 0.90,
    '1–2 years': 0.80,
    '2–3 years': 0.65,
    'More than 3 years': 0.50,
  },
  rangeSpreadRatio: 0.12,
  quickSaleMultiplier: 0.88,
  minFloorRatio: 0.12,
  minAbsolutePrice: 20,
  categoryAdjustments: {
    books: {
      olderEditionDelta: -0.08,
      outdatedEditionDelta: -0.15,
      highDemandDelta: 0.05,
      lowDemandDelta: -0.05,
      missingOrTornPagesDelta: -0.18,
      missingOrTornPagesFairDelta: -0.08,
    },
    electronics: {
      minorIssueDelta: -0.12,
      notWorkingDelta: -0.45,
      weakBatteryDelta: -0.10,
      allAccessoriesDelta: 0.05,
      noAccessoriesDelta: -0.05,
      dentsOrCracksHighConditionDelta: -0.08,
    },
    furniture: {
      minorWobbleHighConditionDelta: -0.08,
      needsRepairDelta: -0.22,
      missingPartsDelta: -0.12,
    },
  },
};

export interface EstimatorValidationErrors {
  productName?: string;
  originalPrice?: string;
  age?: string;
  condition?: string;
  category?: string;
}

export interface PriceEstimateResult {
  ok: true;
  methodVersion: string;
  disclaimer: string;
  baseResaleValue: number;
  estimatedFairPrice: number;
  suggestedPriceMin: number;
  suggestedPriceMax: number;
  quickSalePrice: number;
  confidence: ConfidenceLevel;
  explanation: string;
  adjustmentNotes: string[];
  inputs: PriceEstimateInputs;
}

export interface PriceEstimateFailure {
  ok: false;
  errors: EstimatorValidationErrors;
  message: string;
}

export type PriceEstimateResponse = PriceEstimateResult | PriceEstimateFailure;

export interface RawEstimateInput {
  category?: ListingCategory | string;
  productName?: string;
  originalPrice?: number | string | null;
  age?: ItemAgeBand | string | null;
  condition?: ListingCondition | string | null;
  bookDetails?: PriceEstimateInputs['bookDetails'];
  electronicsDetails?: PriceEstimateInputs['electronicsDetails'];
  furnitureDetails?: PriceEstimateInputs['furnitureDetails'];
}

/**
 * Round raw INR values to sensible whole-rupee increments for student listings.
 */
export function roundToSensibleRupee(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  if (value < 50) {
    return Math.max(10, Math.round(value / 5) * 5);
  }
  if (value < 2000) {
    return Math.round(value / 10) * 10;
  }
  return Math.round(value / 50) * 50;
}

function isValidCondition(val: unknown): val is ListingCondition {
  return (
    typeof val === 'string' &&
    Object.prototype.hasOwnProperty.call(PRICE_ESTIMATOR_CONFIG.conditionMultipliers, val)
  );
}

function isValidAge(val: unknown): val is ItemAgeBand {
  return (
    typeof val === 'string' &&
    Object.prototype.hasOwnProperty.call(PRICE_ESTIMATOR_CONFIG.ageMultipliers, val)
  );
}

/**
 * Parse and validate an original purchase price string or number.
 */
export function parseOriginalPrice(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const cleaned = raw.replace(/[₹,\s]/g, '').trim();
  if (!cleaned || !/^\d+(\.\d+)?$/.test(cleaned)) {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Deterministic Product Value Predictor used in both Sell an Item and Listing Details.
 */
export function estimateProductValue(
  raw: RawEstimateInput,
  config: PriceEstimatorConfig = PRICE_ESTIMATOR_CONFIG
): PriceEstimateResponse {
  const errors: EstimatorValidationErrors = {};

  const category = (raw.category ?? '').toString().trim();
  if (!category) {
    errors.category = 'Select a product category.';
  }

  const productName = (raw.productName ?? '').toString().trim();
  if (!productName) {
    errors.productName = 'Enter the product name so the estimate matches your item.';
  }

  const parsedPrice = parseOriginalPrice(raw.originalPrice);
  if (parsedPrice === null) {
    errors.originalPrice = 'Enter a valid original purchase price in ₹.';
  } else if (parsedPrice <= 0) {
    errors.originalPrice = 'Original purchase price must be greater than ₹0.';
  } else if (parsedPrice > 500000) {
    errors.originalPrice = 'Original purchase price looks too high for a campus item (max ₹5,00,000).';
  }

  if (!isValidAge(raw.age)) {
    errors.age = 'Select how long ago the item was purchased.';
  }

  if (!isValidCondition(raw.condition)) {
    errors.condition = 'Select the current item condition.';
  }

  if (Object.keys(errors).length > 0 || parsedPrice === null || !isValidAge(raw.age) || !isValidCondition(raw.condition)) {
    return {
      ok: false,
      errors,
      message: Object.values(errors)[0] ?? 'Please complete all required estimator fields.',
    };
  }

  const age = raw.age;
  const condition = raw.condition;
  const conditionMult = config.conditionMultipliers[condition];
  const ageMult = config.ageMultipliers[age];

  // Core transparent formula: original price × condition multiplier × age multiplier
  const rawBaseValue = parsedPrice * conditionMult * ageMult;
  const baseResaleValue = roundToSensibleRupee(rawBaseValue);

  let categoryDelta = 0;
  const adjustmentNotes: string[] = [];
  let extraDetailsProvided = 0;

  if (category === 'Books' || category === 'Notes') {
    const bd = raw.bookDetails;
    if (bd) {
      if (bd.editionStatus === 'older') {
        categoryDelta += config.categoryAdjustments.books.olderEditionDelta;
        adjustmentNotes.push('Older edition slightly lowers buyer demand (-8%).');
        extraDetailsProvided++;
      } else if (bd.editionStatus === 'outdated') {
        categoryDelta += config.categoryAdjustments.books.outdatedEditionDelta;
        adjustmentNotes.push('Outdated syllabus/edition reduces resale value (-15%).');
        extraDetailsProvided++;
      } else if (bd.editionStatus === 'current') {
        extraDetailsProvided++;
      }

      if (bd.courseDemand === 'high') {
        categoryDelta += config.categoryAdjustments.books.highDemandDelta;
        adjustmentNotes.push('High course demand supports a slightly stronger price (+5%).');
        extraDetailsProvided++;
      } else if (bd.courseDemand === 'low') {
        categoryDelta += config.categoryAdjustments.books.lowDemandDelta;
        adjustmentNotes.push('Lower course demand slightly softens the price (-5%).');
        extraDetailsProvided++;
      } else if (bd.courseDemand === 'normal') {
        extraDetailsProvided++;
      }

      if (bd.missingOrTornPages) {
        // Avoid full double-counting if seller already picked Fair condition
        const delta =
          condition === 'Fair'
            ? config.categoryAdjustments.books.missingOrTornPagesFairDelta
            : config.categoryAdjustments.books.missingOrTornPagesDelta;
        categoryDelta += delta;
        adjustmentNotes.push(
          condition === 'Fair'
            ? 'Missing or torn pages lower usability beyond general Fair wear (-8%).'
            : 'Missing or torn pages reduce textbook value significantly (-18%).'
        );
        extraDetailsProvided++;
      }

      if (bd.highlightedOrAnnotated) {
        // Never double-penalize highlighting/annotations already reflected by Good or Fair condition
        if (condition === 'Like New' || condition === 'Very Good') {
          adjustmentNotes.push(
            'Light notes/highlighting may make buyers compare against Good-condition copies.'
          );
        } else {
          adjustmentNotes.push(
            'Highlighting/annotations are already accounted for in the selected condition.'
          );
        }
        extraDetailsProvided++;
      }
    }
  } else if (category === 'Electronics' || category === 'Study tools') {
    const ed = raw.electronicsDetails;
    if (ed) {
      if (ed.workingStatus === 'not_working') {
        categoryDelta += config.categoryAdjustments.electronics.notWorkingDelta;
        adjustmentNotes.push('Non-working status heavily discounts value to repair/parts range (-45%).');
        extraDetailsProvided++;
      } else if (ed.workingStatus === 'minor_issue') {
        categoryDelta += config.categoryAdjustments.electronics.minorIssueDelta;
        adjustmentNotes.push('Minor functional issue lowers buyer confidence (-12%).');
        extraDetailsProvided++;
      } else if (ed.workingStatus === 'fully_working') {
        extraDetailsProvided++;
      }

      if (ed.batteryHealth === 'weak') {
        categoryDelta += config.categoryAdjustments.electronics.weakBatteryDelta;
        adjustmentNotes.push('Weak battery health reduces resale value (-10%).');
        extraDetailsProvided++;
      } else if (ed.batteryHealth) {
        extraDetailsProvided++;
      }

      if (ed.accessoriesIncluded === 'all') {
        categoryDelta += config.categoryAdjustments.electronics.allAccessoriesDelta;
        adjustmentNotes.push('Original box/accessories add a modest boost (+5%).');
        extraDetailsProvided++;
      } else if (ed.accessoriesIncluded === 'none') {
        categoryDelta += config.categoryAdjustments.electronics.noAccessoriesDelta;
        adjustmentNotes.push('Missing cable or accessories slightly reduces value (-5%).');
        extraDetailsProvided++;
      } else if (ed.accessoriesIncluded) {
        extraDetailsProvided++;
      }

      if (ed.visibleDamage === 'dents_or_cracks') {
        if (condition === 'Like New' || condition === 'Very Good') {
          categoryDelta += config.categoryAdjustments.electronics.dentsOrCracksHighConditionDelta;
          adjustmentNotes.push('Visible dents/cracks adjusted since condition was marked high (-8%).');
        } else {
          adjustmentNotes.push('Visible wear is already reflected in the selected condition.');
        }
        extraDetailsProvided++;
      } else if (ed.visibleDamage === 'minor_scratches') {
        adjustmentNotes.push('Minor scratches are already reflected in the selected condition.');
        extraDetailsProvided++;
      }
    }
  } else {
    const fd = raw.furnitureDetails;
    if (fd) {
      if (fd.stability === 'needs_repair') {
        categoryDelta += config.categoryAdjustments.furniture.needsRepairDelta;
        adjustmentNotes.push('Items needing repair sell at a steeper discount (-22%).');
        extraDetailsProvided++;
      } else if (fd.stability === 'minor_wobble') {
        if (condition === 'Like New' || condition === 'Very Good') {
          categoryDelta += config.categoryAdjustments.furniture.minorWobbleHighConditionDelta;
          adjustmentNotes.push('Minor wobble slightly reduces price relative to top condition (-8%).');
        } else {
          adjustmentNotes.push('Minor wear/wobble is already reflected in the selected condition.');
        }
        extraDetailsProvided++;
      } else if (fd.stability === 'solid') {
        extraDetailsProvided++;
      }

      if (fd.completeness === 'missing_parts') {
        categoryDelta += config.categoryAdjustments.furniture.missingPartsDelta;
        adjustmentNotes.push('Missing parts or hardware reduce usability (-12%).');
        extraDetailsProvided++;
      } else if (fd.completeness === 'complete') {
        extraDetailsProvided++;
      }

      if (fd.visibleWear) {
        adjustmentNotes.push('Surface wear is already reflected in the selected condition.');
        extraDetailsProvided++;
      }
    }
  }

  const effectiveFactor = Math.max(0.45, 1 + categoryDelta);
  const adjustedRaw = Math.max(
    config.minAbsolutePrice,
    parsedPrice * config.minFloorRatio,
    rawBaseValue * effectiveFactor
  );

  const estimatedFairPrice = roundToSensibleRupee(adjustedRaw);
  const suggestedPriceMin = Math.max(
    config.minAbsolutePrice,
    roundToSensibleRupee(estimatedFairPrice * (1 - config.rangeSpreadRatio))
  );
  const suggestedPriceMax = Math.max(
    suggestedPriceMin + 10,
    roundToSensibleRupee(estimatedFairPrice * (1 + config.rangeSpreadRatio))
  );
  const quickSalePrice = Math.max(
    config.minAbsolutePrice,
    roundToSensibleRupee(estimatedFairPrice * config.quickSaleMultiplier)
  );

  let confidence: ConfidenceLevel = 'Medium';
  if (extraDetailsProvided >= 2 && categoryDelta > -0.3) {
    confidence = 'High';
  } else if (extraDetailsProvided === 0 || categoryDelta <= -0.3) {
    confidence = 'Low';
  }

  const explanationParts = [
    `Based on an original price of ₹${parsedPrice.toLocaleString('en-IN')}, "${condition}" condition (${Math.round(conditionMult * 100)}%) and age "${age}" (${Math.round(ageMult * 100)}%), the base resale value is ₹${baseResaleValue.toLocaleString('en-IN')}.`,
  ];
  if (adjustmentNotes.length > 0) {
    explanationParts.push(adjustmentNotes.join(' '));
  }
  explanationParts.push(
    `For a faster campus sale, around ₹${quickSalePrice.toLocaleString('en-IN')} is typical.`
  );

  return {
    ok: true,
    methodVersion: config.methodVersion,
    disclaimer: config.disclaimer,
    baseResaleValue,
    estimatedFairPrice,
    suggestedPriceMin,
    suggestedPriceMax,
    quickSalePrice,
    confidence,
    explanation: explanationParts.join(' '),
    adjustmentNotes,
    inputs: {
      category,
      productName,
      originalPrice: parsedPrice,
      age,
      condition,
      bookDetails: raw.bookDetails,
      electronicsDetails: raw.electronicsDetails,
      furnitureDetails: raw.furnitureDetails,
    },
  };
}

/**
 * Helper to format INR cleanly.
 */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
