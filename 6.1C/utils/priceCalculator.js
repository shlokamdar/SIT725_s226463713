function calculateDiscountedPrice(price, discountPercent) {
  if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
    throw new Error('price must be a non-negative number');
  }
  if (
    typeof discountPercent !== 'number' ||
    Number.isNaN(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  ) {
    throw new Error('discountPercent must be a number between 0 and 100');
  }

  const discounted = price - (price * discountPercent) / 100;
  return Math.round(discounted * 100) / 100;
}

module.exports = { calculateDiscountedPrice };
