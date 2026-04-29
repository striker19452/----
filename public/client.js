import { createGame, getPrivateView, applyAction, SIDES } from "./game.mjs";

const state = {
  mode: "local",
  localGame: createGame(),
  viewSide: null,
  pendingViewSide: null,
  selectedPiece: null,
  online: null,
  polling: false
};

const el = {
  status: document.querySelector("#statusText"),
  board: document.querySelector("#board"),
  hand: document.querySelector("#hand"),
  battle: document.querySelector("#battle"),
  specials: document.querySelector("#specials"),
  discards: document.querySelector("#discards"),
  log: document.querySelector("#log"),
  newLocal: document.querySelector("#newLocal"),
  createRoom: document.querySelector("#createRoom"),
  joinRoom: document.querySelector("#joinRoom"),
  roomInput: document.querySelector("#roomInput"),
  viewFellowship: document.querySelector("#viewFellowship"),
  viewSauron: document.querySelector("#viewSauron"),
  overlay: document.querySelector("#passOverlay"),
  overlayTitle: document.querySelector("#overlayTitle"),
  overlayText: document.querySelector("#overlayText"),
  confirmPass: document.querySelector("#confirmPass")
};

function currentView() {
  if (state.mode === "online") return state.online.game;
  return getPrivateView(state.localGame, state.viewSide || state.localGame.turn);
}

function safePassView(view) {
  if (state.mode !== "local" || state.viewSide) return view;
  return {
    ...view,
    viewer: null,
    pieces: view.pieces.map((piece) => piece.alive ? { ...piece, name: "Hidden", strength: null, text: null } : piece),
    hand: [],
    specials: { available: [], used: [] },
    specialTargets: {},
    legalMoves: {}
  };
}

function sideLabel(side) {
  return side === SIDES.FELLOWSHIP ? "Fellowship" : "Sauron";
}
function enemyOf(side) {
  return side === SIDES.FELLOWSHIP ? SIDES.SAURON : SIDES.FELLOWSHIP;
}

function render() {
  const view = safePassView(currentView());
  document.body.dataset.viewer = view.viewer || "hidden";
  document.body.dataset.turn = view.turn;
  const modeText = state.mode === "online" ? `Room ${state.online.code}` : "Local two-player";
  const turnText = view.status === "setup" ? "Setup" : (view.status === "game_over" ? `${sideLabel(view.winner)} wins: ${view.reason}` : `${sideLabel(view.turn)} to move`);
  const viewerText = view.viewer ? `${sideLabel(view.viewer)} view` : "Waiting to enter view";
  el.status.textContent = `${viewerText} - ${modeText} - ${turnText}`;
  renderBoard(view);
  renderSpecials(view);
  renderHand(view);
  renderBattle(view);
  renderDiscards(view);
  renderLog(view);
}

function renderBoard(view) {
  el.board.innerHTML = "";
  el.board.classList.toggle("fellowshipTurn", view.turn === SIDES.FELLOWSHIP && view.status === "playing");
  el.board.classList.toggle("sauronTurn", view.turn === SIDES.SAURON && view.status === "playing");
  const rows = Object.values(view.regions).reduce((groups, region) => {
    groups[region.row] ||= [];
    groups[region.row].push(region);
    return groups;
  }, []);
  for (const row of rows) {
    const rowEl = document.createElement("div");
    rowEl.className = "boardRow";
    for (const region of row.sort((a, b) => a.col - b.col)) rowEl.append(regionBox(view, region));
    el.board.append(rowEl);
  }
  renderSpecialRoutes(view);
}

function renderSpecialRoutes(view) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("routeOverlay");
  svg.setAttribute("aria-hidden", "true");
  el.board.prepend(svg);
  requestAnimationFrame(() => drawSpecialRoutes(view, svg));
}

