const { parsePriceToCents } = require('./money');
const { COUPONS, isExpired } = require('./coupons');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const formatBrl = (cents) => `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;

function parseItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'items deve ser uma lista não vazia');
  }
  return items.map((item, index) => {
    if (item === null || typeof item !== 'object') {
      throw new HttpError(400, `items[${index}] deve ser um objeto`);
    }
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new HttpError(400, `items[${index}].quantity deve ser um inteiro maior que zero`);
    }
    const unitCents = parsePriceToCents(item.unit_price);
    if (unitCents === null) {
      throw new HttpError(400, `items[${index}].unit_price inválido: use o formato "R$ 1.299,00"`);
    }
    return { unitCents, quantity: item.quantity };
  });
}

function computeDiscount(coupon, subtotalCents) {
  const discount =
    coupon.type === 'percent' ? Math.floor((subtotalCents * coupon.value) / 100) : coupon.value;
  return Math.min(discount, subtotalCents);
}

function resolveDiscount(code, subtotalCents, now) {
  if (code === undefined || code === null || code === '') return 0;
  if (typeof code !== 'string') throw new HttpError(400, 'coupon deve ser texto');

  const coupon = COUPONS.get(code);
  if (!coupon) throw new HttpError(404, `cupom ${code} não encontrado`);
  if (isExpired(coupon, now)) throw new HttpError(422, `cupom ${code} expirado`);
  if (subtotalCents < coupon.minimumCents) {
    throw new HttpError(
      422,
      `cupom ${code} exige pedido mínimo de ${formatBrl(coupon.minimumCents)}; subtotal é ${formatBrl(subtotalCents)}`,
    );
  }
  return computeDiscount(coupon, subtotalCents);
}

function calculateTotal(body, now) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'corpo da requisição deve ser um objeto JSON');
  }
  const items = parseItems(body.items);
  const subtotal = items.reduce((sum, { unitCents, quantity }) => sum + unitCents * quantity, 0);
  const discount = resolveDiscount(body.coupon, subtotal, now);
  return { subtotal_cents: subtotal, discount_cents: discount, total_cents: subtotal - discount };
}

module.exports = { calculateTotal, computeDiscount, HttpError };
