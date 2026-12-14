const PRICE_PATTERN = /^(?:R\$\s?)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/;

function parsePriceToCents(text) {
  if (typeof text !== 'string') return null;
  const match = PRICE_PATTERN.exec(text.trim());
  if (!match) return null;
  const reais = Number(match[1].replaceAll('.', ''));
  // "8,9" significa R$ 8,90, não R$ 8,09
  const cents = Number((match[2] ?? '').padEnd(2, '0'));
  return reais * 100 + cents;
}

module.exports = { parsePriceToCents };
