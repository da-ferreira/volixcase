const request = require('supertest');
const { createApp } = require('../src/app');

const app = createApp({ now: () => new Date('2026-06-01T12:00:00-03:00') });
const post = (body) => request(app).post('/cart/total').send(body);
const item = (unit_price, quantity = 1) => ({ sku: 'X', unit_price, quantity });

describe('POST /cart/total', () => {
  test('CA-03 caso feliz do enunciado com DEZ10', async () => {
    const res = await post({
      items: [
        { sku: 'CAFE-500G', unit_price: 'R$ 34,90', quantity: 3 },
        { sku: 'MOEDOR-ELET', unit_price: 'R$ 1.299,00', quantity: 1 },
        { sku: 'FILTRO-103', unit_price: '8,9', quantity: 2 },
      ],
      coupon: 'DEZ10',
    });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ subtotal_cents: 142150, discount_cents: 14215, total_cents: 127935 });
  });

  test('CA-02 CA-05 cupom fixo MENOS25', async () => {
    const res = await post({ items: [item('R$ 50,00', 3)], coupon: 'MENOS25' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ subtotal_cents: 15000, discount_cents: 2500, total_cents: 12500 });
  });

  test.each([[undefined], [null], ['']])('CA-07 sem cupom (%p) → desconto 0', async (coupon) => {
    const res = await post({ items: [item('8,9', 2)], coupon });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ subtotal_cents: 1780, discount_cents: 0, total_cents: 1780 });
  });

  test('CA-09 cupom expirado BLACK50 → 422', async () => {
    const res = await post({ items: [item('R$ 10,00')], coupon: 'BLACK50' });
    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/expirado/);
  });

  test('CA-08 pedido abaixo do mínimo → 422', async () => {
    const res = await post({ items: [item('R$ 149,99')], coupon: 'MENOS25' });
    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/mínimo/);
  });

  test('CA-10 cupom inexistente → 404', async () => {
    const res = await post({ items: [item('R$ 10,00')], coupon: 'NAOEXISTE' });
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/não encontrado/);
  });

  test.each([
    ['items vazio', { items: [] }],
    ['items ausente', {}],
    ['items não é lista', { items: 'x' }],
    ['item não é objeto', { items: [null] }],
    ['quantity zero', { items: [item('10,00', 0)] }],
    ['quantity negativa', { items: [item('10,00', -1)] }],
    ['quantity fracionada', { items: [item('10,00', 1.5)] }],
    ['quantity em texto', { items: [item('10,00', '2')] }],
    ['preço negativo', { items: [item('-10,00')] }],
    ['preço em formato inválido', { items: [item('10.00')] }],
    ['preço numérico', { items: [item(10)] }],
    ['cupom não é texto', { items: [item('10,00')], coupon: 10 }],
  ])('CA-11 %s → 400', async (_, body) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  test('CA-11 inválido tem prioridade sobre cupom inexistente', async () => {
    const res = await post({ items: [], coupon: 'NAOEXISTE' });
    expect(res.status).toBe(400);
  });

  test('CA-12 JSON malformado → 400', async () => {
    const res = await request(app)
      .post('/cart/total')
      .set('Content-Type', 'application/json')
      .send('{"items": [');
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  test('CA-12 corpo JSON que não é objeto → 400', async () => {
    const res = await request(app)
      .post('/cart/total')
      .set('Content-Type', 'application/json')
      .send('[1,2]');
    expect(res.status).toBe(400);
  });

  test('CA-12 sem corpo → 400', async () => {
    const res = await request(app).post('/cart/total');
    expect(res.status).toBe(400);
  });
});