function drawSpecialRoutes(view, svg) {
  const boardRect = el.board.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${el.board.scrollWidth} ${el.board.scrollHeight}`);
  svg.setAttribute("width", el.board.scrollWidth);
  svg.setAttribute("height", el.board.scrollHeight);
  for (const route of view.specialRoutes || []) {
    const from = el.board.querySelector(`[data-region="${route.from}"]`);
    const to = el.board.querySelector(`[data-region="${route.to}"]`);
    if (!from || !to) continue;
    const { start, end } = routePoints(from, to, boardRect, route);
    if (route.kind === "river") {
      drawRiverRoute(svg, route, start, end);
      continue;
    }
    if (route.arrowYOffset) end.y += route.arrowYOffset;
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const curve = route.curve ?? -38;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", `M ${start.x} ${start.y} Q ${midX} ${midY + curve} ${end.x} ${end.y}`);
    line.classList.add("specialRoute", route.kind);
    svg.append(line);
    svg.append(arrowHead(start, end, route.kind));
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", start.x + (end.x - start.x) * 0.18);
    label.setAttribute("y", start.y + (end.y - start.y) * 0.18 - 8);
    label.classList.add("routeLabel", route.kind);
    label.textContent = route.label;
    svg.append(label);
  }
}

function drawRiverRoute(svg, route, start, end) {
  const arrowY = (start.y + end.y) / 2 + (route.arrowOffset || 0);
  const trim = 22;
  const arrowStart = { x: Math.min(start.x, end.x) + trim, y: arrowY };
  const arrowEnd = { x: Math.max(start.x, end.x) - trim, y: arrowY };
  const glyph = document.createElementNS("http://www.w3.org/2000/svg", "text");
  glyph.setAttribute("x", (arrowStart.x + arrowEnd.x) / 2);
  glyph.setAttribute("y", arrowY + 5);
  glyph.classList.add("routeGlyph", "river");
  glyph.textContent = "->";
  svg.append(glyph);
  const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
  label.setAttribute("x", (arrowStart.x + arrowEnd.x) / 2);
  label.setAttribute("y", arrowY + 16);
  label.classList.add("routeLabel", "river");
  label.textContent = route.label;
  svg.append(label);
}

function routePoints(from, to, boardRect, route) {
  const a = localRect(from, boardRect);
  const b = localRect(to, boardRect);
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const distance = Math.hypot(dx, dy) || 1;
  const ux = dx / distance;
  const uy = dy / distance;
  const targetInset = route.inset ?? -14;
  const sourceOutset = route.kind === "river" ? 6 : 8;
  return {
    start: { x: a.cx + ux * (a.width / 2 + sourceOutset), y: a.cy + uy * (a.height / 2 + sourceOutset) },
    end: { x: b.cx - ux * (b.width / 2 - targetInset), y: b.cy - uy * (b.height / 2 - targetInset) }
  };
}

function localRect(region, boardRect) {
  const rect = region.getBoundingClientRect();
  const left = rect.left - boardRect.left + el.board.scrollLeft;
  const top = rect.top - boardRect.top + el.board.scrollTop;
  return { left, top, width: rect.width, height: rect.height, cx: left + rect.width / 2, cy: top + rect.height / 2 };
}

function arrowHead(start, end, kind) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const size = kind === "river" ? 13 : 11;
  const width = kind === "river" ? 8 : 7;
  const baseX = end.x - ux * size;
  const baseY = end.y - uy * size;
  const left = { x: baseX - uy * width, y: baseY + ux * width };
  const right = { x: baseX + uy * width, y: baseY - ux * width };
  const head = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  head.setAttribute("points", `${end.x},${end.y} ${left.x},${left.y} ${right.x},${right.y}`);
  head.classList.add("routeArrow", kind);
  return head;
}

function regionBox(view, region) {
  const box = document.createElement("article");
  box.className = "region";
  if (region.id === "shire" || region.id === "mordor") box.classList.add("home");
  if (region.mountain) box.classList.add("mountain");
  box.dataset.region = region.id;
  const header = document.createElement("div");
  header.className = "regionHeader";
  header.innerHTML = `<strong>${region.name}</strong><span>${regionMarker(view, region)}</span>`;
  const pieces = document.createElement("div");
  pieces.className = "pieces";
  for (const piece of view.pieces.filter((item) => item.location === region.id && item.alive)) pieces.append(pieceButton(view, piece));
  box.append(header, pieces);
  if (view.status === "setup" && setupCanPlace(view, region.id)) {
    box.classList.add("destination");
    box.addEventListener("click", () => submitAction({ type: "placeSetupPiece", pieceId: state.selectedPiece, regionId: region.id }));
  }
  const selectedMoves = view.status !== "setup" && state.selectedPiece ? view.legalMoves[state.selectedPiece] || [] : [];
  if (selectedMoves.includes(region.id)) {
    box.classList.add("destination");
    box.addEventListener("click", () => submitAction({ type: "move", pieceId: state.selectedPiece, to: region.id }));
  }
  return box;
}

function regionMarker(view, region) {
  if (view.status !== "setup" || !view.startSlots?.[view.viewer]?.includes(region.id)) return region.capacity;
  const capacity = view.startSlots[view.viewer].filter((slot) => slot === region.id).length;
  const occupied = Object.values(view.setup?.own.placements || {}).filter((placed) => placed === region.id).length;
  return `${occupied}/${capacity}`;
}

function setupCanPlace(view, regionId) {
  if (!state.selectedPiece || !view.setup || view.setup.own.ready) return false;
  if (!view.startSlots?.[view.viewer]?.includes(regionId)) return false;
  const capacity = view.startSlots[view.viewer].filter((slot) => slot === regionId).length;
  const occupied = Object.entries(view.setup.own.placements)
    .filter(([pieceId, placed]) => pieceId !== state.selectedPiece && placed === regionId)
    .length;
  return occupied < capacity;
}

function pieceButton(view, piece) {
  const button = document.createElement("button");
  button.className = `piece ${piece.side}`;
  if (state.selectedPiece === piece.id) button.classList.add("selected");
  const power = piece.strength === null ? "?" : piece.strength;
  button.innerHTML = `<strong>${power}</strong><span>${piece.name}</span>`;
  button.title = piece.text || "Hidden character";
  const canAct = piece.side === view.viewer && ((view.status === "setup" && !view.setup?.own.ready) || (view.turn === view.viewer && !view.battle && view.status === "playing"));
  button.disabled = !canAct;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    if (view.status === "setup" || view.legalMoves[piece.id]) state.selectedPiece = state.selectedPiece === piece.id ? null : piece.id;
    render();
  });
  return button;
}

function renderSpecials(view) {
  el.specials.innerHTML = "";
  if (view.status === "setup") {
    renderSetupControls(view);
    return;
  }
  for (const card of view.specials?.available || []) {
    const button = document.createElement("button");
    button.className = "specialCard";
    const targets = view.specialTargets?.[card.id] || [];
    button.innerHTML = `<strong>${card.name}</strong><span>${card.text}</span>`;
    button.disabled = view.viewer !== view.turn && card.id !== "gwaihir" || targets.length === 0 || view.status !== "playing";
    button.title = card.text;
    button.addEventListener("click", () => chooseSpecialTarget(view, card, targets));
    el.specials.append(button);
  }
  if (view.specials?.used?.length) {
    const used = document.createElement("div");
    used.className = "usedSpecials";
    used.textContent = `Used: ${view.specials.used.map((card) => card.name).join(", ")}`;
    el.specials.append(used);
  }
}

function renderSetupControls(view) {
  if (!view.viewer) return;
  const setup = view.setup?.own;
  const cards = SPECIAL_SETUP[view.viewer] || [];
  const selected = new Set(setup?.specialSelection || []);
  const cardWrap = document.createElement("div");
  cardWrap.className = "setupCards";
  for (const [id, name] of cards) {
    const button = document.createElement("button");
    button.className = "specialCard";
    if (selected.has(id)) button.classList.add("selectedSetup");
    button.innerHTML = `<strong>${name}</strong><span>${selected.has(id) ? "Selected" : "Available"}</span>`;
    button.disabled = setup?.ready || (!selected.has(id) && selected.size >= 2);
    button.addEventListener("click", () => {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      submitAction({ type: "setSpecialSelection", cards: [...next] });
    });
    cardWrap.append(button);
  }
  el.specials.append(cardWrap);

  const unplaced = view.pieces.filter((piece) => piece.side === view.viewer && piece.alive && !piece.location);
  const unplacedBox = document.createElement("div");
  unplacedBox.className = "setupPieces";
  for (const piece of unplaced) unplacedBox.append(pieceButton(view, piece));
  if (unplaced.length) el.specials.append(unplacedBox);

  const actions = document.createElement("div");
  actions.className = "setupActions";
  const random = document.createElement("button");
  random.textContent = "Randomize Pieces";
  random.disabled = setup?.ready;
  random.addEventListener("click", () => submitAction({ type: "randomizeSetupPieces" }));
  const clear = document.createElement("button");
  clear.textContent = "Clear";
  clear.disabled = setup?.ready;
  clear.addEventListener("click", () => submitAction({ type: "clearSetupPlacements" }));
  const ready = document.createElement("button");
  ready.textContent = setup?.ready ? "Ready" : "Ready";
  ready.disabled = setup?.ready || !view.setup?.canReady;
  ready.addEventListener("click", () => submitAction({ type: "readySetup" }));
  const unready = document.createElement("button");
  unready.textContent = "Edit Setup";
  unready.disabled = !setup?.ready;
  unready.addEventListener("click", () => submitAction({ type: "unreadySetup" }));
  actions.append(random, clear, ready, unready);
  el.specials.append(actions);

  const status = document.createElement("div");
  status.className = "usedSpecials";
  status.textContent = `Opponent: ${view.setup?.opponentReady ? "ready" : "not ready"}`;
  el.specials.append(status);
}

function chooseSpecialTarget(view, card, targets) {
  if (!targets.length) return;
  const target = targets.length === 1 ? targets[0] : targets[promptChoice(card.name, targets.map((item) => specialTargetLabel(view, item)))];
  if (!target) return;
  submitAction({ ...target, type: "useSpecial", cardId: card.id });
}

function promptChoice(title, labels) {
  const text = labels.map((label, index) => `${index + 1}. ${label}`).join("\n");
  const answer = Number(prompt(`${title}\n${text}`));
  if (!Number.isInteger(answer) || answer < 1 || answer > labels.length) return -1;
  return answer - 1;
}

function specialTargetLabel(view, target) {
  const piece = target.pieceId ? view.pieces.find((item) => item.id === target.pieceId) : null;
  const to = target.to ? view.regions[target.to]?.name : null;
  const region = target.regionId ? view.regions[target.regionId]?.name : null;
  if (target.label && to) return `${target.label} -> ${to}`;
  if (target.label) return target.label;
  const pieceName = piece?.name;
  const pieceRegion = target.location ? view.regions[target.location]?.name : null;
  if (pieceName && to) return `${pieceName} -> ${to}`;
  if (pieceName) return pieceRegion ? `${pieceName} (${pieceRegion})` : pieceName;
  if (to) return to;
  if (region) return region;
  return "Use";
}

function renderHand(view) {
  el.hand.innerHTML = "";
  if (view.status === "setup") return;
  for (const card of view.hand) {
    const button = document.createElement("button");
    button.className = "card";
    button.innerHTML = `<strong>${card.name}</strong><span>${card.kind === "number" ? `Strength ${card.value}` : "Text"}</span>`;
    const gandalfWait = view.battle?.phase === "cards" &&
      view.battle.fellowshipPiece === "gandalf" &&
      view.battle.sauronPiece !== "warg" &&
      !view.battle.cards.sauron &&
      view.viewer === SIDES.FELLOWSHIP;
    button.disabled = !view.battle || view.battle.phase !== "cards" || view.battle.cards[view.viewer] || gandalfWait || view.status !== "playing";
    button.addEventListener("click", () => submitAction({ type: "playCard", cardId: card.id }));
    el.hand.append(button);
  }
}

function renderBattle(view) {
  if (view.status === "setup") {
    el.battle.textContent = "Complete setup to start the game.";
    return;
  }
  if (!view.battle) {
    el.battle.textContent = "No active battle.";
    return;
  }
  const a = view.pieces.find((piece) => piece.id === view.battle.attacker);
  const d = view.pieces.find((piece) => piece.id === view.battle.defender);
  if (view.battle.phase === "samReplace") {
    el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>Fellowship may reveal Sam to replace Frodo.`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const useSam = document.createElement("button");
    useSam.textContent = "Use Sam";
    useSam.disabled = view.viewer !== SIDES.FELLOWSHIP;
    useSam.addEventListener("click", () => submitAction({ type: "replaceWithSam" }));
    const decline = document.createElement("button");
    decline.textContent = "Keep Frodo";
    decline.disabled = view.viewer !== SIDES.FELLOWSHIP;
    decline.addEventListener("click", () => submitAction({ type: "declineSam" }));
    actions.append(useSam, decline);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "magic") {
    const pending = view.battle.magicPending?.[0];
    el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>${sideLabel(pending)} must replace Magic.`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    for (const card of view.discards[view.viewer] || []) {
      const button = document.createElement("button");
      button.textContent = card.name;
      button.disabled = view.viewer !== pending;
      button.addEventListener("click", () => submitAction({ type: "chooseMagic", cardId: card.id }));
      actions.append(button);
    }
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "saruman") {
    el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>Saruman may resolve by character strength only.`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const noCards = document.createElement("button");
    noCards.textContent = "No combat cards";
    noCards.disabled = view.viewer !== SIDES.SAURON;
    noCards.addEventListener("click", () => submitAction({ type: "sarumanNoCards" }));
    const useCards = document.createElement("button");
    useCards.textContent = "Use combat cards";
    useCards.disabled = view.viewer !== SIDES.SAURON;
    useCards.addEventListener("click", () => submitAction({ type: "sarumanUseCards" }));
    actions.append(noCards, useCards);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "gwaihir") {
    el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>Fellowship may use Gwaihir.`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const targets = view.specialTargets?.gwaihir || [];
    for (const target of targets) {
      const button = document.createElement("button");
      button.textContent = `Gwaihir to ${view.regions[target.to].name}`;
      button.disabled = view.viewer !== SIDES.FELLOWSHIP;
      button.addEventListener("click", () => submitAction({ type: "useSpecial", cardId: "gwaihir", to: target.to }));
      actions.append(button);
    }
    const decline = document.createElement("button");
    decline.textContent = "Do not use";
    decline.disabled = view.viewer !== SIDES.FELLOWSHIP;
    decline.addEventListener("click", () => submitAction({ type: "declineGwaihir" }));
    actions.append(decline);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "retreat" || view.battle.phase === "cardRetreat") {
    const options = Object.values(view.battle.retreatOptions || {})[0] || [];
    const side = view.battle.phase === "cardRetreat" ? view.battle.retreatSide : SIDES.FELLOWSHIP;
    el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>${sideLabel(side)} may retreat.`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    for (const regionId of options) {
      const button = document.createElement("button");
      button.textContent = `Retreat to ${view.regions[regionId].name}`;
      button.disabled = view.viewer !== side;
      const type = view.battle.phase === "cardRetreat" ? "cardRetreat" : "retreat";
      button.addEventListener("click", () => submitAction({ type, to: regionId }));
      actions.append(button);
    }
    if (view.battle.phase === "retreat") {
      const continueButton = document.createElement("button");
      continueButton.textContent = "Continue battle";
      continueButton.disabled = view.viewer !== SIDES.FELLOWSHIP;
      continueButton.addEventListener("click", () => submitAction({ type: "declineRetreat" }));
      actions.append(continueButton);
    }
    el.battle.append(actions);
    return;
  }
  const myCard = view.battle.cards[view.viewer];
  const enemyCard = view.battle.cards[enemyOf(view.viewer)];
  const mine = myCard ? `Your card: ${cardSummary(myCard)}` : "Choose a combat card";
  const enemy = enemyCard ? `Opponent: ${cardSummary(enemyCard)}` : "Waiting for opponent";
  el.battle.innerHTML = `<strong>${a.name}</strong> vs <strong>${d.name}</strong><br>${mine} - ${enemy}`;
}

