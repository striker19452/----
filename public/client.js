import { createGame, getPrivateView, applyAction, SIDES } from "./game.mjs";
import {
  LANGUAGES,
  getLanguage,
  setLanguage,
  t,
  sideName,
  regionName,
  routeLabel,
  pieceName,
  pieceText,
  cardName,
  cardText,
  specialName,
  specialText
} from "./i18n.mjs";

const state = {
  mode: "local",
  localGame: createGame(),
  viewSide: null,
  pendingViewSide: null,
  selectedPiece: null,
  online: null,
  polling: false,
  dismissedResultGameId: null
};

const el = {
  status: document.querySelector("#statusText"),
  languageSelect: document.querySelector("#languageSelect"),
  board: document.querySelector("#board"),
  hand: document.querySelector("#hand"),
  battle: document.querySelector("#battle"),
  turnBanner: document.querySelector("#turnBanner"),
  specials: document.querySelector("#specials"),
  discards: document.querySelector("#discards"),
  log: document.querySelector("#log"),
  quickRefTitle: document.querySelector("#quickRefTitle"),
  quickRefBody: document.querySelector("#quickRefBody"),
  newLocal: document.querySelector("#newLocal"),
  createRoom: document.querySelector("#createRoom"),
  joinRoom: document.querySelector("#joinRoom"),
  roomInput: document.querySelector("#roomInput"),
  viewFellowship: document.querySelector("#viewFellowship"),
  viewSauron: document.querySelector("#viewSauron"),
  overlay: document.querySelector("#passOverlay"),
  overlayTitle: document.querySelector("#overlayTitle"),
  overlayText: document.querySelector("#overlayText"),
  confirmPass: document.querySelector("#confirmPass"),
  resultOverlay: document.querySelector("#resultOverlay"),
  resultTitle: document.querySelector("#resultTitle"),
  resultText: document.querySelector("#resultText"),
  restartGame: document.querySelector("#restartGame"),
  closeResult: document.querySelector("#closeResult")
};

function currentView() {
  if (state.mode === "online") {
    if (state.online.game) return state.online.game;
    return {
      status: "lobby",
      viewer: null,
      turn: null,
      regions: {},
      pieces: [],
      hand: [],
      setup: null,
      specials: { fellowship: { available: [], used: [], selected: [] }, sauron: { available: [], used: [], selected: [] } },
      specialTargets: {},
      discards: { fellowship: [], sauron: [] },
      battle: null,
      legalMoves: {},
      log: []
    };
  }
  return getPrivateView(state.localGame, state.viewSide || state.localGame.turn);
}

function safePassView(view) {
  if (state.mode !== "local" || state.viewSide) return view;
  return {
    ...view,
    viewer: null,
    pieces: view.pieces.map((piece) => piece.alive ? { ...piece, name: "Hidden", strength: null, text: null } : piece),
    hand: [],
    specials: { fellowship: { available: [], used: [], selected: [] }, sauron: { available: [], used: [], selected: [] } },
    specialTargets: {},
    legalMoves: {}
  };
}

function sideLabel(side) {
  return sideName(side);
}
function enemyOf(side) {
  return side === SIDES.FELLOWSHIP ? SIDES.SAURON : SIDES.FELLOWSHIP;
}

function render() {
  const view = safePassView(currentView());
  renderStaticText();
  document.body.dataset.viewer = view.viewer || "hidden";
  document.body.dataset.turn = view.turn;
  const modeText = state.mode === "online" ? `${t("room")} ${state.online.code}` : t("localMode");
  const turnText = statusText(view);
  const viewerText = onlineViewerText(view);
  el.status.textContent = `${viewerText} - ${modeText} - ${turnText}`;
  renderTurnBanner(view);
  if (view.status === "lobby") {
    renderLobby();
    return;
  }
  renderBoard(view);
  renderSpecials(view);
  renderHand(view);
  renderBattle(view);
  renderDiscards(view);
  renderLog(view);
  renderResultOverlay(view);
}

