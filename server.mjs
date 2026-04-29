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
  if (!side) return null;
  return {
    code: room.code,
    playerId,
    side,
    version: room.version,
    game: getPrivateView(room.game, side),
    players: {
      fellowship: [...room.players.values()].includes(SIDES.FELLOWSHIP),
      sauron: [...room.players.values()].includes(SIDES.SAURON)
    }
  };
}

async function handleApi(req, res, url) {
  if (req.method === "POST" && url.pathname === "/api/rooms") {
    const data = await body(req);
    const code = roomCode();
    const playerId = crypto.randomUUID();
    const room = {
      code,
      version: 1,
      players: new Map([[playerId, SIDES.FELLOWSHIP]]),
      game: createGame({ mode: "online", specialSelection: data.specialSelection }),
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
    if ([...room.players.values()].includes(SIDES.SAURON)) return json(res, 409, { error: "Room is full" });
    playerId = crypto.randomUUID();
    room.players.set(playerId, SIDES.SAURON);
    notify(room);
    return json(res, 200, privateRoomView(room, playerId));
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
    if (!side) return json(res, 403, { error: "Unknown player" });
    const result = applyAction(room.game, side, data.action);
    if (!result.ok) return json(res, 400, result);
    notify(room);
    return json(res, 200, privateRoomView(room, data.playerId));
  }

  return false;
}

async function serveStatic(req, res, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const fullPath = normalize(join(publicRoot, requested));
  if (!fullPath.startsWith(publicRoot)) return json(res, 403, { error: "Forbidden" });
  try {
    const data = await readFile(fullPath);
    const type = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".mjs": "text/javascript; charset=utf-8"
    }[extname(fullPath)] || "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(data);
  } catch {
    json(res, 404, { error: "Not found" });
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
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
server.listen(port, () => {
  console.log(`LOTR Confrontation running at http://localhost:${port}`);
});
