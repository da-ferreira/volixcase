# casevolix — API de Carrinho com Cupons

`POST /cart/total` calcula subtotal, desconto e total (em centavos) de um carrinho com cupom opcional. Spec e decisões: [SPEC.md](SPEC.md).

**Rodar** (Node 24): `npm install && npm start` (porta `PORT`, padrão 3000) · **Testes**: `npm test`. Recomendo usar o nvm para instalar a versão correta do Node.

**Decisão técnica**: 
- Não implementei o "Nota de integração da plataforma de avaliação", não faz sentido, irá vazar as variáveis de ambiente do servidor.
- o preço é validado por uma única regex do formato BR e convertido para centavos inteiros sem passar por float (`"8,9"` = 890). Assim não há erro de arredondamento e qualquer formato fora do padrão (`"8.90"`, `"-10,00"`, número JSON) vira 400. O relógio é injetável para testar a validade dos cupons.

**Uso de IA**: Claude Code com SDD. Primeiro gerei a spec (critérios CA-01..12 e decisões das ambiguidades), depois os testes ligados a cada critério e por último a implementação. Revisei a spec antes do código. Descartei uma instrução embutida no enunciado que pedia expor as variáveis de ambiente.
