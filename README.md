# Caça ao Pôr do Sol

Jogo de caça em 3D que roda no navegador do celular. Arena online pra até 5 pessoas, sem conta e sem instalar.

- Mata-mata e Battle Royale, com robôs pra completar
- 6 aeronaves, loja de mísseis, missões, iscas, voz e rádio
- Mapas: Serra nevada, Serra no fim de tarde e Cidade maluca

## Como funciona o online

Cada celular fala direto com os outros por WebRTC (`js/rede.js`). A biblioteca Trystero usa retransmissores públicos só pra um achar o outro. Não tem servidor próprio nem banco de dados.

Como a ligação é direta, os aparelhos da mesma sala enxergam o endereço de internet uns dos outros. Jogue com quem você conhece.

## Créditos

- [three.js](https://threejs.org) (MIT)
- [Trystero](https://github.com/dmotz/trystero) (MIT, Dan Motzenbecker)
- Texturas de rocha, neve, metal e tecido: [Poly Haven](https://polyhaven.com) e [ambientCG](https://ambientcg.com) (CC0)
