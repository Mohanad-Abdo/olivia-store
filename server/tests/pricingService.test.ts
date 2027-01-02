import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeDiscountAmount,
  computeEligibleSubtotal,
  computeShippingFee,
  DEFAULT_SHIPPING_ZONES,
  isDiscountCurrentlyValid,
  type PricedCartItem,
} from '../src/services/pricingService.js';
import type { IDiscount } from '../src/models/Discount.js';
import type { IProduct } from '../src/models/Product.js';
import type { ISettings } from '../src/models/Settings.js';

const mockSettings = {
  intlShippingUsd: 28,
  shippingZones: DEFAULT_SHIPPING_ZONES,
} as unknown as ISettings;

const makeItem = (id: string, categoryId: string, lineTotal: number): PricedCartItem => ({
  product: {
    _id: id,
    categoryId,
  } as unknown as IProduct,
  lineTotal,
});

const makeDiscount = (overrides: Partial<IDiscount>): IDiscount =>
  ({
    isActive: true,
    usedCount: 0,
    scope: 'storewide',
    type: 'percentage',
    percentageValue: 10,
    valueEgp: 0,
    valueUsd: 0,
    targetCategoryIds: [],
    targetProductIds: [],
    ...overrides,
  }) as unknown as IDiscount;

describe('pricingService', () => {
  it('computes shipping fees by currency and governorate zone', () => {
    assert.equal(
      computeShippingFee({ governorate: 'القاهرة', currency: 'EGP', settings: mockSettings }),
      75
    );
    assert.equal(
      computeShippingFee({ governorate: 'أسوان', currency: 'EGP', settings: mockSettings }),
      85
    );
    assert.equal(
      computeShippingFee({ governorate: 'North Sinai', currency: 'EGP', settings: mockSettings }),
      105
    );
    assert.equal(
      computeShippingFee({ governorate: 'Dubai', currency: 'USD', settings: mockSettings }),
      28
    );
    assert.equal(
      computeShippingFee({ governorate: 'Unknown', currency: 'EGP', settings: mockSettings }),
      75
    );
  });

  it('validates discount active flag, date window, and usage limit', () => {
    const now = new Date('2027-01-02T12:00:00Z');
    assert.equal(isDiscountCurrentlyValid(makeDiscount({ isActive: false }), now), false);
    assert.equal(
      isDiscountCurrentlyValid(
        makeDiscount({ startsAt: new Date('2027-01-03T00:00:00Z') }),
        now
      ),
      false
    );
    assert.equal(
      isDiscountCurrentlyValid(
        makeDiscount({ endsAt: new Date('2027-01-01T23:59:59Z') }),
        now
      ),
      false
    );
    assert.equal(
      isDiscountCurrentlyValid(makeDiscount({ usageLimit: 5, usedCount: 5 }), now),
      false
    );
    assert.equal(
      isDiscountCurrentlyValid(
        makeDiscount({
          startsAt: new Date('2027-01-01T00:00:00Z'),
          endsAt: new Date('2027-01-10T00:00:00Z'),
          usageLimit: 10,
          usedCount: 4,
        }),
        now
      ),
      true
    );
  });

  it('computes eligible subtotal across storewide, category, and product scopes', () => {
    const items = [makeItem('p1', 'cat-honey', 500), makeItem('p2', 'cat-nuts', 300)];

    assert.equal(
      computeEligibleSubtotal(makeDiscount({ scope: 'storewide' }), items),
      800
    );
    assert.equal(
      computeEligibleSubtotal(
        makeDiscount({ scope: 'category', targetCategoryIds: ['cat-honey'] as never }),
        items
      ),
      500
    );
    assert.equal(
      computeEligibleSubtotal(
        makeDiscount({ scope: 'product', targetProductIds: ['p2'] as never }),
        items
      ),
      300
    );
  });

  it('calculates percentage and fixed discount amounts with safe clamping', () => {
    assert.equal(
      computeDiscountAmount(makeDiscount({ type: 'percentage', percentageValue: 15 }), 500, 'EGP'),
      75
    );
    assert.equal(
      computeDiscountAmount(makeDiscount({ type: 'percentage', percentageValue: 150 }), 200, 'USD'),
      200
    );
    assert.equal(
      computeDiscountAmount(makeDiscount({ type: 'fixed', valueEgp: 120, valueUsd: 5 }), 100, 'EGP'),
      100
    );
    assert.equal(
      computeDiscountAmount(makeDiscount({ type: 'fixed', valueEgp: 120, valueUsd: 5 }), 40, 'USD'),
      5
    );
  });
});