function renderStaticText() {
  el.newLocal.textContent = t("newLocal");
  el.createRoom.textContent = t("createRoom");
  el.roomInput.placeholder = t("roomPlaceholder");
  el.joinRoom.textContent = t("join");
  document.querySelector("#specialsTitle").textContent = t("specialCards");
  document.querySelector("#handTitle").textContent = t("combatCards");
  document.querySelector("#battleTitle").textContent = t("battle");
  document.querySelector("#discardsTitle").textContent = t("discards");
  document.querySelector("#logTitle").textContent = t("log");
  el.closeResult.textContent = t("viewBoard");
  renderQuickReference();
}

function renderQuickReference() {
  const reference = quickReferenceData()[getLanguage()] || quickReferenceData().zh;
  el.quickRefTitle.textContent = reference.title;
  el.quickRefBody.innerHTML = "";
  for (const section of reference.sections) {
    const group = document.createElement("section");
    const title = document.createElement("h3");
    title.textContent = section.title;
    const list = document.createElement("ul");
    for (const item of section.items) {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    }
    group.append(title, list);
    el.quickRefBody.append(group);
  }
}

function quickReferenceData() {
  return {
    zh: {
      title: "快速参考",
      sections: [
        { title: "游戏目标", items: ["索伦方：杀死佛罗多，或让三个索伦角色进入夏尔。", "护戒队：佛罗多进入魔多。", "不能移动的一方立即失败。"] },
        { title: "设置", items: ["魔多和夏尔各放置 4 个角色，其余起始地区各放置 1 个角色。", "双方各从 4 张特殊牌中挑选 2 张。"] },
        { title: "游戏顺序", items: ["索伦先行，双方轮流移动。"] },
        { title: "移动规则", items: ["通常只能向前移动一格。", "山脉地区不能横向移动。", "只有护戒队可以按箭头使用安度因河和摩瑞亚坑道。", "移动到有敌方角色的地区，则发生战斗。"] },
        { title: "战斗顺序", items: ["攻击方选择一个敌方角色，双方展示角色。", "结算角色能力，护戒队优先；特例：座狼。", "结算文字卡牌，索伦方优先。", "比较战力。", "消灭战力值低的角色；平手则同归于尽。", "若地区内仍有敌对双方，继续战斗至仅剩一方。"] },
        { title: "规则澄清", items: ["双方都出“魔法”时，索伦方先选择替换卡牌。", "索伦方在甘道夫面前出“魔法”时，必须展示选择的新卡牌，然后甘道夫再选择。"] }
      ]
    },
    en: {
      title: "Quick Reference",
      sections: [
        { title: "Objective", items: ["Sauron wins by defeating Frodo or moving three Sauron characters into the Shire.", "Fellowship wins when Frodo enters Mordor.", "A side that cannot move loses immediately."] },
        { title: "Setup", items: ["Place 4 characters in Mordor and the Shire; place 1 character in each other starting region.", "Each side chooses 2 of its 4 Special Cards."] },
        { title: "Turn Order", items: ["Sauron moves first, then players alternate turns."] },
        { title: "Movement", items: ["Normally move one region forward.", "No sideways movement in mountain regions.", "Only Fellowship may use the Anduin and Moria arrows.", "Entering a region with enemies starts a battle."] },
        { title: "Battle", items: ["Attacker chooses an enemy character, then both characters are revealed.", "Resolve character abilities, Fellowship first; Warg is the exception.", "Resolve Text Cards, Sauron first.", "Compare strengths.", "Defeat the lower strength character; ties defeat both.", "If enemies remain in the region, continue battles until only one side remains."] },
        { title: "Clarifications", items: ["If both sides play Magic, Sauron chooses the replacement first.", "If Sauron plays Magic against Gandalf, Sauron must reveal the replacement card before Gandalf chooses."] }
      ]
    }
  };
}

function renderTurnBanner(view) {
  const info = turnBannerState(view);
  el.turnBanner.className = `turnBanner ${info.kind} ${info.side || ""}`;
  el.turnBanner.innerHTML = `<strong>${info.title}</strong><span>${info.detail}</span>`;
}

