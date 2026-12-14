const { calculateTotal, computeDiscount } = require('../src/cart');

const NOW = new Date('2026-06-01T12:00:00-03:00');
const item = (unit_price, quantity = 1) => ({ sku: 'X', unit_price, quantity });

describe('cálculo do carrinho', () => {
  test('CA-04 percentual arredonda para baixo (10% de 12255 = 1225)', () => {
    expect(computeDiscount({ type: 'percent', value: 10 }, 12255)).toBe(1225);
  });

  test('CA-06 desconto fixo maior que o subtotal fica limitado ao subtotal', () => {
    expect(computeDiscount({ type: 'fixed', value: 2500 }, 1000)).toBe(1000);
  });

  test('CA-04 via cupom DEZ10 com subtotal 122,55', () => {
    const result = calculateTotal({ items: [item('122,55')], coupon: 'DEZ10' }, NOW);
    expect(result).toEqual({ subtotal_cents: 12255, discount_cents: 1225, total_cents: 11030 });
  });

  test('CA-08 mínimo é inclusivo: subtotal exatamente R$ 100,00 aplica DEZ10', () => {
    const result = calculateTotal({ items: [item('R$ 100,00')], coupon: 'DEZ10' }, NOW);
    expect(result.discount_cents).toBe(1000);
  });

  test('CA-09 validade vale até o fim do último dia no horário de Brasília', () => {
    const body = { items: [item('R$ 200,00')], coupon: 'DEZ10' };
    expect(calculateTotal(body, new Date('2030-12-31T23:59:59-03:00')).discount_cents).toBe(2000);
    expect(() => calculateTotal(body, new Date('2031-01-01T00:00:00-03:00'))).toThrow(
      expect.objectContaining({ status: 422 }),
    );
  });

  test('CA-10 código do cupom é case-sensitive', () => {
    expect(() => calculateTotal({ items: [item('R$ 200,00')], coupon: 'dez10' }, NOW)).toThrow(
      expect.objectContaining({ status: 404 }),
    );
  });

  test('CA-10 nomes herdados de Object não são cupons', () => {
    expect(() => calculateTotal({ items: [item('R$ 200,00')], coupon: 'toString' }, NOW)).toThrow(
      expect.objectContaining({ status: 404 }),
    );
  });
});
