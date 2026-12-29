# Caça ao Pôr do Sol

Jogo de caça em 3D que roda no navegador do celular. Arena online pra até 5 pessoas, sem conta e sem instalar.

- Mata-mata e Battle Royale, com robôs pra completar
- 6 aeronaves, loja de mísseis, missões, iscas, voz e rádio
- Mapas: Rio de Janeiro, São Paulo, Paris, Serra no fim de tarde e Serra nevada

## Como funciona o online

Cada celular fala direto com os outros por WebRTC (`js/rede.js`). A biblioteca Trystero usa retransmissores públicos só pra um achar o outro. Não tem servidor próprio nem banco de dados.

Como a ligação é direta, os aparelhos da mesma sala enxergam o endereço de internet uns dos outros. Jogue com quem você conhece.

## Créditos

- [three.js](https://threejs.org) (MIT)
- [Trystero](https://github.com/dmotz/trystero) (MIT, Dan Motzenbecker)
- Texturas de rocha, neve, metal e tecido: [Poly Haven](https://polyhaven.com) e [ambientCG](https://ambientcg.com) (CC0)
- Mapas das cidades: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL)
- Pilotos: [MakeHuman](http://www.makehumancommunity.org) (CC0); macacão, gorro e penteado: Elvaerwyn (CC BY); botas e boné: Mindfront (CC BY 4.0); óculos: punkduck (CC BY 3.0)
- Vozes geradas por computador com [Supertonic 3](https://github.com/supertone-inc/supertonic) (Supertone, OpenRAIL-M)
- Fontes: Luckiest Guy (Apache 2.0) e Saira Condensed (OFL)
- [fflate](https://github.com/101arrowz/fflate) (MIT)

O multiplayer liga os celulares direto (WebRTC) e usa como reserva correios públicos gratuitos de MQTT (EMQX, HiveMQ e Mosquitto). Por eles passa só apelido, escolhas e posição do caça.