function turnBannerState(view) {
  if (state.mode === "local" && !state.viewSide && state.pendingViewSide) {
    return {
      kind: "pass",
      side: state.pendingViewSide,
      title: t("passTitle", { side: sideLabel(state.pendingViewSide) }),
      detail: t("passText", { side: sideLabel(state.pendingViewSide) })
    };
  }
  if (view.status === "lobby") return { kind: "neutral", title: t("chooseSide"), detail: t("chooseSideBattle") };
  if (view.status === "setup") {
    if (!view.viewer) return { kind: "pass", title: t("waitingOpponent"), detail: t("hiddenCharacter") };
    if (view.setup?.own.ready) return { kind: "waiting", side: enemyOf(view.viewer), title: `${sideLabel(view.viewer)} ${t("readyState")}`, detail: t("waitingSetup", { side: sideLabel(enemyOf(view.viewer)) }) };
    return { kind: "active", side: view.viewer, title: `${sideLabel(view.viewer)} ${t("setup")}`, detail: t("setupDetail") };
  }
  if (view.status === "game_over") return { kind: "neutral", side: view.winner, title: `${sideLabel(view.winner)} ${t("victory")}`, detail: view.reason };
  if (view.battle?.phase === "cards") return battleCardsBannerState(view);
  const actor = view.battle ? battleActor(view) : view.turn;
  if (!actor) return { kind: "neutral", title: t("waitingOpponent"), detail: "" };
  const canAct = actor && actor === view.viewer;
  return {
    kind: canAct ? "active" : "waiting",
    side: actor,
    title: canAct ? t("yourTurnAction", { side: sideLabel(actor) }) : t("waitingAction", { side: sideLabel(actor) }),
    detail: view.battle ? battleActionDetail(view) : (canAct ? t("moveDetail") : t("noActionDetail"))
  };
}

function battleCardsBannerState(view) {
  const battle = view.battle;
  const viewer = view.viewer;
  const opponent = enemyOf(viewer);
  const gandalfWait = battle.fellowshipPiece === "gandalf" &&
    battle.sauronPiece !== "warg" &&
    viewer === SIDES.FELLOWSHIP &&
    !battle.cards[SIDES.SAURON];
  if (gandalfWait) {
    return {
      kind: "waiting",
      side: SIDES.SAURON,
      title: t("gandalfWaitTitle"),
      detail: t("gandalfWaitDetail")
    };
  }
  if (!battle.cards[viewer]) {
    return {
      kind: "active",
      side: viewer,
      title: t("chooseCardTitle", { side: sideLabel(viewer) }),
      detail: battle.cards[opponent] ? t("chooseCardAfterOpponent") : t("chooseCardBoth")
    };
  }
  if (!battle.cards[opponent]) {
    return {
      kind: "waiting",
      side: opponent,
      title: t("waitCardTitle", { side: sideLabel(opponent) }),
      detail: t("waitCardDetail")
    };
  }
  return { kind: "neutral", title: t("waitingOpponent"), detail: t("cardsChosen") };
}

function battleActor(view) {
  const battle = view.battle;
  if (!battle) return null;
  if (battle.phase === "targetChoice") {
    const attacker = view.pieces.find((piece) => piece.id === battle.attacker);
    return attacker?.side || null;
  }
  if (battle.phase === "gwaihir" || battle.phase === "retreat" || battle.phase === "samReplace" || battle.phase === "samBoost") return SIDES.FELLOWSHIP;
  if (battle.phase === "magic") return battle.magicPending?.[0] || null;
  if (battle.phase === "saruman") return SIDES.SAURON;
  if (battle.phase === "cardRetreat") return battle.retreatSide;
  if (battle.phase === "cards") {
    if (battle.fellowshipPiece === "gandalf" && battle.sauronPiece !== "warg" && !battle.cards.sauron) return SIDES.SAURON;
    if (!battle.cards[SIDES.FELLOWSHIP]) return SIDES.FELLOWSHIP;
    if (!battle.cards[SIDES.SAURON]) return SIDES.SAURON;
  }
  return null;
}

function battleActionDetail(view) {
  const phase = view.battle?.phase;
  if (phase === "cards") return t("cardsDetail");
  if (phase === "magic") return t("magicDetail");
  if (phase === "retreat" || phase === "cardRetreat") return t("retreatDetail");
  if (phase === "samReplace" || phase === "samBoost") return t("samDetail");
  if (phase === "saruman") return t("sarumanDetail");
  if (phase === "gwaihir") return t("gwaihirDetail");
  return "";
}

