import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createGame, GameState, playCard } from './src/lib/game/engine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SeatEntry {
  id: string;
  name: string;
  connected: boolean;
}

interface RoomState {
  code: string;
  seats: [SeatEntry | null, SeatEntry | null, SeatEntry | null, SeatEntry | null];
  game: GameState | null;
  started: boolean;
  clients: Map<string, Set<WebSocket>>;
  lastActiveAt: number;
}

const rooms = new Map<string, RoomState>();

const CODE_REGEX = /^[A-Z0-9]{6}$/;

function getOrCreateRoom(code: string): RoomState {
  let room = rooms.get(code);
  if (!room) {
    room = {
      code,
      seats: [null, null, null, null],
      game: null,
      started: false,
      clients: new Map(),
      lastActiveAt: Date.now(),
    };
    rooms.set(code, room);
  }
  room.lastActiveAt = Date.now();
  return room;
}

function buildRoomView(room: RoomState, viewerSeat: number) {
  return {
    you: viewerSeat,
    started: room.started,
    seats: room.seats.map((s) =>
      s ? { name: s.name, connected: s.connected } : null,
    ),
    game: room.game
      ? {
          phase: room.game.phase,
          settings: room.game.settings,
          turn: room.game.turn,
          trickNumber: room.game.trickNumber,
          dealTrump: room.game.dealTrump,
          trick: room.game.trick,
          result: room.game.result,
          teams: room.game.teams,
          players: room.game.players.map((p) => ({
            id: p.id,
            name: p.name,
            team: p.team,
            isBot: p.isBot,
            handCount: p.hand.length,
            wonCount: p.won.length,
            dawl: p.dawl ?? p.won.filter((c) => c.rank === '10').length,
            phit: p.phit ?? Math.floor(p.won.length / 4),
            hand: p.id === viewerSeat ? p.hand : [],
            won: [],
          })),
        }
      : null,
  };
}

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room: RoomState) {
  room.lastActiveAt = Date.now();
  room.seats.forEach((seat, seatIdx) => {
    if (!seat) return;
    const sockets = room.clients.get(seat.id);
    if (!sockets || sockets.size === 0) return;
    const msg = JSON.stringify({
      type: 'state',
      view: buildRoomView(room, seatIdx),
    });
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    }
  });
}

function findSeatIndex(room: RoomState, clientId: string): number {
  return room.seats.findIndex((s) => s !== null && s.id === clientId);
}

// Cleanup stale completely-empty rooms periodically
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const anyConnected = room.seats.some((s) => s?.connected);
    if (!anyConnected && now - room.lastActiveAt > 30 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    if (reqUrl.pathname !== '/ws/ten-table') {
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  });

  wss.on('connection', (ws: WebSocket, request: http.IncomingMessage) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    const code = (reqUrl.searchParams.get('code') || '').toUpperCase();
    const clientId = (reqUrl.searchParams.get('id') || '').trim();

    if (!CODE_REGEX.test(code) || !clientId || clientId.length > 64) {
      sendJson(ws, { type: 'error', reason: 'invalid' });
      ws.close();
      return;
    }

    const room = getOrCreateRoom(code);
    let seatIdx = findSeatIndex(room, clientId);

    if (seatIdx === -1) {
      if (room.started) {
        sendJson(ws, { type: 'error', reason: 'started' });
        ws.close();
        return;
      }
      const emptyIdx = room.seats.findIndex((s) => s === null);
      if (emptyIdx === -1) {
        sendJson(ws, { type: 'error', reason: 'full' });
        ws.close();
        return;
      }
      seatIdx = emptyIdx;
      room.seats[seatIdx] = {
        id: clientId,
        name: '',
        connected: true,
      };
    } else {
      room.seats[seatIdx]!.connected = true;
    }

    let clientSockets = room.clients.get(clientId);
    if (!clientSockets) {
      clientSockets = new Set();
      room.clients.set(clientId, clientSockets);
    }
    clientSockets.add(ws);

    sendJson(ws, { type: 'welcome', seat: seatIdx });
    broadcastRoom(room);

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      const currentSeatIdx = findSeatIndex(room, clientId);
      if (currentSeatIdx === -1) return;

      const type = msg.type;
      if (type === 'join') {
        if (room.started) return;
        const rawName = typeof msg.name === 'string' ? msg.name.trim().slice(0, 18) : '';
        if (!rawName) return;
        room.seats[currentSeatIdx]!.name = rawName;
        broadcastRoom(room);
      } else if (type === 'start') {
        if (room.started) return;
        const allReady = room.seats.every((s) => s !== null && s.name.trim().length > 0);
        if (!allReady) return;
        room.started = true;
        room.game = createGame({
          names: room.seats.map((s) => s!.name),
          bots: [false, false, false, false],
          trumpCalls: true,
        });
        broadcastRoom(room);
      } else if (type === 'play') {
        if (!room.started || !room.game) return;
        const cardId = typeof msg.cardId === 'string' ? msg.cardId : '';
        if (!cardId) return;
        const callTrump = Boolean(msg.callTrump);
        const trumpScope = msg.trumpScope === 'deal' ? 'deal' : 'trick';
        const nextGame = playCard(room.game, currentSeatIdx, cardId, {
          callTrump,
          trumpScope,
        });
        if (nextGame !== room.game) {
          room.game = nextGame;
          broadcastRoom(room);
        }
      } else if (type === 'restart') {
        if (!room.started || !room.game?.result) return;
        const allNamed = room.seats.every((s) => s !== null && s.name.trim().length > 0);
        if (!allNamed) return;
        room.game = createGame({
          names: room.seats.map((s) => s!.name),
          bots: [false, false, false, false],
          trumpCalls: true,
        });
        broadcastRoom(room);
      }
    });

    ws.on('close', () => {
      const sockets = room.clients.get(clientId);
      if (sockets) {
        sockets.delete(ws);
        if (sockets.size === 0) {
          room.clients.delete(clientId);
          const idx = findSeatIndex(room, clientId);
          if (idx !== -1) {
            if (!room.started) {
              room.seats[idx] = null;
            } else {
              room.seats[idx]!.connected = false;
            }
            broadcastRoom(room);
          }
        }
      }
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Dawlchuh server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
