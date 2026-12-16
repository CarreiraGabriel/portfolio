---
title: Planning Poker
kind: Estudo · aplicação em tempo real
summary: Salas de estimativa ágil em que cada pessoa vota pelo próprio navegador e todos veem o resultado ao mesmo tempo — um estudo de WebSockets com Socket.IO, do servidor à interface.
order: 2
year: "2026"
stack: [React, TypeScript, Vite, Tailwind CSS, Socket.IO, Node.js, Express]
role: Estudo pessoal — frontend e backend
links:
  live: https://planning-poker-frontend.vercel.app
  repos:
    - label: frontend
      url: https://github.com/CarreiraGabriel/planning-poker-frontend
    - label: backend
      url: https://github.com/CarreiraGabriel/planning-poker-backend
cover: ../../../assets/projects/planning-poker-room.png
coverAlt: Sala do Planning Poker com quatro participantes ao redor de uma mesa oval, votos revelados no centro, as cartas de 1 a 21 embaixo e o histórico de rodadas com a média de cada uma na lateral.
frame: browser
frameLabel: planning-poker-frontend.vercel.app
gallery:
  - src: ../../../assets/projects/planning-poker-home.png
    alt: Tela inicial do Planning Poker com campo de nome, botão para criar sala e campo para entrar em uma sala existente pelo código.
    caption: Tela inicial — criar uma sala ou entrar em uma existente pelo código.
---

## O problema

Planning Poker é uma técnica de estimativa em que o time vota em segredo e revela os votos ao mesmo tempo, para que ninguém seja influenciado pelo primeiro número dito em voz alta. A versão digital só funciona se todos estiverem vendo o mesmo estado da sala no mesmo instante — e esse era o objetivo do estudo: entender comunicação em tempo real na prática, com WebSockets.

## Como funciona

Quem cria a sala recebe um código curto e o compartilha com o time. Cada participante entra com o próprio nome e aparece ao redor de uma mesa oval. O anfitrião abre uma rodada com o título da tarefa (e, se quiser, o link do Jira ou do Linear); cada pessoa escolhe uma carta da sequência 1, 2, 3, 5, 8, 13, 21 ou `?`; a mesa mostra quem já votou sem mostrar o voto. Ao revelar, todas as cartas viram juntas, e a rodada vai para o histórico com a média calculada.

## Decisões

- **O servidor é a única fonte de verdade.** O backend em Node.js guarda as salas em memória e, a cada ação, envia o estado completo da sala (`room_update`) para todos os participantes dela. A interface só desenha o que recebe — não há estado divergente entre navegadores.
- **Eventos pequenos e explícitos.** O cliente emite `create_room`, `join_room`, `vote`, `reveal_votes` e `reset_round`; o servidor responde com `room_created` e `room_update`. Cada evento corresponde a uma ação do usuário, o que deixa o fluxo fácil de seguir.
- **Salas isoladas com o recurso de *rooms* do Socket.IO.** Cada atualização é transmitida só para quem está naquela sala, e quem fecha a aba é removido automaticamente ao desconectar.
- **TypeScript nos dois lados.** Usuário, rodada, votos e histórico têm tipos definidos no backend e reproduzidos na interface, o que ajudou a manter o formato dos eventos consistente.
- **Mesa desenhada com geometria simples.** A posição de cada participante é calculada por ângulo ao redor de uma elipse, então a mesa se reorganiza sozinha quando alguém entra ou sai.

## O que eu evoluiria

- **Persistência fora da memória.** Hoje as salas vivem na memória do processo: um reinício do servidor encerra as sessões, e não é possível rodar mais de uma instância. Guardar o estado no Redis e usar o adaptador Redis do Socket.IO resolveria os dois pontos.
- **Votos realmente secretos.** O estado enviado a cada participante inclui os votos da rodada; a interface apenas os esconde até a revelação. O próximo passo é o servidor omitir os valores até o momento de revelar.
- **Validação dos eventos no servidor**, para rejeitar dados malformados antes de alterar o estado da sala.