function statusText(view) {
  if (view.status === "lobby") return t("chooseSide");
  if (view.status === "setup") {
    if (state.mode === "online" && view.setup?.own.ready) return t("waitingSetup", { side: sideLabel(enemyOf(view.viewer)) });
    return t("setup");
  }
  if (view.status === "game_over") return `${sideLabel(view.winner)} ${t("victory")}: ${view.reason}`;
  if (state.mode === "online" && view.turn !== view.viewer) return t("waitingMove", { side: sideLabel(view.turn) });
  return t("toMove", { side: sideLabel(view.turn) });
}

function onlineViewerText(view) {
  if (state.mode !== "online") return view.viewer ? t("view", { side: sideLabel(view.viewer) }) : t("waitingOpponent");
  const side = state.online?.side ? t("yourSide", { side: sideLabel(state.online.side) }) : t("noSide");
  const f = state.online?.players?.fellowship ? t("seatedF") : t("emptyF");
  const s = state.online?.players?.sauron ? t("seatedS") : t("emptyS");
  return `${side} - ${f} - ${s}`;
}

function renderBoard(view) {
  el.board.innerHTML = "";
  el.board.classList.toggle("fellowshipTurn", view.turn === SIDES.FELLOWSHIP && view.status === "playing");
  el.board.classList.toggle("sauronTurn", view.turn === SIDES.SAURON && view.status === "playing");
  el.board.classList.toggle("palantirActive", view.pieces.some((piece) => piece.alive && piece.illuminated));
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

function renderLobby() {
  el.board.innerHTML = "";
  const box = document.createElement("section");
  box.className = "lobbyBox";
  box.innerHTML = `<h2>${t("chooseSideTitle")}</h2><p>${t("room")} ${state.online.code}</p>`;
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    const button = document.createElement("button");
    button.textContent = state.online.players?.[side] ? t("occupiedSide", { side: sideLabel(side) }) : t("chooseSideButton", { side: sideLabel(side) });
    button.disabled = Boolean(state.online.players?.[side]);
    button.addEventListener("click", () => chooseOnlineSide(side));
    box.append(button);
  }
  el.board.append(box);
  el.specials.innerHTML = "";
  el.hand.innerHTML = "";
  el.battle.textContent = t("chooseSideBattle");
  el.discards.innerHTML = "";
  el.log.innerHTML = "";
}

