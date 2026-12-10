const { expect } = require('chai');
const { calculateDiscountedPrice } = require('../utils/priceCalculator');

describe('calculateDiscountedPrice (calculation function)', () => {
  it('valid: applies a normal discount correctly', () => {
    const result = calculateDiscountedPrice(100, 20);
    expect(result).to.equal(80);
  });

  it('edge case: 0% discount returns the original price unchanged', () => {
    const result = calculateDiscountedPrice(50, 0);
    expect(result).to.equal(50);
  });

  it('edge case: 100% discount returns 0', () => {
    const result = calculateDiscountedPrice(45.5, 100);
    expect(result).to.equal(0);
  });

  it('invalid/error: throws when price is negative', () => {
    expect(() => calculateDiscountedPrice(-10, 20)).to.throw(
      'price must be a non-negative number'
    );
  });

  it('invalid/error: throws when discountPercent is above 100', () => {
    expect(() => calculateDiscountedPrice(100, 150)).to.throw(
      'discountPercent must be a number between 0 and 100'
    );
  });
});
