import { describe, expect, it } from 'vitest';
import {
  PRICE_ESTIMATOR_CONFIG,
  estimateProductValue,
  roundToSensibleRupee,
} from './priceEstimator';
import type { ItemAgeBand, ListingCondition } from '../types';

describe('priceEstimator', () => {
  it('matches the README worked example for a ₹600 book in Good condition (6–12 months)', () => {
    const res = estimateProductValue({
      category: 'Books',
      productName: 'Engineering Mathematics textbook',
      originalPrice: 600,
      age: '6–12 months',
      condition: 'Good',
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.baseResaleValue).toBe(270);
    expect(res.estimatedFairPrice).toBe(270);
    expect(res.suggestedPriceMin).toBe(240);
    expect(res.suggestedPriceMax).toBe(300);
    expect(res.quickSalePrice).toBe(240);
    expect(res.methodVersion).toBe('demo-rule-v1');
    expect(res.disclaimer).toContain('Demo estimate');
  });

  it('calculates expected values across every condition multiplier', () => {
    const conditions: ListingCondition[] = ['Like New', 'Very Good', 'Good', 'Fair'];
    const expectedValues: Record<ListingCondition, number> = {
      'Like New': 750,
      'Very Good': 650,
      Good: 500,
      Fair: 350,
    };

    for (const condition of conditions) {
      const res = estimateProductValue({
        category: 'Electronics',
        productName: 'Wireless mouse',
        originalPrice: 1000,
        age: 'Under 6 months',
        condition,
      });
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.estimatedFairPrice).toBe(expectedValues[condition]);
        expect(res.estimatedFairPrice).toBe(
          roundToSensibleRupee(1000 * PRICE_ESTIMATOR_CONFIG.conditionMultipliers[condition])
        );
      }
    }
  });

  it('calculates expected values across every age band', () => {
    const ageBands: ItemAgeBand[] = [
      'Under 6 months',
      '6–12 months',
      '1–2 years',
      '2–3 years',
      'More than 3 years',
    ];
    const expectedValues: Record<ItemAgeBand, number> = {
      'Under 6 months': 500,
      '6–12 months': 450,
      '1–2 years': 400,
      '2–3 years': 330, // 1000 * 0.50 * 0.65 = 325 -> rounds to 330
      'More than 3 years': 250,
    };

    for (const age of ageBands) {
      const res = estimateProductValue({
        category: 'Study tools',
        productName: 'Scientific calculator',
        originalPrice: 1000,
        age,
        condition: 'Good',
      });
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.estimatedFairPrice).toBe(expectedValues[age]);
      }
    }
  });

  it('rejects missing, zero, negative, and malformed original prices', () => {
    const invalidPrices: Array<string | number | null | undefined> = [
      '',
      null,
      undefined,
      0,
      -150,
      '-100',
      'abc',
      '12.34.56',
      Number.NaN,
    ];

    for (const originalPrice of invalidPrices) {
      const res = estimateProductValue({
        category: 'Books',
        productName: 'Test Book',
        originalPrice,
        age: '6–12 months',
        condition: 'Good',
      });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errors.originalPrice).toBeTruthy();
      }
    }
  });

  it('rejects missing age, missing condition, and missing product name', () => {
    const missingAge = estimateProductValue({
      category: 'Books',
      productName: 'Physics Textbook',
      originalPrice: 500,
      age: '',
      condition: 'Good',
    });
    expect(missingAge.ok).toBe(false);
    if (!missingAge.ok) expect(missingAge.errors.age).toBeTruthy();

    const missingCondition = estimateProductValue({
      category: 'Books',
      productName: 'Physics Textbook',
      originalPrice: 500,
      age: '1–2 years',
      condition: '',
    });
    expect(missingCondition.ok).toBe(false);
    if (!missingCondition.ok) expect(missingCondition.errors.condition).toBeTruthy();

    const missingName = estimateProductValue({
      category: 'Books',
      productName: '   ',
      originalPrice: 500,
      age: '1–2 years',
      condition: 'Good',
    });
    expect(missingName.ok).toBe(false);
    if (!missingName.ok) expect(missingName.errors.productName).toBeTruthy();
  });

  it('handles damaged books without double-counting wear already reflected by condition', () => {
    // Highlighting in Good condition should NOT penalize below base value
    const highlightedGood = estimateProductValue({
      category: 'Books',
      productName: 'Engineering Maths',
      originalPrice: 600,
      age: '6–12 months',
      condition: 'Good',
      bookDetails: {
        editionStatus: 'current',
        courseDemand: 'normal',
        highlightedOrAnnotated: true,
        missingOrTornPages: false,
      },
    });
    expect(highlightedGood.ok).toBe(true);
    if (highlightedGood.ok) {
      expect(highlightedGood.estimatedFairPrice).toBe(270);
      expect(highlightedGood.explanation).toContain('already accounted for');
    }

    // Missing or torn pages in Good condition should lower the estimate significantly
    const tornGood = estimateProductValue({
      category: 'Books',
      productName: 'Engineering Maths',
      originalPrice: 600,
      age: '6–12 months',
      condition: 'Good',
      bookDetails: {
        editionStatus: 'current',
        courseDemand: 'normal',
        missingOrTornPages: true,
      },
    });
    expect(tornGood.ok).toBe(true);
    if (tornGood.ok) {
      expect(tornGood.estimatedFairPrice).toBeLessThan(270);
      expect(tornGood.estimatedFairPrice).toBe(220); // 270 * (1 - 0.18) = 221.4 -> 220
    }

    // Missing/torn pages in Fair condition uses smaller additional penalty so damage isn't double-counted harshly
    const tornFair = estimateProductValue({
      category: 'Books',
      productName: 'Engineering Maths',
      originalPrice: 600,
      age: '6–12 months',
      condition: 'Fair',
      bookDetails: {
        missingOrTornPages: true,
      },
    });
    expect(tornFair.ok).toBe(true);
    if (tornFair.ok) {
      // Base Fair = 600 * 0.35 * 0.90 = 189 (~190), * 0.92 = 173.88 -> 170
      expect(tornFair.estimatedFairPrice).toBe(170);
    }
  });

  it('applies electronics and furniture adjustments sensibly', () => {
    const weakBattery = estimateProductValue({
      category: 'Electronics',
      productName: 'USB-C Earphones',
      originalPrice: 1000,
      age: '1–2 years',
      condition: 'Very Good',
      electronicsDetails: {
        workingStatus: 'fully_working',
        batteryHealth: 'weak',
        accessoriesIncluded: 'none',
      },
    });
    expect(weakBattery.ok).toBe(true);
    if (weakBattery.ok) {
      // Base: 1000 * 0.65 * 0.80 = 520; -10% battery -5% no accessories = *0.85 = 442 -> 440
      expect(weakBattery.estimatedFairPrice).toBe(440);
      expect(weakBattery.confidence).toBe('High');
    }

    const furnitureMissingParts = estimateProductValue({
      category: 'Furniture',
      productName: 'Study table',
      originalPrice: 2000,
      age: '1–2 years',
      condition: 'Good',
      furnitureDetails: {
        stability: 'solid',
        completeness: 'missing_parts',
      },
    });
    expect(furnitureMissingParts.ok).toBe(true);
    if (furnitureMissingParts.ok) {
      // Base: 2000 * 0.50 * 0.80 = 800; -12% = 704 -> 700
      expect(furnitureMissingParts.estimatedFairPrice).toBe(700);
    }
  });
});
