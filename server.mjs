import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createGame,
  getPrivateView,
  getPublicView,
  applyAction,
  SIDES
} from "./public/game.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicRoot = join(root, "public");
const resourcesRoot = join(root, "resources");
const rooms = new Map();

function roomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

function json(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

async function body(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function notify(room) {
  room.version += 1;
  const waiters = room.waiters.splice(0);
  for (const waiter of waiters) waiter();
}

function privateRoomView(room, playerId) {
  const side = room.players.get(playerId);
  if (side === undefined) return null;
  return {
    code: room.code,
    playerId,
    side,
    version: room.version,
    game: side ? getPrivateView(room.game, side) : null,
    players: {
      fellowship: [...room.players.values()].includes(SIDES.FELLOWSHIP),
      sauron: [...room.players.values()].includes(SIDES.SAURON)
    }
  };
}

async function handleApi(req, res, url) {
  if (req.method === "POST" && url.pathname === "/api/rooms") {
    const code = roomCode();
    const playerId = crypto.randomUUID();
    const room = {
      code,
      version: 1,
      players: new Map([[playerId, null]]),
      game: createGame({ mode: "online" }),
      waiters: []
    };
    rooms.set(code, room);
    return json(res, 200, privateRoomView(room, playerId));
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/rooms\/[^/]+\/join$/)) {
    const code = url.pathname.split("/")[3]?.toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: "Room not found" });
    const data = await body(req);
    let playerId = data.playerId;
    if (playerId && room.players.has(playerId)) return json(res, 200, privateRoomView(room, playerId));
    if (room.players.size >= 2) return json(res, 409, { error: "Room is full" });
    playerId = crypto.randomUUID();
    room.players.set(playerId, null);
    notify(room);
    return json(res, 200, privateRoomView(room, playerId));
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/rooms\/[^/]+\/side$/)) {
    const code = url.pathname.split("/")[3]?.toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: "Room not found" });
    const data = await body(req);
    if (!room.players.has(data.playerId)) return json(res, 403, { error: "Unknown player" });
    if (![SIDES.FELLOWSHIP, SIDES.SAURON].includes(data.side)) return json(res, 400, { error: "Invalid side" });
    const currentSide = room.players.get(data.playerId);
    if (currentSide === data.side) return json(res, 200, privateRoomView(room, data.playerId));
    if (currentSide) return json(res, 409, { error: "Side is already locked" });
    if (room.game.status !== "setup") return json(res, 409, { error: "Game has already started" });
    for (const [otherPlayerId, side] of room.players.entries()) {
      if (otherPlayerId !== data.playerId && side === data.side) return json(res, 409, { error: "Side is occupied" });
    }
    room.players.set(data.playerId, data.side);
    notify(room);
    return json(res, 200, privateRoomView(room, data.playerId));
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/rooms\/[^/]+\/restart$/)) {
    const code = url.pathname.split("/")[3]?.toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: "Room not found" });
    const data = await body(req);
    if (!room.players.has(data.playerId)) return json(res, 403, { error: "Unknown player" });
    if (room.game.status !== "game_over") return json(res, 409, { error: "Game is not over" });
    room.game = createGame({ mode: "online" });
    notify(room);
    return json(res, 200, privateRoomView(room, data.playerId));
  }

  if (req.method === "GET" && url.pathname.match(/^\/api\/rooms\/[^/]+$/)) {
    const code = url.pathname.split("/")[3]?.toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: "Room not found" });
    const playerId = url.searchParams.get("playerId");
    const since = Number(url.searchParams.get("since") || 0);
    if (!room.players.has(playerId)) return json(res, 403, { error: "Unknown player" });
    if (since >= room.version) {
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 25000);
        room.waiters.push(() => {
          clearTimeout(timeout);
          resolve();
        });
      });
    }
    return json(res, 200, privateRoomView(room, playerId));
  }

  if (req.method === "POST" && url.pathname.match(/^\/api\/rooms\/[^/]+\/actions$/)) {
    const code = url.pathname.split("/")[3]?.toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: "Room not found" });
    const data = await body(req);
    const side = room.players.get(data.playerId);
    if (side === undefined) return json(res, 403, { error: "Unknown player" });
    if (!side) return json(res, 409, { error: "Choose a side first" });
    if (![...room.players.values()].includes(SIDES.FELLOWSHIP) || ![...room.players.values()].includes(SIDES.SAURON)) {
      return json(res, 409, { error: "Wait for both sides to be seated" });
    }
    const result = applyAction(room.game, side, data.action);
    if (!result.ok) return json(res, 400, result);
    notify(room);
    return json(res, 200, privateRoomView(room, data.playerId));
  }

  return false;
}

export { handleApi, privateRoomView, rooms };

async function serveStatic(req, res, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const staticRoot = requested.startsWith("/resources/") ? root : publicRoot;
  const fullPath = normalize(join(staticRoot, requested));
  const allowedRoot = requested.startsWith("/resources/") ? resourcesRoot : publicRoot;
  if (!fullPath.startsWith(allowedRoot)) return json(res, 403, { error: "Forbidden" });
  try {
    const data = await readFile(fullPath);
    const type = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".mjs": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".png": "image/png",
      ".webp": "image/webp"
    }[extname(fullPath)] || "application/octet-stream";
    res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
    res.end(data);
  } catch {
    json(res, 404, { error: "Not found" });
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === "GET" && url.pathname === "/healthz") {
      return json(res, 200, { status: "ok" });
    }
    if (url.pathname.startsWith("/api/")) {
      const handled = await handleApi(req, res, url);
      if (handled !== false) return;
    }
    await serveStatic(req, res, url);
  } catch (error) {
    json(res, 500, { error: error.message });
  }
});

const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || "0.0.0.0";
server.listen(port, host, () => {
  console.log(`LOTR Confrontation running at http://${host}:${port}`);
});