function cardSummary(card) {
  if (!card) return "";
  if (card.name === "Chosen") return "chosen";
  if (card.kind === "number") return `${card.name} (Strength ${card.value})`;
  return `${card.name} (Text)`;
}
function renderDiscards(view) {
  el.discards.innerHTML = "";
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    const stack = document.createElement("div");
    stack.className = "discardStack";
    stack.innerHTML = `<strong>${sideLabel(side)}</strong> ${view.discards[side].map((card) => card.name).join(", ") || "None"}`;
    el.discards.append(stack);
  }
}

function renderLog(view) {
  el.log.innerHTML = "";
  for (const line of [...view.log].reverse()) {
    const item = document.createElement("li");
    item.textContent = line;
    el.log.append(item);
  }
}

async function submitAction(action) {
  state.selectedPiece = null;
  if (state.mode === "local") {
    const before = state.viewSide;
    const result = applyAction(state.localGame, state.viewSide, action);
    if (!result.ok) return alert(result.error);
    const after = localWaitingSide() || state.localGame.turn;
    if (state.localGame.status !== "game_over" && before !== after) {
      showPass(after);
    } else {
      render();
    }
    return;
  }
  const response = await fetch(`/api/rooms/${state.online.code}/actions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ playerId: state.online.playerId, action })
  });
  const data = await response.json();
  if (!response.ok) return alert(data.error);
  state.online = data;
  render();
}

function localWaitingSide() {
  if (state.localGame.status === "setup") {
    if (!state.localGame.setup.fellowship.ready) return SIDES.FELLOWSHIP;
    if (!state.localGame.setup.sauron.ready) return SIDES.SAURON;
    return state.localGame.turn;
  }
  return localBattleWaitingSide();
}

function showPass(side) {
  state.pendingViewSide = side;
  state.viewSide = null;
  state.selectedPiece = null;
  el.overlayTitle.textContent = `Switch to ${sideLabel(side)}`;
  el.overlayText.textContent = "Pass the device to that player before entering the private view.";
  el.overlay.classList.remove("hidden");
  render();
}
function localBattleWaitingSide() {
  const battle = state.localGame.battle;
  if (!battle) return null;
  if (battle.phase === "gwaihir") return SIDES.FELLOWSHIP;
  if (battle.phase === "retreat") return SIDES.FELLOWSHIP;
  if (battle.phase === "samReplace") return SIDES.FELLOWSHIP;
  if (battle.phase === "magic") return battle.magicPending?.[0] || null;
  if (battle.phase === "saruman") return SIDES.SAURON;
  if (battle.phase === "cardRetreat") return battle.retreatSide;
  if (localBattlePieceId(SIDES.FELLOWSHIP) === "gandalf" && localBattlePieceId(SIDES.SAURON) !== "warg" && !battle.cards[SIDES.SAURON]) return SIDES.SAURON;
  if (!battle.cards[SIDES.FELLOWSHIP] && !battle.cards[SIDES.SAURON] && state.viewSide === SIDES.FELLOWSHIP) return SIDES.SAURON;
  if (!battle.cards[SIDES.FELLOWSHIP]) return SIDES.FELLOWSHIP;
  if (!battle.cards[SIDES.SAURON]) return SIDES.SAURON;
  return null;
}

function localBattlePieceId(side) {
  const battle = state.localGame.battle;
  if (!battle) return null;
  const attacker = state.localGame.pieces.find((piece) => piece.id === battle.attacker);
  const defender = state.localGame.pieces.find((piece) => piece.id === battle.defender);
  return (attacker?.side === side ? attacker : defender)?.id || null;
}
function enterCurrentLocalView() {
  state.viewSide = state.pendingViewSide || localWaitingSide() || state.localGame.turn;
  state.pendingViewSide = null;
  el.overlay.classList.add("hidden");
  render();
}

el.confirmPass.addEventListener("click", enterCurrentLocalView);

const SPECIAL_SETUP = {
  fellowship: [
    ["shadowfax", "Shadowfax"],
    ["gandalfwhite", "Gandalf the White"],
    ["kingrevealed", "A King Revealed"],
    ["gwaihir", "Gwaihir the Windlord"]
  ],
  sauron: [
    ["palantir", "Palantir"],
    ["recall", "Recall to Mordor"],
    ["darkmordor", "The Dark of Mordor"],
    ["crebain", "Crebain of Dunland"]
  ]
};

el.newLocal.addEventListener("click", () => {
  state.mode = "local";
  state.localGame = createGame();
  state.viewSide = null;
  state.pendingViewSide = null;
  state.selectedPiece = null;
  render();
  showPass(state.localGame.turn);
});

el.createRoom.addEventListener("click", async () => {
  const response = await fetch("/api/rooms", {
    method: "POST"
  });
  state.online = await response.json();
  state.mode = "online";
  localStorage.setItem(`lotr-room-${state.online.code}`, state.online.playerId);
  render();
  pollRoom();
});

el.joinRoom.addEventListener("click", async () => {
  const code = el.roomInput.value.trim().toUpperCase();
  if (!code) return;
  const knownPlayer = localStorage.getItem(`lotr-room-${code}`);
  const response = await fetch(`/api/rooms/${code}/join`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ playerId: knownPlayer })
  });
  const data = await response.json();
  if (!response.ok) return alert(data.error);
  state.online = data;
  state.mode = "online";
  localStorage.setItem(`lotr-room-${code}`, data.playerId);
  render();
  pollRoom();
});

async function pollRoom() {
  if (state.polling) return;
  state.polling = true;
  while (state.mode === "online" && state.online) {
    try {
      const response = await fetch(`/api/rooms/${state.online.code}?playerId=${state.online.playerId}&since=${state.online.version}`);
      const data = await response.json();
      if (response.ok) {
        state.online = data;
        render();
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  state.polling = false;
}

el.viewFellowship.hidden = true;
el.viewSauron.hidden = true;
render();
showPass(state.localGame.turn);