async function chooseOnlineSide(side) {
  const response = await fetch(`/api/rooms/${state.online.code}/side`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ playerId: state.online.playerId, side })
  });
  const data = await response.json();
  if (!response.ok) return alert(data.error);
  state.online = data;
  render();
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
    label.textContent = routeLabel(route.label);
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
  label.setAttribute("y", arrowY + 23);
  label.classList.add("routeLabel", "river");
  label.textContent = routeLabel(route.label);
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
  const regionPieces = view.pieces.filter((item) => item.location === region.id && item.alive);
  const palantirLit = regionPieces.some((piece) => piece.illuminated);
  if (region.id === "shire" || region.id === "mordor") box.classList.add("home");
  if (region.mountain) box.classList.add("mountain");
  if (palantirLit) box.classList.add("palantirLit");
  box.dataset.region = region.id;
  const header = document.createElement("div");
  header.className = "regionHeader";
  header.innerHTML = `<strong>${regionName(region)}</strong><span>${palantirLit ? "PAL" : regionMarker(view, region)}</span>`;
  const pieces = document.createElement("div");
  pieces.className = "pieces";
  for (const piece of regionPieces) pieces.append(pieceButton(view, piece));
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
  if (piece.illuminated) button.classList.add("illuminated");
  if (piece.crebainMarked) button.classList.add("crebainMarked");
  const power = piece.strength === null ? "?" : piece.strength;
  button.innerHTML = `<strong>${power}</strong><span>${pieceName(piece)}</span>`;
  button.title = `${piece.illuminated ? t("palantirIlluminated") : ""}${piece.crebainMarked ? t("crebainMarked") : ""}${pieceText(piece)}`;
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
  el.specials.classList.toggle("waitingArea", view.status === "playing" && view.turn !== view.viewer && !view.battle);
  if (view.status === "setup") {
    renderSetupControls(view);
    return;
  }
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    const group = document.createElement("div");
    group.className = "specialGroup";
    group.innerHTML = `<strong>${sideLabel(side)}</strong>`;
    for (const card of view.specials?.[side]?.available || []) {
      const button = document.createElement("button");
      button.className = "specialCard";
      const targets = side === view.viewer ? view.specialTargets?.[card.id] || [] : [];
      button.innerHTML = `<strong>${specialName(card)}</strong><span>${specialText(card)}</span>`;
      button.disabled = side !== view.viewer || (view.viewer !== view.turn && card.id !== "gwaihir") || targets.length === 0 || view.status !== "playing";
      button.title = specialText(card);
      button.addEventListener("click", () => chooseSpecialTarget(view, card, targets));
      group.append(button);
    }
    const usedCards = view.specials?.[side]?.used || [];
    if (usedCards.length) {
      const used = document.createElement("div");
      used.className = "usedSpecials";
      used.textContent = t("used", { cards: usedCards.map((card) => specialName(card)).join(", ") });
      group.append(used);
    }
    el.specials.append(group);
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
    button.innerHTML = `<strong>${specialName({ id, name })}</strong><span>${selected.has(id) ? t("selected") : t("available")}</span>`;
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
  random.textContent = t("randomize");
  random.disabled = setup?.ready;
  random.addEventListener("click", () => submitAction({ type: "randomizeSetupPieces" }));
  const clear = document.createElement("button");
  clear.textContent = t("clear");
  clear.disabled = setup?.ready;
  clear.addEventListener("click", () => submitAction({ type: "clearSetupPlacements" }));
  const ready = document.createElement("button");
  ready.textContent = t("ready");
  ready.disabled = setup?.ready || !view.setup?.canReady;
  ready.addEventListener("click", () => submitAction({ type: "readySetup" }));
  const unready = document.createElement("button");
  unready.textContent = t("editSetup");
  unready.disabled = !setup?.ready;
  unready.addEventListener("click", () => submitAction({ type: "unreadySetup" }));
  actions.append(random, clear, ready, unready);
  el.specials.append(actions);

  const publicCards = document.createElement("div");
  publicCards.className = "specialGroup";
  const other = enemyOf(view.viewer);
  const ownSelected = view.specials?.[view.viewer]?.selected || [];
  const enemySelected = view.specials?.[other]?.selected || [];
  publicCards.innerHTML = `<strong>${t("publicSpecials")}</strong>`;
  const own = document.createElement("div");
  own.className = "usedSpecials";
  own.textContent = `${sideLabel(view.viewer)}: ${ownSelected.map((card) => specialName(card)).join(", ") || t("none")}`;
  const enemy = document.createElement("div");
  enemy.className = "usedSpecials";
  enemy.textContent = `${sideLabel(other)}: ${enemySelected.map((card) => specialName(card)).join(", ") || t("none")}`;
  publicCards.append(own, enemy);
  el.specials.append(publicCards);

  const status = document.createElement("div");
  status.className = "usedSpecials";
  status.textContent = `${t("opponent")}: ${view.setup?.opponentReady ? t("readyState") : t("notReady")}`;
  el.specials.append(status);
}

function chooseSpecialTarget(view, card, targets) {
  if (!targets.length) return;
  const target = targets.length === 1 ? targets[0] : targets[promptChoice(specialName(card), targets.map((item) => specialTargetLabel(view, item)))];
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
  const to = target.to ? regionName(view.regions[target.to]) : null;
  const region = target.regionId ? regionName(view.regions[target.regionId]) : null;
  const hiddenLabel = target.location ? `${regionName(view.regions[target.location])} #${target.index || 1}` : target.label;
  if (target.label && to) return `${hiddenLabel} -> ${to}`;
  if (target.label) return hiddenLabel;
  const name = piece ? pieceName(piece) : null;
  const pieceRegion = target.location ? regionName(view.regions[target.location]) : null;
  if (name && to) return `${name} -> ${to}`;
  if (name) return pieceRegion ? `${name} (${pieceRegion})` : name;
  if (to) return to;
  if (region) return region;
  return t("use");
}

