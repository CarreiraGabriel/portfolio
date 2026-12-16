---
title: Planning Poker
kind: Study · real-time application
summary: Agile estimation rooms where each person votes from their own browser and everyone sees the result at the same time — a WebSockets study with Socket.IO, from the server to the interface.
order: 2
year: "2026"
stack: [React, TypeScript, Vite, Tailwind CSS, Socket.IO, Node.js, Express]
role: Personal study — frontend and backend
links:
  live: https://planning-poker-frontend.vercel.app
  repos:
    - label: frontend
      url: https://github.com/CarreiraGabriel/planning-poker-frontend
    - label: backend
      url: https://github.com/CarreiraGabriel/planning-poker-backend
cover: ../../../assets/projects/planning-poker-room.png
coverAlt: Planning Poker room with four participants around an oval table, revealed votes in the center, the cards from 1 to 21 at the bottom and the round history with each round's average on the side.
frame: browser
frameLabel: planning-poker-frontend.vercel.app
gallery:
  - src: ../../../assets/projects/planning-poker-home.png
    alt: Planning Poker home screen with a name field, a button to create a room and a field to join an existing room by its code.
    caption: Home screen — create a room or join an existing one by its code.
---

## The problem

Planning Poker is an estimation technique in which the team votes in secret and reveals the votes at the same time, so nobody is anchored by the first number said out loud. The digital version only works if everyone sees the same room state at the same instant — and that was the goal of this study: understanding real-time communication in practice, with WebSockets.

## How it works

Whoever creates the room gets a short code and shares it with the team. Each participant joins with their own name and appears around an oval table. The host opens a round with the task title (and, optionally, a Jira or Linear link); each person picks a card from the sequence 1, 2, 3, 5, 8, 13, 21 or `?`; the table shows who has already voted without showing the vote. On reveal, all cards flip together, and the round goes to the history with its average.

## Decisions

- **The server is the single source of truth.** The Node.js backend keeps rooms in memory and, on every action, sends the full room state (`room_update`) to everyone in it. The interface only renders what it receives — browsers never drift apart.
- **Small, explicit events.** The client emits `create_room`, `join_room`, `vote`, `reveal_votes` and `reset_round`; the server answers with `room_created` and `room_update`. Each event maps to a user action, which keeps the flow easy to follow.
- **Isolated rooms with Socket.IO *rooms*.** Each update is broadcast only to the people in that room, and whoever closes the tab is removed automatically on disconnect.
- **TypeScript on both sides.** User, round, votes and history have types defined in the backend and mirrored in the interface, which helped keep the event payloads consistent.
- **A table drawn with simple geometry.** Each participant's position is calculated by angle around an ellipse, so the table rearranges itself when someone joins or leaves.

## What I'd improve

- **Persistence outside memory.** Rooms currently live in the process memory: a server restart ends every session, and it isn't possible to run more than one instance. Storing state in Redis and using the Socket.IO Redis adapter would solve both.
- **Truly secret votes.** The state sent to each participant includes the round's votes; the interface just hides them until the reveal. The next step is for the server to omit the values until reveal time.
- **Server-side event validation**, to reject malformed data before it changes the room state.
