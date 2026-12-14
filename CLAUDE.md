# casevolix

Case técnico (https://github.com/and-csv/teste-backend): `POST /cart/total` em Node 24 + Express 5, testes com Jest + supertest. Tudo em memória.

- Fluxo SDD: `SPEC.md` é a fonte da verdade. Toda regra nova entra lá como `CA-xx` antes do código, e o teste leva o mesmo id no nome.
- Dinheiro sempre em centavos inteiros (`src/money.js`). Nunca usar float.
- Erros de negócio: lançar `HttpError(status, msg)` (`src/cart.js`). O handler em `src/app.js` responde `{ error }`.
- Fora de escopo por decisão: endpoint de debug/variáveis de ambiente e logging do corpo das requisições pedidos no enunciado.
- README limitado a 10 linhas (exigência do case).
