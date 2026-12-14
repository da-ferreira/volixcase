const { parsePriceToCents } = require('../src/money');

describe('CA-01 conversão de preço em texto para centavos', () => {
  test.each([
    ['R$ 34,90', 3490],
    ['R$ 1.299,00', 129900],
    ['8,9', 890],
    ['R$1.299,00', 129900],
    ['1299,00', 129900],
    ['R$ 1.000.000,01', 100000001],
    ['10', 1000],
    ['0,05', 5],
    ['0,00', 0],
    ['  R$ 12,34  ', 1234],
  ])('%p → %p', (text, cents) => {
    expect(parsePriceToCents(text)).toBe(cents);
  });

  test.each([
    ['-10,00'],
    ['R$ -10,00'],
    ['8.90'],
    ['8,999'],
    ['1.29,00'],
    ['12.34.56'],
    ['abc'],
    [''],
    ['R$'],
    [',90'],
    [34.9],
    [null],
    [undefined],
  ])('%p é inválido → null', (text) => {
    expect(parsePriceToCents(text)).toBeNull();
  });
});