function renderHand(view) {
  el.hand.innerHTML = "";
  el.hand.classList.toggle("waitingArea", view.status === "playing" && view.turn !== view.viewer && !view.battle);
  if (view.status === "setup") return;
  for (const card of view.hand) {
    const button = document.createElement("button");
    button.className = "card";
    button.innerHTML = `<strong>${cardName(card)}</strong><span>${card.kind === "number" ? t("strength", { value: card.value }) : t("text")}</span>`;
    button.title = cardText(card);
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
  if (view.status === "game_over") {
    const winner = sideLabel(view.winner);
    el.battle.innerHTML = `<strong>${winner} ${t("victory")}</strong><br>${view.reason}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const restart = document.createElement("button");
    restart.className = "primary";
    restart.textContent = state.mode === "online" ? t("restartRoom") : t("newLocalGame");
    restart.addEventListener("click", restartCurrentGame);
    const showResult = document.createElement("button");
    showResult.textContent = t("showResult");
    showResult.addEventListener("click", () => {
      state.dismissedResultGameId = null;
      render();
    });
    actions.append(restart, showResult);
    el.battle.append(actions);
    return;
  }
  if (view.status === "setup") {
    el.battle.textContent = t("setupBattle");
    return;
  }
  if (!view.battle) {
    el.battle.textContent = t("noBattle");
    return;
  }
  if (view.battle.phase === "targetChoice") {
    const attacker = view.pieces.find((piece) => piece.id === view.battle.attacker);
    el.battle.innerHTML = `<strong>${pieceName(attacker)}</strong><br>${t("chooseBattleTarget")}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    for (const pieceId of view.battle.targetOptions?.revealed || []) {
      const piece = view.pieces.find((item) => item.id === pieceId);
      const button = document.createElement("button");
      button.textContent = t("attackRevealed", { piece: pieceName(piece) });
      button.disabled = view.viewer !== attacker?.side;
      button.addEventListener("click", () => submitAction({ type: "chooseBattleTarget", target: { type: "revealed", pieceId } }));
      actions.append(button);
    }
    if (view.battle.targetOptions?.hidden) {
      const button = document.createElement("button");
      button.textContent = t("attackHiddenRandom", { count: view.battle.targetOptions.hidden });
      button.disabled = view.viewer !== attacker?.side;
      button.addEventListener("click", () => submitAction({ type: "chooseBattleTarget", target: { type: "hidden" } }));
      actions.append(button);
    }
    el.battle.append(actions);
    return;
  }
  const a = view.pieces.find((piece) => piece.id === view.battle.attacker);
  const d = view.pieces.find((piece) => piece.id === view.battle.defender);
  if (view.battle.phase === "samReplace") {
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("samPrompt")}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const useSam = document.createElement("button");
    useSam.textContent = t("useSam");
    useSam.disabled = view.viewer !== SIDES.FELLOWSHIP;
    useSam.addEventListener("click", () => submitAction({ type: "replaceWithSam" }));
    const decline = document.createElement("button");
    decline.textContent = t("keepFrodo");
    decline.disabled = view.viewer !== SIDES.FELLOWSHIP;
    decline.addEventListener("click", () => submitAction({ type: "declineSam" }));
    actions.append(useSam, decline);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "samBoost") {
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("samBoostPrompt")}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const reveal = document.createElement("button");
    reveal.textContent = t("revealFrodo");
    reveal.disabled = view.viewer !== SIDES.FELLOWSHIP;
    reveal.addEventListener("click", () => submitAction({ type: "revealFrodoForSam" }));
    const decline = document.createElement("button");
    decline.textContent = t("doNotReveal");
    decline.disabled = view.viewer !== SIDES.FELLOWSHIP;
    decline.addEventListener("click", () => submitAction({ type: "declineSamBoost" }));
    actions.append(reveal, decline);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "magic") {
    const pending = view.battle.magicPending?.[0];
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("mustReplaceMagic", { side: sideLabel(pending) })}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    for (const card of view.discards[view.viewer] || []) {
      const button = document.createElement("button");
      button.textContent = cardName(card);
      button.title = cardText(card);
      button.disabled = view.viewer !== pending;
      button.addEventListener("click", () => submitAction({ type: "chooseMagic", cardId: card.id }));
      actions.append(button);
    }
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "saruman") {
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("sarumanNoCardsPrompt")}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const noCards = document.createElement("button");
    noCards.textContent = t("noCombatCards");
    noCards.disabled = view.viewer !== SIDES.SAURON;
    noCards.addEventListener("click", () => submitAction({ type: "sarumanNoCards" }));
    const useCards = document.createElement("button");
    useCards.textContent = t("useCombatCards");
    useCards.disabled = view.viewer !== SIDES.SAURON;
    useCards.addEventListener("click", () => submitAction({ type: "sarumanUseCards" }));
    actions.append(noCards, useCards);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "gwaihir") {
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("gwaihirPrompt")}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    const targets = view.specialTargets?.gwaihir || [];
    for (const target of targets) {
      const button = document.createElement("button");
      button.textContent = t("gwaihirTo", { region: regionName(view.regions[target.to]) });
      button.disabled = view.viewer !== SIDES.FELLOWSHIP;
      button.addEventListener("click", () => submitAction({ type: "useSpecial", cardId: "gwaihir", to: target.to }));
      actions.append(button);
    }
    const decline = document.createElement("button");
    decline.textContent = t("doNotUse");
    decline.disabled = view.viewer !== SIDES.FELLOWSHIP;
    decline.addEventListener("click", () => submitAction({ type: "declineGwaihir" }));
    actions.append(decline);
    el.battle.append(actions);
    return;
  }
  if (view.battle.phase === "retreat" || view.battle.phase === "cardRetreat") {
    const options = Object.values(view.battle.retreatOptions || {})[0] || [];
    const side = view.battle.phase === "cardRetreat" ? view.battle.retreatSide : SIDES.FELLOWSHIP;
    el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${t("mayRetreat", { side: sideLabel(side) })}`;
    const actions = document.createElement("div");
    actions.className = "battleActions";
    for (const regionId of options) {
      const button = document.createElement("button");
      button.textContent = t("retreatTo", { region: regionName(view.regions[regionId]) });
      button.disabled = view.viewer !== side;
      const type = view.battle.phase === "cardRetreat" ? "cardRetreat" : "retreat";
      button.addEventListener("click", () => submitAction({ type, to: regionId }));
      actions.append(button);
    }
    if (view.battle.phase === "retreat") {
      const continueButton = document.createElement("button");
      continueButton.textContent = t("continueBattle");
      continueButton.disabled = view.viewer !== SIDES.FELLOWSHIP;
      continueButton.addEventListener("click", () => submitAction({ type: "declineRetreat" }));
      actions.append(continueButton);
    }
    el.battle.append(actions);
    return;
  }
  const myCard = view.battle.cards[view.viewer];
  const enemyCard = view.battle.cards[enemyOf(view.viewer)];
  const mine = myCard ? t("yourCard", { card: cardSummary(myCard) }) : t("chooseCombatCard");
  const enemy = enemyCard ? t("opponentCard", { card: cardSummary(enemyCard) }) : t("waitingOpponent");
  el.battle.innerHTML = `<strong>${pieceName(a)}</strong> vs <strong>${pieceName(d)}</strong><br>${mine} - ${enemy}`;
}

function cardSummary(card) {
  if (!card) return "";
  if (card.name === "Chosen") return t("chosen");
  if (card.kind === "number") return `${cardName(card)} (${t("strength", { value: card.value })})`;
  return `${cardName(card)} (${t("text")})`;
}
function renderDiscards(view) {
  el.discards.innerHTML = "";
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    const stack = document.createElement("div");
    stack.className = "discardStack";
    stack.innerHTML = `<strong>${sideLabel(side)}</strong> ${view.discards[side].map((card) => cardName(card)).join(", ") || t("none")}`;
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

function renderResultOverlay(view) {
  if (view.status !== "game_over" || state.dismissedResultGameId === view.id) {
    el.resultOverlay.classList.add("hidden");
    return;
  }
  const winner = sideLabel(view.winner);
  if (state.mode === "online") {
    const won = view.winner === view.viewer;
    el.resultTitle.textContent = won ? t("victory") : t("defeat");
    el.resultText.textContent = `${winner} ${t("victory")}. ${view.reason}`;
    el.restartGame.textContent = t("restartRoom");
  } else {
    el.resultTitle.textContent = `${winner} ${t("victory")}`;
    el.resultText.textContent = view.reason;
    el.restartGame.textContent = t("newLocalGame");
  }
  el.resultOverlay.classList.remove("hidden");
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
  el.overlayTitle.textContent = t("passTitle", { side: sideLabel(side) });
  el.overlayText.textContent = t("passText", { side: sideLabel(side) });
  el.confirmPass.textContent = t("enterView", { side: sideLabel(side) });
  el.overlay.classList.remove("hidden");
  render();
}
function localBattleWaitingSide() {
  const battle = state.localGame.battle;
  if (!battle) return null;
  if (battle.phase === "targetChoice") {
    const attacker = state.localGame.pieces.find((piece) => piece.id === battle.attacker);
    return attacker?.side || null;
  }
  if (battle.phase === "gwaihir") return SIDES.FELLOWSHIP;
  if (battle.phase === "retreat") return SIDES.FELLOWSHIP;
  if (battle.phase === "samReplace") return SIDES.FELLOWSHIP;
  if (battle.phase === "samBoost") return SIDES.FELLOWSHIP;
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

function roomStorageKey(code) {
  return `lotr-room-${code}`;
}

function rememberRoomPlayer(code, playerId) {
  sessionStorage.setItem(roomStorageKey(code), playerId);
}

function getRememberedRoomPlayer(code) {
  return sessionStorage.getItem(roomStorageKey(code));
}

function initLanguageSelect() {
  el.languageSelect.innerHTML = "";
  for (const [code, label] of Object.entries(LANGUAGES)) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = label;
    option.selected = code === getLanguage();
    el.languageSelect.append(option);
  }
}

el.languageSelect.addEventListener("change", () => {
  setLanguage(el.languageSelect.value);
  render();
});

el.newLocal.addEventListener("click", () => {
  startLocalGame();
});

function startLocalGame() {
  state.mode = "local";
  state.localGame = createGame();
  state.viewSide = null;
  state.pendingViewSide = null;
  state.selectedPiece = null;
  state.dismissedResultGameId = null;
  el.resultOverlay.classList.add("hidden");
  render();
  showPass(state.localGame.turn);
}

el.createRoom.addEventListener("click", async () => {
  const response = await fetch("/api/rooms", {
    method: "POST"
  });
  state.online = await response.json();
  state.mode = "online";
  rememberRoomPlayer(state.online.code, state.online.playerId);
  render();
  pollRoom();
});

el.joinRoom.addEventListener("click", async () => {
  const code = el.roomInput.value.trim().toUpperCase();
  if (!code) return;
  const knownPlayer = getRememberedRoomPlayer(code);
  const response = await fetch(`/api/rooms/${code}/join`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ playerId: knownPlayer })
  });
  const data = await response.json();
  if (!response.ok) return alert(data.error);
  state.online = data;
  state.mode = "online";
  rememberRoomPlayer(code, data.playerId);
  render();
  pollRoom();
});

el.closeResult.addEventListener("click", () => {
  const view = currentView();
  state.dismissedResultGameId = view.id;
  el.resultOverlay.classList.add("hidden");
});

async function restartCurrentGame() {
  if (state.mode === "local") {
    startLocalGame();
    return;
  }
  const response = await fetch(`/api/rooms/${state.online.code}/restart`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ playerId: state.online.playerId })
  });
  const data = await response.json();
  if (!response.ok) return alert(data.error);
  state.online = data;
  state.selectedPiece = null;
  state.dismissedResultGameId = null;
  el.resultOverlay.classList.add("hidden");
  render();
}

el.restartGame.addEventListener("click", restartCurrentGame);

async function pollRoom() {
  if (state.polling) return;
  state.polling = true;
  while (state.mode === "online" && state.online) {
    const code = state.online.code;
    const playerId = state.online.playerId;
    const version = state.online.version;
    try {
      const response = await fetch(`/api/rooms/${code}?playerId=${playerId}&since=${version}`);
      const data = await response.json();
      if (response.ok && state.mode === "online" && state.online?.code === code && state.online?.playerId === playerId) {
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
initLanguageSelect();
state.viewSide = state.localGame.turn;
render();



