# Spec — API de Carrinho com Cupons

Fonte: https://github.com/and-csv/teste-backend. Cada critério (`CA-xx`) tem pelo menos um teste com o mesmo id no nome.

## Contrato

`POST /cart/total` — `Content-Type: application/json`

```json
{ "items": [{ "sku": "CAFE-500G", "unit_price": "R$ 34,90", "quantity": 3 }], "coupon": "DEZ10" }
```

- `200` → `{ "subtotal_cents": int, "discount_cents": int, "total_cents": int }`
- erro → `{ "error": "mensagem" }` com status 400, 404 ou 422

## Cupons (em memória)

| Código  | Tipo       | Valor    | Mínimo    | Válido até (inclusive) |
| ------- | ---------- | -------- | --------- | ---------------------- |
| DEZ10   | percentual | 10%      | R$ 100,00 | 31/12/2030             |
| MENOS25 | fixo       | R$ 25,00 | R$ 150,00 | 31/12/2030             |
| BLACK50 | percentual | 50%      | —         | 30/11/2025             |

## Critérios de aceite

| Id    | Regra                                                                                                   | Status |
| ----- | ------------------------------------------------------------------------------------------------------- | ------ |
| CA-01 | Preço em texto BR (com/sem `R$`, ponto de milhar, vírgula decimal) vira centavos inteiros antes da conta | 200    |
| CA-02 | `subtotal = Σ unit_price × quantity`; `total = subtotal − discount`                                     | 200    |
| CA-03 | Exemplo do enunciado com `DEZ10` → `142150 / 14215 / 127935`                                            | 200    |
| CA-04 | Cupom percentual arredonda para baixo (10% de 12255 = 1225)                                             | 200    |
| CA-05 | Cupom fixo desconta o valor fixo                                                                        | 200    |
| CA-06 | Desconto nunca deixa o total negativo (limitado ao subtotal)                                           | 200    |
| CA-07 | Sem cupom (`coupon` ausente, `null` ou `""`) → desconto 0                                               | 200    |
| CA-08 | Subtotal abaixo do mínimo do cupom                                                                      | 422    |
| CA-09 | Cupom expirado                                                                                          | 422    |
| CA-10 | Cupom inexistente                                                                                       | 404    |
| CA-11 | `items` vazio/ausente/não-lista, `quantity` ≤ 0 ou não inteira, preço negativo ou em formato inválido   | 400    |
| CA-12 | Corpo que não é JSON válido ou não é objeto                                                             | 400    |

## Decisões (ambiguidades do enunciado)

- **Formato de preço aceito**: `^(R$ ?)?(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$`. Uma casa decimal vale dezena (`"8,9"` = 890). Mais de 2 casas, sinal, ponto decimal (`"8.90"`) ou número JSON → 400. `"0,00"` é aceito.
- **Ordem de validação**: itens (400) → cupom existe (404) → expirado (422) → mínimo (422).
- **Mínimo é inclusivo**: subtotal igual ao mínimo aplica o cupom.
- **Validade**: o cupom vale até 23:59:59.999 do último dia no horário de Brasília (UTC−3).
- **Código do cupom**: comparação exata (case-sensitive), sem normalização.
- **Relógio injetável** (`createApp({ now })`) para testar validade sem depender da data real.
