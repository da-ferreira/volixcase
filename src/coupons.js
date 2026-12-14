const COUPONS = new Map([
  ['DEZ10', { type: 'percent', value: 10, minimumCents: 10000, validUntil: '2030-12-31' }],
  ['MENOS25', { type: 'fixed', value: 2500, minimumCents: 15000, validUntil: '2030-12-31' }],
  ['BLACK50', { type: 'percent', value: 50, minimumCents: 0, validUntil: '2025-11-30' }],
]);

function isExpired(coupon, now) {
  return now > new Date(`${coupon.validUntil}T23:59:59.999-03:00`);
}

module.exports = { COUPONS, isExpired };
