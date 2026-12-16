import { createGame, getPrivateView, applyAction, legalActions, SIDES, SPECIAL_CARDS } from "./game.mjs";
import { paintAtlas } from "./atlas.mjs";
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

const DIFFICULTIES = ["easy", "normal", "hard", "expert"];
const ROOM_CODE = /^[A-Z0-9]{5}$/;
const inviteCode = (new URLSearchParams(location.search).get("room") || "").trim().toUpperCase();
const difficultyStorage = globalThis.localStorage || {
  getItem: () => null,
  setItem: () => {}
};

const state = {
  mode: "local",
  localGame: createGame(),
  coverVisible: true,
  selectedDifficulty: DIFFICULTIES.includes(difficultyStorage.getItem("lotr-ai-difficulty")) ? difficultyStorage.getItem("lotr-ai-difficulty") : "normal",
  viewSide: null,
  pendingViewSide: null,
  selectedPiece: null,
  pendingOnlineSetup: null,
  pendingDuelCard: null,
  infoPieceId: null,
  infoCard: null,
  ledgerCardId: null,
  online: null,
  pendingRoomEntry: null,
  roomEntryMessage: "",
  pendingRoomSeat: null,
  roomSeatConflict: null,
  roomSeatMessage: "",
  roomCopyMessage: "",
  roomSyncMessage: "",
  computer: null,
  aiTimer: null,
  aiWorker: null,
  aiThinking: false,
  aiRequestId: 0,
  roomPoll: null,
  dismissedResultGameId: null,
  seenMoveActionId: null,
  moveAnimationTimer: null,
  animatingMove: false,
  playback: {
    gameId: null,
    seenBatchId: 0,
    events: [],
    index: -1,
    activeEvent: null,
    timer: null
  }
};

const el = {
  app: document.querySelector(".app"),
  coverScreen: document.querySelector("#coverScreen"),
  coverKicker: document.querySelector("#coverKicker"),
  coverTitle: document.querySelector("#coverTitle"),
  coverSubtitle: document.querySelector("#coverSubtitle"),
  coverLanguageSelect: document.querySelector("#coverLanguageSelect"),
  coverDifficultyLabel: document.querySelector("#coverDifficultyLabel"),
  coverDifficultySelect: document.querySelector("#coverDifficultySelect"),
  coverNewLocal: document.querySelector("#coverNewLocal"),
  coverComputerFellowship: document.querySelector("#coverComputerFellowship"),
  coverComputerSauron: document.querySelector("#coverComputerSauron"),
  coverCreateRoom: document.querySelector("#coverCreateRoom"),
  coverJoinRoom: document.querySelector("#coverJoinRoom"),
  coverRoomInput: document.querySelector("#coverRoomInput"),
  coverInvite: document.querySelector("#coverInvite"),
  coverRoomFeedback: document.querySelector("#coverRoomFeedback"),
  roomFeedback: document.querySelector("#roomFeedback"),
  roomLobby: document.querySelector("#roomLobby"),
  roomLobbyTitle: document.querySelector("#roomLobbyTitle"),
  roomLobbyDetail: document.querySelector("#roomLobbyDetail"),
  roomSeats: document.querySelectorAll(".roomSeat"),
  roomSeatFeedback: document.querySelector("#roomSeatFeedback"),
  roomInvite: document.querySelector("#roomInvite"),
  roomCodeLabel: document.querySelector("#roomCodeLabel"),
  roomCode: document.querySelector("#roomCode"),
  copyRoomInvite: document.querySelector("#copyRoomInvite"),
  roomCopyFeedback: document.querySelector("#roomCopyFeedback"),
  roomBriefing: document.querySelector("#roomBriefing"),
  roomBriefingTitle: document.querySelector("#roomBriefingTitle"),
  roomBriefingCards: document.querySelector("#roomBriefingCards"),
  status: document.querySelector("#statusText"),
  languageSelect: document.querySelector("#languageSelect"),
  difficultySelect: document.querySelector("#difficultySelect"),
  board: document.querySelector("#board"),
  marchObjectives: document.querySelector("#marchObjectives"),
  mapMountain: document.querySelector("#mapMountain"),
  mapDestination: document.querySelector("#mapDestination"),
  mapMarch: document.querySelector("#mapMarch"),
  mapEncounter: document.querySelector("#mapEncounter"),
  mapPassage: document.querySelector("#mapPassage"),
  mapInspect: document.querySelector("#mapInspect"),
  duelStage: document.querySelector("#duelStage"),
  duelTitle: document.querySelector("#duelTitle"),
  duelCaption: document.querySelector("#duelCaption"),
  duelLineup: document.querySelector("#duelLineup"),
  deploymentStage: document.querySelector("#deploymentStage"),
  deploymentTitle: document.querySelector("#deploymentTitle"),
  deploymentPrivacy: document.querySelector("#deploymentPrivacy"),
  deploymentRoster: document.querySelector("#deploymentRoster"),
  deploymentOrder: document.querySelector("#deploymentOrder"),
  deploymentNext: document.querySelector("#deploymentNext"),
  deploymentRemove: document.querySelector("#deploymentRemove"),
  deploymentPieceCount: document.querySelector("#deploymentPieceCount"),
  deploymentPieceMeter: document.querySelector("#deploymentPieceMeter"),
  deploymentCardCount: document.querySelector("#deploymentCardCount"),
  deploymentCardMeter: document.querySelector("#deploymentCardMeter"),
  deploymentOrders: document.querySelector("#deploymentOrders"),
  deploymentOrdersTitle: document.querySelector("#deploymentOrdersTitle"),
  deploymentCards: document.querySelector("#deploymentCards"),
  deploymentCardHint: document.querySelector("#deploymentCardHint"),
  deploymentOpponentState: document.querySelector("#deploymentOpponentState"),
  deploymentOpponentCards: document.querySelector("#deploymentOpponentCards"),
  deploymentReadyHint: document.querySelector("#deploymentReadyHint"),
  deploymentBackToRoster: document.querySelector("#deploymentBackToRoster"),
  setupRandom: document.querySelector("#setupRandom"),
  setupClear: document.querySelector("#setupClear"),
  setupReady: document.querySelector("#setupReady"),
  setupEdit: document.querySelector("#setupEdit"),
  combatSection: document.querySelector("#combatSection"),
  combatReserve: document.querySelector("#combatReserve"),
  handTitle: document.querySelector("#handTitle"),
  atlasArt: document.querySelector("#atlasArt"),
  atlasIllustration: document.querySelector("#atlasIllustration"),
  tableNav: document.querySelector(".tableNav"),
  table: document.querySelector(".table"),
  tacticsTab: document.querySelector("#tacticsTab"),
  tactics: document.querySelector("#tactics"),
  ledgerTitle: document.querySelector("#ledgerTitle"),
  ledgerReport: document.querySelector("#ledgerReport"),
  ledgerOverview: document.querySelector("#ledgerOverview"),
  ledgerDispatch: document.querySelector("#ledgerDispatch"),
  ledgerLosses: document.querySelector("#ledgerLosses"),
  ledgerDiscards: document.querySelector("#ledgerDiscards"),
  ledgerLog: document.querySelector("#ledgerLog"),
  defeatedTotal: document.querySelector("#defeatedTotal"),
  discardsTotal: document.querySelector("#discardsTotal"),
  discardInfo: document.querySelector("#discardInfo"),
  discardHint: document.querySelector("#discardHint"),
  locateCharacter: document.querySelector("#locateCharacter"),
  characterTitle: document.querySelector("#characterTitle"),
  matchMenu: document.querySelector(".matchMenu"),
  hand: document.querySelector("#hand"),
  battle: document.querySelector("#battle"),
  battleTitle: document.querySelector("#battleTitle"),
  duelOrders: document.querySelector("#duelOrders"),
  characterInfo: document.querySelector("#characterInfo"),
  cardInfo: document.querySelector("#cardInfo"),
  defeatedPieces: document.querySelector("#defeatedPieces"),
  turnBanner: document.querySelector("#turnBanner"),
  specials: document.querySelector("#specials"),
  discards: document.querySelector("#discards"),
  log: document.querySelector("#log"),
  quickRefTitle: document.querySelector("#quickRefTitle"),
  quickRefBody: document.querySelector("#quickRefBody"),
  newLocal: document.querySelector("#newLocal"),
  computerFellowship: document.querySelector("#computerFellowship"),
  computerSauron: document.querySelector("#computerSauron"),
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
  resultWinner: document.querySelector("#resultWinner"),
  resultVerdict: document.querySelector("#resultVerdict"),
  resultMapSummary: document.querySelector("#resultMapSummary"),
  resultSiteRow: document.querySelector("#resultSiteRow"),
  resultSiteLabel: document.querySelector("#resultSiteLabel"),
  resultSite: document.querySelector("#resultSite"),
  resultMarchRow: document.querySelector("#resultMarchRow"),
  resultMarchLabel: document.querySelector("#resultMarchLabel"),
  resultMarch: document.querySelector("#resultMarch"),
  resultMusterTitle: document.querySelector("#resultMusterTitle"),
  resultMusterRows: document.querySelector("#resultMusterRows"),
  resultBoardBar: document.querySelector("#resultBoardBar"),
  resultBoardTitle: document.querySelector("#resultBoardTitle"),
  resultBoardDetail: document.querySelector("#resultBoardDetail"),
  reviewResult: document.querySelector("#reviewResult"),
  restartGame: document.querySelector("#restartGame"),
  closeResult: document.querySelector("#closeResult")
};

const portraits = {
  loaded: false,
  image: null,
  byKey: new Map()
};

const cardArt = {
  image: null,
  byKey: new Map()
};

let displayedRoutes = [];
const boardFrame = el.board.parentElement;
el.atlasIllustration.addEventListener("load", () => {
  paintAtlas(el.atlasArt, boardFrame.clientWidth, boardFrame.clientHeight, el.atlasIllustration);
});
new ResizeObserver(([entry]) => {
  paintAtlas(el.atlasArt, entry.contentRect.width, entry.contentRect.height, el.atlasIllustration);
  const overlay = el.board.querySelector(".routeOverlay");
  if (overlay) drawSpecialRoutes(displayedRoutes, overlay);
}).observe(boardFrame);

fetch("/resources/cha_split.json")
  .then((response) => response.ok ? response.json() : null)
  .then((data) => {
    portraits.image = data?.image || null;
    for (const item of data?.characters || []) portraits.byKey.set(item.key, item);
    portraits.loaded = true;
    render();
  })
  .catch(() => {
    portraits.loaded = true;
  });

fetch("/resources/card_split.json")
  .then((response) => response.ok ? response.json() : null)
  .then((data) => {
    cardArt.image = data?.image || null;
    for (const item of data?.cards || []) cardArt.byKey.set(item.key, item);
    render();
  })
  .catch(() => {});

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
  if (state.mode === "computer") {
    if (!state.computer?.humanSide) {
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
    return getPrivateView(state.localGame, state.computer.humanSide);
  }
  return getPrivateView(state.localGame, state.viewSide || state.localGame.turn);
}

function safePassView(view) {
  if (state.mode !== "local" || state.viewSide) return view;
  return {
    ...view,
    viewer: null,
    pieces: view.pieces.map((piece) => piece.alive ? {
      ...piece, name: "Hidden", strength: null, text: null,
      location: view.status === "setup" ? null : piece.location
    } : piece),
    setup: null,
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
  const wasLobby = !el.roomLobby.hidden;
  const lobby = view.status === "lobby" || (view.status === "setup" && awaitingOpponentSeat(view));
  const leavingDeployment = !wasLobby && !el.deploymentStage.hidden && view.status === "playing";
  const result = view.status === "game_over" ? resultDetails(view) : null;
  if (state.playback.gameId !== view.id) {
    clearEventPlayback();
    clearMoveAnimation();
    state.playback.gameId = view.id;
    state.playback.seenBatchId = 0;
    state.seenMoveActionId = null;
    state.infoPieceId = state.infoCard = state.ledgerCardId = null;
    for (const details of [el.ledgerLosses, el.ledgerDiscards, el.ledgerLog]) details.open = false;
  }
  renderStaticText();
  renderCover();
  document.body.dataset.viewer = view.viewer || "hidden";
  document.body.dataset.turn = view.turn;
  el.roomLobby.hidden = !lobby;
  el.table.hidden = el.tableNav.hidden = lobby;
  if (lobby) {
    el.turnBanner.hidden = true;
    el.resultOverlay.close();
    renderDuelOrders(view, null);
    el.hand.replaceChildren();
    el.cardInfo.replaceChildren();
    renderFieldLedger(view);
    renderLobby(!wasLobby);
    return;
  }
  const modeText = modeLabel();
  const turnText = statusText(view, result);
  const viewerText = onlineViewerText(view);
  el.status.textContent = `${viewerText} - ${modeText} - ${turnText}`;
  scheduleEventPlayback(view);
  const march = marchState(view);
  renderTurnBanner(view, result, march);
  renderDeployment(view);
  const duelRegion = renderDuelStage(view);
  const cardChoice = duelCardChoice(view);
  const settledResult = playbackActive() ? null : result;
  renderResultBoard(view, settledResult);
  renderMarchObjectives(view, march);
  renderBoard(view, duelRegion, settledResult?.site, march);
  renderSpecials(view);
  renderDuelOrders(view, cardChoice);
  renderFieldLedger(view);
  renderResultOverlay(view, settledResult);
  if ((wasLobby || leavingDeployment) && !el.app.inert && !state.coverVisible && !el.matchMenu.open) {
    focusTableElement(wasLobby && view.status === "setup" ? el.deploymentTitle : document.querySelector("#mapTitle"));
  }
  scheduleComputerTurn();
}

function modeLabel() {
  if (state.mode === "online") return `${t("room")} ${state.online.code}`;
  if (state.mode === "computer") return `${t("computerMode")} · ${difficultyLabel(state.computer?.difficulty || state.selectedDifficulty)}`;
  return t("localMode");
}

function scheduleEventPlayback(view) {
  if (!view.viewer || !Array.isArray(view.lastEvents) || !view.lastEvents.length) return;
  if (state.playback.seenBatchId === view.lastEventBatchId || state.playback.events.length) return;
  state.playback.seenBatchId = view.lastEventBatchId;
  state.playback.events = view.lastEvents.filter((event) => event.type !== "move" && event.type !== "specialMove");
  state.playback.index = -1;
  if (!state.playback.events.length) return;
  const waitForMove = view.lastAction?.type === "pieceMoved" && view.lastAction.id !== state.seenMoveActionId;
  state.playback.timer = setTimeout(advanceEventPlayback, waitForMove ? 780 : 0);
}

function advanceEventPlayback() {
  if (state.playback.timer) clearTimeout(state.playback.timer);
  state.playback.index += 1;
  state.playback.activeEvent = state.playback.events[state.playback.index] || null;
  if (!state.playback.activeEvent) {
    state.playback.events = [];
    state.playback.index = -1;
    state.playback.timer = null;
    render();
    return;
  }
  state.playback.timer = setTimeout(advanceEventPlayback, eventDuration(state.playback.activeEvent));
  render();
}

function eventDuration(event) {
  if (event.type === "defeat") return 900;
  if (event.type === "cardReveal") return 950;
  if (event.type === "battleStart" || event.type === "reveal") return 780;
  return 720;
}

function playbackActive() {
  return Boolean(state.playback.activeEvent || state.playback.events.length);
}

function clearEventPlayback() {
  if (state.playback.timer) clearTimeout(state.playback.timer);
  state.playback = {
    gameId: state.playback.gameId,
    seenBatchId: state.playback.seenBatchId,
    events: [],
    index: -1,
    activeEvent: null,
    timer: null
  };
}

function renderStaticText() {
  document.documentElement.lang = getLanguage() === "zh" ? "zh-CN" : "en";
  el.coverKicker.textContent = t("coverKicker");
  el.coverTitle.textContent = t("coverTitle");
  el.coverSubtitle.textContent = t("coverSubtitle");
  el.coverDifficultyLabel.textContent = t("aiDifficulty");
  el.coverNewLocal.textContent = t("newLocal");
  el.coverComputerFellowship.textContent = t("computerFellowship");
  el.coverComputerSauron.textContent = t("computerSauron");
  el.coverCreateRoom.textContent = t("createRoom");
  el.newLocal.textContent = t("newLocal");
  el.computerFellowship.textContent = t("computerFellowship");
  el.computerSauron.textContent = t("computerSauron");
  el.createRoom.textContent = t("createRoom");
  el.joinRoom.textContent = t("join");
  for (const input of [el.coverRoomInput, el.roomInput]) {
    input.placeholder = t("roomPlaceholder");
    input.setAttribute("aria-label", t("roomPlaceholder"));
  }
  for (const id of ["matchSettings", "mapTitle", "mapMountain", "mapDestination", "mapMarch", "mapEncounter", "mapPassage", "mapTab", "tacticsTab", "referenceTab"]) {
    document.getElementById(id).textContent = t(id);
  }
  el.tableNav.setAttribute("aria-label", t("tableSections"));
  document.querySelector("#specialsTitle").textContent = t("specialCards");
  setText(el.ledgerTitle, t("ledgerTitle"));
  setText(el.characterTitle, t("character"));
  setText(el.locateCharacter, t("ledgerLocate"));
  setText(el.discardHint, t("ledgerDiscardRule"));
  document.querySelector("#cardInfoTitle").textContent = t("cardInfo");
  document.querySelector("#defeatedTitle").textContent = t("defeated");
  document.querySelector("#discardsTitle").textContent = t("discards");
  document.querySelector("#logTitle").textContent = t("ledgerLog");
  renderDifficultyOptions();
  renderQuickReference();
}

function renderDifficultyOptions() {
  for (const select of [el.difficultySelect, el.coverDifficultySelect]) {
    const focused = document.activeElement === select;
    const current = select.value;
    select.innerHTML = "";
    for (const difficulty of DIFFICULTIES) {
      const option = document.createElement("option");
      option.value = difficulty;
      option.textContent = difficultyLabel(difficulty);
      option.selected = difficulty === state.selectedDifficulty;
      select.append(option);
    }
    if (focused && current) select.value = current;
  }
}

function difficultyLabel(difficulty) {
  return t(`difficulty_${difficulty}`);
}

function renderCover() {
  el.coverScreen.classList.toggle("hidden", !state.coverVisible);
  document.body.classList.toggle("coverActive", state.coverVisible);
  if (document.activeElement !== el.coverRoomInput) el.coverRoomInput.value = el.roomInput.value;
  renderRoomEntry();
}

function renderRoomEntry() {
  const invited = ROOM_CODE.test(inviteCode) && el.roomInput.value.trim().toUpperCase() === inviteCode;
  el.coverInvite.hidden = !invited;
  setText(el.coverInvite, invited ? t("roomInviteText", { code: inviteCode }) : "");
  el.coverJoinRoom.textContent = t(invited ? "roomJoinInvite" : "join");
  for (const button of [el.coverJoinRoom, el.joinRoom, el.coverCreateRoom, el.createRoom]) {
    button.setAttribute("aria-disabled", String(Boolean(state.pendingRoomEntry)));
  }
  for (const input of [el.coverRoomInput, el.roomInput]) {
    input.setAttribute("aria-invalid", String(state.roomEntryMessage === "roomInvalidCode"));
  }
  const message = state.roomEntryMessage;
  setText(el.coverRoomFeedback, message ? t(message) : "");
  setText(el.roomFeedback, message ? t(message) : "");
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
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

function renderTurnBanner(view, result, march) {
  if (view.viewer && playbackActive()) {
    const event = state.playback.activeEvent;
    el.turnBanner.className = `turnBanner active event ${event?.piece?.side || event?.attacker?.side || ""}`;
    el.turnBanner.innerHTML = `<strong>${t("eventPlaybackTitle")}</strong><span>${event ? eventMessage(event, view) : t("encounterReplay")}</span>`;
    return;
  }
  const info = turnBannerState(view, result, march);
  el.turnBanner.className = `turnBanner ${info.kind} ${info.side || ""}`;
  el.turnBanner.classList.toggle("marchTurn", Boolean(march));
  if (el.turnBanner.firstElementChild?.textContent === info.title &&
      el.turnBanner.lastElementChild?.textContent === info.detail) return;
  const title = document.createElement("strong");
  title.textContent = info.title;
  const detail = document.createElement("span");
  detail.textContent = info.detail;
  el.turnBanner.replaceChildren(title, detail);
}

function turnBannerState(view, result, march) {
  if (state.mode === "local" && !state.viewSide && state.pendingViewSide) {
    return {
      kind: "pass",
      side: state.pendingViewSide,
      title: t("passTitle", { side: sideLabel(state.pendingViewSide) }),
      detail: t("passText", { side: sideLabel(state.pendingViewSide) })
    };
  }
  if (view.status === "setup") {
    if (!view.viewer) return { kind: "pass", title: t("waitingOpponent"), detail: t("hiddenCharacter") };
    if (view.setup?.own.ready) return { kind: "waiting", side: enemyOf(view.viewer), title: `${sideLabel(view.viewer)} ${t("readyState")}`, detail: t("waitingSetup", { side: sideLabel(enemyOf(view.viewer)) }) };
    return { kind: "active", side: view.viewer, title: `${sideLabel(view.viewer)} ${t("setup")}`, detail: t("setupDetail") };
  }
  if (result) return { kind: "neutral", side: view.winner, title: result.winner, detail: result.reason };
  if (view.battle?.phase === "cards") return battleCardsBannerState(view);
  const actor = view.battle ? battleActor(view) : view.turn;
  if (!actor) return { kind: "neutral", title: t("waitingOpponent"), detail: "" };
  const canAct = actor && actor === view.viewer;
  return {
    kind: canAct ? "active" : "waiting",
    side: actor,
    title: canAct ? t("yourTurnAction", { side: sideLabel(actor) }) : t("waitingAction", { side: sideLabel(actor) }),
    detail: view.battle ? battleActionDetail(view) : (canAct ? marchInstruction(view, march) : t("noActionDetail"))
  };
}

function marchState(view) {
  if (view.status !== "playing" || view.battle || !view.viewer || playbackActive()) return null;
  const piece = view.pieces.find(item =>
    item.alive && item.id === state.selectedPiece && item.side === view.viewer && view.legalMoves[item.id]?.length
  );
  const destinations = new Map();
  for (const to of piece ? view.legalMoves[piece.id] : []) {
    const attack = view.pieces.some(item => item.alive && item.location === to && item.side !== piece.side);
    const route = piece.side === SIDES.FELLOWSHIP
      ? view.specialRoutes?.find(item => item.from === piece.location && item.to === to)
      : null;
    destinations.set(to, { attack, route });
  }
  return { piece, destinations };
}

function marchInstruction(view, march) {
  if (march?.piece) {
    return t("marchChoose", { piece: pieceName(march.piece), region: regionName(view.regions[march.piece.location]) });
  }
  const inspected = view.pieces.find(piece => piece.id === state.infoPieceId && piece.alive && piece.side === view.viewer);
  if (inspected && !view.legalMoves[inspected.id]?.length) return t("marchBlocked", { piece: pieceName(inspected) });
  return t("moveDetail");
}

function renderMarchObjectives(view, march) {
  el.marchObjectives.hidden = !march;
  const destinations = march ? [...march.destinations.values()] : [];
  el.mapMarch.hidden = !destinations.some(item => !item.attack && !item.route);
  el.mapEncounter.hidden = !destinations.some(item => item.attack);
  el.mapPassage.hidden = !destinations.some(item => item.route);
  el.mapMountain.hidden = destinations.length > 0;
  if (!march) return;
  el.mapDestination.hidden = true;
  const arrived = view.pieces.filter(piece => piece.alive && piece.side === SIDES.SAURON && piece.location === "shire").length;
  for (const button of el.marchObjectives.children) {
    const { objective, side } = button.dataset;
    const region = regionName(view.regions[objective]);
    const goal = objective === "shire" ? t("marchGoalShire", { count: arrived }) : t("marchGoalMordor");
    button.querySelector(".objectiveName").textContent = region;
    button.querySelector(".objectiveDetail").textContent = goal;
    button.setAttribute("aria-label", t("marchLocate", { side: sideLabel(side), region, goal }));
  }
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
    const opponentCard = battle.cards[opponent];
    return {
      kind: "active",
      side: viewer,
      title: t("chooseCardTitle", { side: sideLabel(viewer) }),
      detail: opponentCard ? t(opponentCard.name === "Chosen" ? "chooseCardAfterSeal" : "chooseCardAfterOpponent")
        : t("chooseCardBoth")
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
  if (phase === "targetChoice" && battleActor(view) === view.viewer) return t("chooseBattleTarget");
  if (phase === "magic") return t("magicDetail");
  if (phase === "retreat" || phase === "cardRetreat") return t("retreatDetail");
  if (phase === "samReplace" || phase === "samBoost") return t("samDetail");
  if (phase === "saruman") return t("sarumanDetail");
  if (phase === "gwaihir") return t("gwaihirDetail");
  return "";
}

function statusText(view, result) {
  if (state.mode === "online" && state.roomSyncMessage) return t(state.roomSyncMessage);
  if (view.status === "setup") {
    if (state.mode === "online" && view.setup?.own.ready) return t("waitingSetup", { side: sideLabel(enemyOf(view.viewer)) });
    if (state.mode === "computer" && state.aiThinking) return t("computerThinking");
    if (state.mode === "computer" && computerCanAct()) return t("computerThinking");
    return t("setup");
  }
  if (result) return result.winner;
  if (view.battle || state.playback.activeEvent?.type === "cardReveal") return t("battle");
  if (state.mode === "online" && view.turn !== view.viewer) return t("waitingMove", { side: sideLabel(view.turn) });
  if (state.mode === "computer" && state.aiThinking) return t("computerThinking");
  if (state.mode === "computer" && computerCanAct()) return t("computerThinking");
  return t("toMove", { side: sideLabel(view.turn) });
}

function onlineViewerText(view) {
  if (state.mode === "computer") return state.computer?.humanSide ? t("yourSide", { side: sideLabel(state.computer.humanSide) }) : t("noSide");
  if (state.mode !== "online") return view.viewer ? t("view", { side: sideLabel(view.viewer) }) : t("waitingOpponent");
  const side = state.online?.side ? t("yourSide", { side: sideLabel(state.online.side) }) : t("noSide");
  const f = state.online?.players?.fellowship ? t("seatedF") : t("emptyF");
  const s = state.online?.players?.sauron ? t("seatedS") : t("emptyS");
  return `${side} - ${f} - ${s}`;
}

function renderBoard(view, duelRegion, resultSite, march) {
  const focused = el.board.contains(document.activeElement) ? document.activeElement : null;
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
    for (const region of row.sort((a, b) => a.col - b.col)) rowEl.append(regionBox(view, region, duelRegion, region.id === resultSite, march));
    el.board.append(rowEl);
  }
  if (focused) restoreBoardFocus(focused);
  renderSpecialRoutes(view, march);
  scheduleMoveAnimation(view);
}

function restoreBoardFocus(previous) {
  const { piece, region, marchTarget, setupTarget } = previous.dataset;
  const selector = piece ? `[data-piece="${CSS.escape(piece)}"]` :
    marchTarget ? `[data-march-target="${CSS.escape(marchTarget)}"]` :
    setupTarget ? `[data-setup-target="${CSS.escape(setupTarget)}"]` :
    region ? `[data-region="${CSS.escape(region)}"][tabindex="-1"]` : null;
  if (selector) el.board.querySelector(selector)?.focus({ preventScroll: true });
}

function renderLobby(entering) {
  const room = state.mode === "online" ? state.online : null;
  const ownSide = room?.side;
  const focusedSeat = [...el.roomSeats].find(button => button === document.activeElement);
  const waiting = Boolean(ownSide);
  const unavailable = state.roomSyncMessage === "roomUnavailable";
  setText(el.status, room ? t("onlineRoom") : modeLabel());
  setText(el.roomLobbyTitle, t(unavailable ? "roomUnavailable" : waiting ? "waitingOpponent" : "chooseSideTitle"));
  const instruction = waiting ? t("roomWaitingDetail", { side: sideLabel(enemyOf(ownSide)) }) : t(room ? "roomChooseDetail" : "computerMode");
  setText(el.roomLobbyDetail, state.roomSyncMessage ? t(unavailable ? "roomUnavailableDetail" : state.roomSyncMessage) : instruction);
  el.roomInvite.hidden = !room;
  setText(el.roomCodeLabel, t("roomPlaceholder"));
  setText(el.roomCode, room?.code || "");
  setText(el.copyRoomInvite, t("roomCopyInvite"));
  el.copyRoomInvite.disabled = unavailable;
  setText(el.roomSeatFeedback, state.roomSeatMessage ? t(state.roomSeatMessage) : "");
  setText(el.roomCopyFeedback, state.roomCopyMessage ? t(state.roomCopyMessage) : "");
  for (const button of el.roomSeats) {
    const side = button.dataset.side;
    const occupied = room?.players?.[side] || state.roomSeatConflict === side;
    const pending = state.pendingRoomSeat?.side === side;
    const status = side === ownSide ? "roomSeatYours" : occupied ? "roomSeatTaken" : pending ? "roomSeatPending" : "roomSeatOpen";
    button.disabled = unavailable || waiting || Boolean(occupied);
    button.setAttribute("aria-disabled", String(button.disabled || Boolean(state.pendingRoomSeat)));
    button.dataset.seat = side === ownSide ? "yours" : occupied ? "taken" : waiting || unavailable ? "waiting" : "open";
    setText(button.querySelector("strong"), sideLabel(side));
    setText(button.querySelector(".roomSeatStatus"), room ? t((waiting || unavailable) && !occupied ? "roomSeatEmpty" : status) : t("chooseHumanSideButton", { side: sideLabel(side) }));
  }
  renderRoomBriefing(unavailable ? null : ownSide);
  if (entering || focusedSeat?.disabled) focusTableElement(el.roomLobbyTitle);
}

function renderRoomBriefing(side) {
  el.roomBriefing.hidden = !side;
  if (!side) return;
  setText(el.roomBriefingTitle, t("deploymentPreviewCards"));
  const content = `${side}:${getLanguage()}`;
  if (el.roomBriefingCards.dataset.content === content) return;
  el.roomBriefingCards.replaceChildren();
  for (const card of SPECIAL_CARDS[side]) {
    const entry = document.createElement("div");
    const name = document.createElement("dt");
    const description = document.createElement("dd");
    name.textContent = specialName(card);
    description.textContent = specialText(card);
    entry.append(name, description);
    el.roomBriefingCards.append(entry);
  }
  el.roomBriefingCards.dataset.content = content;
}

async function chooseOnlineSide(side) {
  const room = state.online;
  if (room.side || room.players?.[side] || state.roomSeatConflict === side || state.pendingRoomSeat) return;
  const request = { side };
  state.pendingRoomSeat = request;
  state.roomSeatMessage = "";
  renderLobby(false);
  try {
    const response = await fetch(`/api/rooms/${room.code}/side`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ playerId: room.playerId, side })
    });
    const data = await response.json();
    if (state.pendingRoomSeat !== request || !isCurrentRoom(room)) return;
    if (!response.ok) {
      const taken = response.status === 409 && data.error === "Side is occupied";
      state.roomSeatMessage = taken ? "roomSeatConflict" : "roomSeatFailed";
      if (taken) state.roomSeatConflict = side;
      return;
    }
    if (data.version >= state.online.version) state.online = data;
  } catch {
    if (state.pendingRoomSeat === request && isCurrentRoom(room)) state.roomSeatMessage = "roomSeatFailed";
  } finally {
    if (state.pendingRoomSeat === request) {
      state.pendingRoomSeat = null;
      render();
    }
  }
}

for (const button of el.roomSeats) {
  button.addEventListener("click", () => {
    if (state.mode === "online") chooseOnlineSide(button.dataset.side);
    else chooseComputerSide(button.dataset.side);
  });
}

el.copyRoomInvite.addEventListener("click", async () => {
  const room = state.online;
  if (!room || el.roomLobby.hidden) return;
  const url = new URL("/", location.href);
  url.searchParams.set("room", room.code);
  let message = "roomCopied";
  try {
    await navigator.clipboard.writeText(url.href);
  } catch {
    if (!isCurrentRoom(room) || el.roomLobby.hidden) return;
    const selection = window.getSelection();
    selection.selectAllChildren(el.roomCode);
    message = "roomCopyFallback";
  }
  if (!isCurrentRoom(room) || el.roomLobby.hidden) return;
  state.roomCopyMessage = message;
  setText(el.roomCopyFeedback, t(message));
});

function renderSpecialRoutes(view, march) {
  displayedRoutes = (view.specialRoutes || []).map(route => ({
    ...route,
    highlighted: march?.destinations.get(route.to)?.route === route
  }));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("routeOverlay");
  svg.setAttribute("aria-hidden", "true");
  el.board.prepend(svg);
  requestAnimationFrame(() => {
    if (svg.parentNode === el.board) drawSpecialRoutes(displayedRoutes, svg);
  });
}

function drawSpecialRoutes(routes, svg) {
  const boardRect = el.board.getBoundingClientRect();
  const { clientWidth: width, clientHeight: height } = el.board;
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  for (const route of routes) {
    const from = el.board.querySelector(`[data-region="${route.from}"]`);
    const to = el.board.querySelector(`[data-region="${route.to}"]`);
    if (!from || !to) continue;
    const layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
    layer.classList.toggle("marchRoute", route.highlighted);
    svg.append(layer);
    const { start, end } = routePoints(from, to, boardRect, route);
    if (route.kind === "river") {
      drawRiverRoute(layer, route, start, end);
      continue;
    }
    if (route.arrowYOffset) end.y += route.arrowYOffset;
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const curve = route.curve ?? -38;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", `M ${start.x} ${start.y} Q ${midX} ${midY + curve} ${end.x} ${end.y}`);
    line.classList.add("specialRoute", route.kind);
    layer.append(line, arrowHead(start, end, route.kind));
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", start.x + (end.x - start.x) * 0.18);
    label.setAttribute("y", start.y + (end.y - start.y) * 0.18 - 8);
    label.classList.add("routeLabel", route.kind);
    label.textContent = routeLabel(route.label);
    layer.append(label);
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
  glyph.textContent = "→";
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

function regionBox(view, region, duelRegion, isResultSite, march) {
  const box = document.createElement("article");
  box.className = "region";
  const regionPieces = view.pieces.filter((item) => item.location === region.id && item.alive);
  const palantirLit = regionPieces.some((piece) => piece.illuminated);
  if (region.id === "shire" || region.id === "mordor") box.classList.add("home");
  if (region.mountain) box.classList.add("mountain");
  if (duelRegion === region.id) box.classList.add("battleRegion");
  if (palantirLit) box.classList.add("palantirLit");
  box.dataset.region = region.id;
  const slots = setupCapacity(view, region.id);
  const occupied = slots ? Object.values(view.setup.own.placements).filter(id => id === region.id).length : 0;
  const canDeploy = slots && setupCanPlace(view, region.id);
  const destination = march?.destinations.get(region.id);
  const header = document.createElement(canDeploy ? "button" : "div");
  header.className = "regionHeader";
  const marker = palantirLit ? "PAL" : slots ? `${occupied}/${slots}` : region.capacity;
  const name = regionName(region);
  header.innerHTML = `<strong>${name}</strong><span>${marker}</span>`;
  box.append(header);
  if (march && box.classList.contains("home")) {
    box.classList.add("marchLandmark");
    box.tabIndex = -1;
    box.setAttribute("aria-label", name);
  }
  if (march?.piece?.location === region.id) box.classList.add("marchOrigin");
  if (destination) addMarchTarget(box, march.piece, region, destination);
  if (isResultSite) {
    box.classList.add("resultRegion");
    box.tabIndex = -1;
    box.setAttribute("aria-label", t("resultSiteDetail", { region: name }));
    const pin = document.createElement("i");
    pin.className = "resultPin";
    pin.setAttribute("aria-hidden", "true");
    box.append(pin);
  }
  if (slots) {
    box.classList.add("deploymentRegion");
    if (occupied === slots) box.classList.add("deploymentRegionFull");
    box.append(deploymentSlots(slots, occupied));
  }
  const pieces = document.createElement("div");
  pieces.className = "pieces";
  for (const piece of regionPieces) pieces.append(pieceButton(view, piece));
  for (const piece of playbackGhostPieces(view, region.id)) pieces.append(eventGhostButton(piece));
  box.append(pieces);
  if (canDeploy) {
    box.classList.add("destination");
    header.type = "button";
    header.classList.add("setupDestination");
    header.dataset.setupTarget = region.id;
    const piece = view.pieces.find(item => item.id === state.selectedPiece);
    header.setAttribute("aria-label", t("deploymentPlaceIn", { piece: pieceName(piece), region: name }));
    box.addEventListener("click", async event => {
      const keyboard = event.detail === 0 && event.target === header;
      const placed = await submitAction({ type: "placeSetupPiece", pieceId: state.selectedPiece, regionId: region.id });
      if (keyboard && placed) {
        const next = el.deploymentRoster.querySelector(".inReserve") || el.deploymentNext;
        if (!next.hidden && !el.app.inert) focusTableElement(next);
      }
    });
  }
  return box;
}

function addMarchTarget(box, piece, region, { attack, route }) {
  const mark = document.createElement("i");
  mark.className = "marchMark";
  mark.setAttribute("aria-hidden", "true");
  const target = document.createElement("button");
  target.type = "button";
  target.className = "regionHeader marchTarget";
  target.dataset.marchTarget = region.id;
  const action = t(attack ? "marchAttackAt" : "marchMoveTo", { piece: pieceName(piece), region: regionName(region) });
  const label = route ? t("marchVia", { action, route: routeLabel(route.label) }) : action;
  target.setAttribute("aria-label", label);
  target.title = label;
  box.dataset.march = attack ? "encounter" : route ? "passage" : "march";
  if (route) box.dataset.passage = route.kind;
  const header = box.querySelector(".regionHeader");
  target.append(header.querySelector("strong"), mark);
  header.replaceWith(target);
  box.addEventListener("click", async event => {
    if (state.selectedPiece !== piece.id || state.animatingMove || playbackActive()) return;
    const keyboard = event.detail === 0 && event.target === target;
    await submitAction({ type: "move", pieceId: piece.id, to: region.id });
    if (!el.duelOrders.hidden && !el.app.inert) focusTableElement(el.battleTitle);
    if (keyboard && !el.app.inert && !el.resultOverlay.open && document.activeElement === document.body) {
      el.board.closest(".mapColumn").focus({ preventScroll: true });
    }
  });
}

function playbackGhostPieces(view, regionId) {
  const event = state.playback.activeEvent;
  if (!event) return [];
  const pieces = [];
  if (event.type === "battleStart") pieces.push(event.attacker, event.defender);
  if (event.type === "reveal") pieces.push(...(event.pieces || []));
  if (event.type === "ability") pieces.push(event.source, ...(event.targets || []));
  if (event.type === "defeat") pieces.push(event.piece);
  const seen = new Set();
  return pieces
    .filter((piece) => piece && (event.type === "defeat" ? event.locationBeforeDefeat : piece.location) === regionId)
    .filter((piece) => !view.pieces.some((current) => current.id === piece.id && current.alive && current.location === regionId))
    .filter((piece) => {
      if (seen.has(piece.id)) return false;
      seen.add(piece.id);
      return true;
    });
}

function eventGhostButton(piece) {
  const button = document.createElement("button");
  button.className = `piece ${piece.side} eventGhost`;
  button.classList.toggle("hiddenPiece", piece.strength === null);
  applyEventPieceClasses(button, piece);
  button.disabled = true;
  const power = piece.strength === null ? "?" : piece.strength;
  button.innerHTML = `<strong>${power}</strong><span>${pieceName(piece)}</span>`;
  return button;
}

function deploymentSlots(total, occupied) {
  const row = document.createElement("div");
  row.className = "deploymentSlots";
  row.setAttribute("aria-hidden", "true");
  for (let index = 0; index < total; index += 1) {
    const pip = document.createElement("i");
    pip.classList.toggle("occupied", index < occupied);
    row.append(pip);
  }
  return row;
}

function setupCapacity(view, regionId) {
  if (view.status !== "setup" || !view.setup || !view.viewer) return 0;
  return (view.startSlots?.[view.viewer] || []).filter(slot => slot === regionId).length;
}

function setupCanPlace(view, regionId) {
  if (!state.selectedPiece || !view.setup || view.setup.own.ready || awaitingOpponentSeat(view)) return false;
  if (view.setup.own.placements[state.selectedPiece] === regionId) return false;
  const capacity = setupCapacity(view, regionId);
  const occupied = Object.entries(view.setup.own.placements)
    .filter(([pieceId, placed]) => pieceId !== state.selectedPiece && placed === regionId)
    .length;
  return occupied < capacity;
}

function awaitingOpponentSeat(view) {
  return state.mode === "online" && !state.online.players?.[enemyOf(view.viewer)];
}

function pieceButton(view, piece) {
  const button = document.createElement("button");
  button.className = `piece ${piece.side}`;
  button.classList.toggle("hiddenPiece", piece.strength === null);
  button.dataset.piece = piece.id;
  if (state.selectedPiece === piece.id) button.classList.add("selected");
  if (view.viewer && state.infoPieceId === piece.id) button.classList.add("ledgerInspected");
  if (piece.illuminated) button.classList.add("illuminated");
  if (piece.crebainMarked) button.classList.add("crebainMarked");
  applyEventPieceClasses(button, piece);
  const power = piece.strength === null ? "?" : piece.strength;
  button.innerHTML = `<strong>${power}</strong><span>${pieceName(piece)}</span>`;
  button.title = `${piece.illuminated ? t("palantirIlluminated") : ""}${piece.crebainMarked ? t("crebainMarked") : ""}${pieceText(piece)}`;
  const canDeploy = view.status === "setup" && !view.setup?.own.ready && !awaitingOpponentSeat(view);
  const canMove = view.status === "playing" && view.turn === view.viewer && !view.battle;
  const canAct = !playbackActive() && piece.side === view.viewer && (canDeploy || canMove);
  const canMarch = canAct && view.status === "playing" && Boolean(view.legalMoves[piece.id]?.length);
  if (canMarch) {
    button.classList.add("marchMovable");
    button.setAttribute("aria-pressed", String(state.selectedPiece === piece.id));
    const seal = document.createElement("i");
    seal.className = "marchSeal";
    seal.setAttribute("aria-hidden", "true");
    button.append(seal);
  }
  if (!canAct || (view.status === "playing" && !canMarch)) button.classList.add("inspectOnly");
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    state.infoPieceId = piece.id;
    if (!state.animatingMove && canAct && (view.status === "setup" || canMarch)) {
      state.selectedPiece = state.selectedPiece === piece.id ? null : piece.id;
    }
    render();
    const destination = event.detail === 0 && view.status === "setup" && state.selectedPiece === piece.id
      ? el.board.querySelector(".setupDestination") : null;
    if (destination) {
      focusTableElement(destination);
    } else if (event.detail === 0 && canMarch && state.selectedPiece === piece.id) {
      el.board.querySelector(".marchTarget")?.focus();
    }
  });
  return button;
}

function applyEventPieceClasses(button, piece) {
  const event = state.playback.activeEvent;
  if (!event) return;
  const focusIds = eventPieceIds(event);
  if (focusIds.includes(piece.id)) button.classList.add("eventFocus");
  if (event.type === "reveal" && focusIds.includes(piece.id)) button.classList.add("eventRevealed");
  if (event.type === "defeat" && event.piece?.id === piece.id) button.classList.add("eventDefeated");
}

function eventPieceIds(event) {
  return [
    event.piece?.id,
    event.attacker?.id,
    event.defender?.id,
    event.source?.id,
    ...(event.pieces || []).map((piece) => piece.id),
    ...(event.targets || []).map((piece) => piece.id),
    ...(event.defeated || []).map((piece) => piece.id)
  ].filter(Boolean);
}

function renderCharacterInfo(view, replaying) {
  const piece = view.viewer && !replaying ? view.pieces.find((item) => item.id === state.infoPieceId) : null;
  const region = piece?.alive ? view.regions[piece.location] : null;
  el.locateCharacter.hidden = !region;
  el.mapInspect.hidden = !piece?.alive;
  if (!piece) {
    setText(el.characterInfo, t("chooseCharacter"));
    el.characterInfo.classList.add("characterEmpty");
    el.mapInspect.textContent = "";
    return;
  }
  const isHidden = piece.name === "Hidden";
  const name = pieceName(piece);
  const status = !piece.alive ? t("ledgerDefeated") : region ? regionName(region) : t("ledgerReserve");
  const strength = isHidden ? t("ledgerHiddenStrength") : t("characterStrength", { value: piece.strength });
  el.characterInfo.classList.remove("characterEmpty");
  setText(el.mapInspect, t("ledgerInspect", { piece: name }));
  el.characterInfo.innerHTML = `
    <div class="characterMeta">
      <strong>${name}</strong>
      <span>${sideLabel(piece.side)} · ${strength}</span>
      <span class="characterStatus">${status}</span>
    </div>
    <p>${isHidden ? t("hiddenPieceInfo") : pieceText(piece)}</p>
  `;
  el.characterInfo.prepend(characterPortrait(piece, piece.side));
}

function renderFieldLedger(view) {
  const inPlay = Boolean(view.viewer) && (view.status === "playing" || view.status === "game_over");
  const replaying = inPlay && playbackActive();
  const showReport = inPlay && !replaying;
  renderCharacterInfo(view, replaying);
  el.ledgerReport.hidden = !inPlay;
  el.ledgerLosses.hidden = el.ledgerDiscards.hidden = el.ledgerLog.hidden = !showReport;
  if (!showReport) {
    el.discardInfo.hidden = true;
    delete el.discardInfo.dataset.description;
    el.ledgerDispatch.hidden = !replaying;
    setText(el.ledgerDispatch, replaying ? t("encounterReplay") : "");
    for (const element of [el.ledgerOverview, el.defeatedPieces, el.discards, el.discardInfo, el.log]) {
      element.replaceChildren();
    }
    if (!view.viewer) state.ledgerCardId = null;
    return;
  }
  const roster = [SIDES.FELLOWSHIP, SIDES.SAURON].map(side => {
    const pieces = view.pieces.filter(piece => piece.side === side);
    return {
      side,
      total: pieces.length,
      defeated: pieces.filter(piece => !piece.alive),
      handCount: side === view.viewer ? view.hand.length : view.enemyHandCount,
      discards: view.discards[side] || []
    };
  });
  el.ledgerOverview.replaceChildren(...roster.map(ledgerFaction));
  const latest = [...(view.lastEvents || [])].reverse().map(event => {
    if (event.type === "move" || event.type === "specialMove") {
      return t("ledgerMove", {
        side: sideLabel(event.piece.side),
        from: regionName(view.regions[event.from]),
        to: regionName(view.regions[event.to])
      });
    }
    return eventMessage(event, view);
  }).find(Boolean);
  el.ledgerDispatch.hidden = !latest;
  setText(el.ledgerDispatch, latest || "");
  renderDefeatedPieces(roster);
  renderDiscards(roster);
  renderLog(view);
}

function ledgerFaction({ side, total, defeated, handCount }) {
  const alive = total - defeated.length;
  const row = document.createElement("li");
  row.className = `ledgerFaction ${side}`;
  row.innerHTML = `
    <strong>${sideLabel(side)}</strong>
    <span>${t("ledgerStanding", { alive, total })}</span>
    <div class="ledgerRanks" aria-hidden="true"></div>
    <span class="ledgerHand">${t("ledgerHand")} <b>${handCount ?? "–"}</b></span>
  `;
  const ranks = row.querySelector(".ledgerRanks");
  for (let index = 0; index < total; index += 1) {
    const marker = document.createElement("i");
    marker.classList.toggle("standing", index < alive);
    ranks.append(marker);
  }
  return row;
}

function applySprite(element, source, image, rect) {
  if (!image || !rect) return false;
  const width = rect.width || rect.w;
  const height = rect.height || rect.h;
  element.style.backgroundImage = `url("${source}")`;
  element.style.backgroundSize = `${image.width / width * 100}% ${image.height / height * 100}%`;
  element.style.backgroundPosition = `${rect.x / (image.width - width) * 100}% ${rect.y / (image.height - height) * 100}%`;
  return true;
}

function characterPortrait(piece, side) {
  const portrait = document.createElement("span");
  portrait.className = `characterPortrait ${side || ""}`;
  portrait.setAttribute("aria-hidden", "true");
  const known = piece && piece.name !== "Hidden" && piece.strength !== null;
  const art = known ? portraits.byKey.get(piece.id) : null;
  const hasArt = applySprite(portrait, "/resources/characters.webp", portraits.image, art);
  if (!hasArt) {
    portrait.classList.add(known ? "portraitPending" : "hiddenPortrait");
    portrait.textContent = known ? "◆" : "?";
  }
  return portrait;
}

function renderDefeatedPieces(roster) {
  const focusedId = el.defeatedPieces.contains(document.activeElement) ? document.activeElement.dataset.casualty : null;
  const casualties = roster.flatMap(faction => faction.defeated);
  setText(el.defeatedTotal, String(casualties.length));
  el.defeatedPieces.replaceChildren();
  if (!casualties.length) {
    el.defeatedPieces.textContent = t("ledgerNoLosses");
    if (focusedId) el.ledgerLosses.querySelector("summary").focus({ preventScroll: true });
    return;
  }
  for (const { side, defeated } of roster) {
    if (!defeated.length) continue;
    const group = document.createElement("div");
    group.className = `defeatedGroup ${side}`;
    const title = document.createElement("strong");
    title.textContent = sideLabel(side);
    group.append(title);
    const list = document.createElement("div");
    list.className = "defeatedList";
    for (const piece of defeated) list.append(defeatedPieceButton(piece));
    group.append(list);
    el.defeatedPieces.append(group);
  }
  if (focusedId) {
    const focused = el.defeatedPieces.querySelector(`[data-casualty="${CSS.escape(focusedId)}"]`);
    (focused || el.ledgerLosses.querySelector("summary")).focus({ preventScroll: true });
  }
}

function defeatedPieceButton(piece) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `defeatedPiece ${piece.side}`;
  button.dataset.casualty = piece.id;
  button.setAttribute("aria-controls", "characterInfo");
  button.innerHTML = `<strong>${piece.strength ?? "?"}</strong><span>${pieceName(piece)}</span>`;
  button.title = pieceText(piece);
  button.addEventListener("click", () => {
    state.infoPieceId = piece.id;
    render();
    focusTableElement(el.characterTitle);
  });
  return button;
}

function scheduleMoveAnimation(view) {
  const action = view.lastAction;
  if (!view.viewer || action?.type !== "pieceMoved" || action.id === state.seenMoveActionId) return;
  if (!Array.isArray(action.path) || action.path.length < 2) return;
  state.seenMoveActionId = action.id;
  requestAnimationFrame(() => playMoveAnimation(view, action));
}

function playMoveAnimation(view, action) {
  clearMoveAnimation();
  const regions = action.path
    .map((regionId) => el.board.querySelector(`[data-region="${regionId}"]`))
    .filter(Boolean);
  if (regions.length < 2) return;
  state.animatingMove = true;
  el.board.dataset.moveSide = action.side;
  regions.forEach((region) => region.classList.add("movePath"));
  regions[0].classList.add("moveFrom");
  regions[regions.length - 1].classList.add("moveTo");
  drawMoveTrail(regions);
  animateMovingPiece(view, action, regions[0], regions[regions.length - 1]);
  state.moveAnimationTimer = setTimeout(clearMoveAnimation, 760);
}

function clearMoveAnimation() {
  if (state.moveAnimationTimer) clearTimeout(state.moveAnimationTimer);
  state.moveAnimationTimer = null;
  state.animatingMove = false;
  delete el.board.dataset.moveSide;
  el.board.querySelectorAll(".movePath, .moveFrom, .moveTo").forEach((node) => {
    node.classList.remove("movePath", "moveFrom", "moveTo");
  });
  el.board.querySelectorAll(".moveOverlay, .moveGhost").forEach((node) => node.remove());
  el.board.querySelectorAll(".piece.moving").forEach((node) => {
    node.classList.remove("moving");
    node.style.transform = "";
  });
}

function drawMoveTrail(regions) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("moveOverlay");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", `0 0 ${el.board.scrollWidth} ${el.board.scrollHeight}`);
  svg.setAttribute("width", el.board.scrollWidth);
  svg.setAttribute("height", el.board.scrollHeight);
  const points = regions.map(regionCenter);
  for (let i = 0; i < points.length - 1; i += 1) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", points[i].x);
    line.setAttribute("y1", points[i].y);
    line.setAttribute("x2", points[i + 1].x);
    line.setAttribute("y2", points[i + 1].y);
    line.classList.add("moveTrail");
    svg.append(line);
  }
  el.board.prepend(svg);
}

function animateMovingPiece(view, action, fromRegion, toRegion) {
  const finalPiece = el.board.querySelector(`[data-piece="${action.pieceId}"]`);
  const moving = finalPiece || makeMoveGhost(view, action, toRegion);
  if (!moving) return;
  const from = regionCenter(fromRegion);
  const to = regionCenter(toRegion);
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  moving.classList.add("moving");
  moving.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(1.04)`, opacity: 0.9 },
    { transform: "translate(0, 0) scale(1.04)", opacity: 1 }
  ], {
    duration: 620,
    easing: "cubic-bezier(.2,.8,.2,1)"
  });
}

function makeMoveGhost(view, action, toRegion) {
  const piece = view.pieces.find((item) => item.id === action.pieceId);
  if (!piece) return null;
  const ghost = document.createElement("button");
  ghost.className = `piece ${action.side} moveGhost`;
  ghost.disabled = true;
  const power = piece.strength === null ? "?" : piece.strength;
  ghost.innerHTML = `<strong>${power}</strong><span>${pieceName(piece)}</span>`;
  const boardRect = el.board.getBoundingClientRect();
  const target = localRect(toRegion, boardRect);
  ghost.style.left = `${target.cx - 33}px`;
  ghost.style.top = `${target.cy - 16}px`;
  el.board.append(ghost);
  return ghost;
}

function regionCenter(region) {
  const boardRect = el.board.getBoundingClientRect();
  const rect = localRect(region, boardRect);
  return { x: rect.cx, y: rect.cy };
}

function renderDeployment(view) {
  const setup = view.status === "setup" && view.viewer ? view.setup?.own : null;
  const focusedPiece = el.deploymentRoster.contains(document.activeElement) ? document.activeElement.dataset.piece : null;
  el.deploymentStage.hidden = el.deploymentOrders.hidden = !setup;
  el.tactics.hidden = Boolean(setup);
  el.tacticsTab.href = setup ? "#deploymentOrders" : "#tactics";
  el.deploymentRoster.replaceChildren();
  el.turnBanner.hidden = Boolean(setup);
  if (!setup) {
    el.deploymentCards.replaceChildren();
    return;
  }

  const pieces = view.pieces.filter(piece => piece.alive && piece.side === view.viewer);
  const placed = Object.keys(setup.placements).length;
  const total = view.startSlots[view.viewer].length;
  const cardCount = setup.specialSelection.length;
  const cardTotal = 2;
  el.deploymentTitle.textContent = t("deploymentTitle", { side: sideLabel(view.viewer) });
  el.deploymentPrivacy.textContent = t("deploymentPrivacy");
  el.deploymentPieceCount.textContent = t("deploymentPieces", { count: placed, total });
  el.deploymentPieceMeter.max = total;
  el.deploymentPieceMeter.value = placed;
  el.deploymentCardCount.textContent = t("deploymentCards", { count: cardCount, total: cardTotal });
  el.deploymentCardMeter.max = cardTotal;
  el.deploymentCardMeter.value = cardCount;
  el.tacticsTab.textContent = t("specialCards");
  for (const piece of pieces) {
    const assignment = setup.placements[piece.id];
    const button = pieceButton(view, piece);
    button.classList.add("deploymentPiece");
    button.classList.toggle("inReserve", !assignment);
    button.setAttribute("aria-pressed", String(state.selectedPiece === piece.id));
    const name = document.createElement("strong");
    name.textContent = pieceName(piece);
    const location = document.createElement("small");
    location.textContent = assignment ? regionName(view.regions[assignment]) : t("deploymentUnplaced");
    const power = document.createElement("span");
    power.className = "deploymentPower";
    power.textContent = piece.strength ?? "?";
    power.setAttribute("aria-hidden", "true");
    button.setAttribute("aria-controls", "board");
    button.setAttribute("aria-label", `${name.textContent} · ${t("characterStrength", { value: power.textContent })} · ${location.textContent}`);
    button.replaceChildren(characterPortrait(piece, piece.side), name, location, power);
    el.deploymentRoster.append(button);
  }
  if (focusedPiece) {
    el.deploymentRoster.querySelector(`[data-piece="${CSS.escape(focusedPiece)}"]`)?.focus({ preventScroll: true });
  }
  const selected = pieces.find(piece => piece.id === state.selectedPiece);
  const available = selected && view.startSlots[view.viewer].some(regionId => setupCanPlace(view, regionId));
  const editable = !setup.ready;
  const canRemove = editable && selected && Boolean(setup.placements[selected.id]);
  const opponent = sideLabel(enemyOf(view.viewer));
  let order = t("deploymentHint");
  let next = cardCount < cardTotal ? "cards" : "";
  if (setup.ready) {
    order = t("deploymentWaiting", { side: opponent });
    next = "edit";
  } else if (selected) {
    order = t(available ? "deploymentSelectRegion" : "deploymentNoRegion", { piece: pieceName(selected) });
    next = available ? "map" : "";
  } else if (view.setup.canReady) {
    order = t("deploymentReady");
    next = "ready";
  } else if (placed === total) {
    order = t("deploymentCardsNeeded");
  }
  if (el.deploymentOrder.textContent !== order) el.deploymentOrder.textContent = order;
  el.deploymentNext.dataset.target = next;
  el.deploymentNext.hidden = !next;
  if (next) {
    el.deploymentNext.textContent = t({
      cards: "deploymentGoCards",
      map: "deploymentGoMap", ready: "deploymentGoConfirm", edit: "editSetup"
    }[next]);
  }
  el.setupRandom.textContent = t("randomize");
  el.setupClear.textContent = t("clear");
  el.setupReady.textContent = t("deploymentConfirm");
  el.setupEdit.textContent = t("editSetup");
  el.setupRandom.disabled = !editable;
  el.setupClear.disabled = !editable || placed === 0;
  el.deploymentRemove.hidden = !canRemove;
  if (canRemove) el.deploymentRemove.textContent = t("deploymentRemove", { piece: pieceName(selected) });
  el.setupReady.disabled = !editable || !view.setup.canReady;
  el.setupReady.hidden = setup.ready;
  el.setupEdit.hidden = !setup.ready;
  el.deploymentBackToRoster.hidden = !editable || placed === total;
  el.deploymentBackToRoster.textContent = t("deploymentGoRoster");
  el.deploymentReadyHint.textContent = setup.ready ? t("deploymentConfirmed") :
    view.setup.canReady ? t("deploymentStartWhenReady") :
    placed < total ? t("deploymentPiecesLeft", { count: total - placed }) : t("deploymentCardsNeeded");
  renderDeploymentCards(view, setup, opponent);
}

function renderSpecials(view) {
  el.specials.innerHTML = "";
  el.specials.classList.toggle("waitingArea", view.status === "playing" && view.turn !== view.viewer && !view.battle);
  if (view.status === "setup") return;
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

function renderDeploymentCards(view, setup, opponent) {
  const cards = SPECIAL_CARDS[view.viewer] || [];
  const selected = new Set(setup.specialSelection);
  const focusedCard = el.deploymentCards.contains(document.activeElement) ? document.activeElement.dataset.setupCard : null;
  el.deploymentOrdersTitle.textContent = t("specialCards");
  const cardHint = setup.ready ? "deploymentCardsConfirmed" :
    selected.size === 2 ? "deploymentChangeCards" : "deploymentCardHint";
  el.deploymentCardHint.textContent = t(cardHint);
  el.deploymentCards.replaceChildren();
  for (const card of cards) {
    const { id } = card;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "specialCard";
    button.dataset.setupCard = id;
    button.setAttribute("aria-pressed", String(selected.has(id)));
    button.innerHTML = `<strong>${specialName(card)}</strong><span>${specialText(card)}</span>`;
    button.disabled = setup.ready || (!selected.has(id) && selected.size >= 2);
    button.addEventListener("click", () => {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      submitAction({ type: "setSpecialSelection", cards: [...next] });
    });
    el.deploymentCards.append(button);
  }
  if (focusedCard) {
    el.deploymentCards.querySelector(`[data-setup-card="${CSS.escape(focusedCard)}"]`)?.focus({ preventScroll: true });
  }
  const opponentCards = view.specials[enemyOf(view.viewer)]?.selected || [];
  const opponentReady = view.setup.opponentReady;
  const status = t(opponentReady ? "deploymentOpponentReady" : "deploymentOpponentWaiting", { side: opponent });
  el.deploymentOpponentState.parentElement.dataset.ready = String(opponentReady);
  if (el.deploymentOpponentState.textContent !== status) el.deploymentOpponentState.textContent = status;
  el.deploymentOpponentCards.hidden = !opponentCards.length;
  el.deploymentOpponentCards.textContent = opponentCards.map(specialName).join(" · ");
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

function renderHand(view, choice) {
  el.hand.replaceChildren();
  el.hand.classList.toggle("handPlayable", Boolean(choice));
  if (el.combatSection.hidden) return;
  const pending = pendingDuelCard(view, choice);
  for (const card of choice?.cards ?? view.hand) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `card ${card.side}`;
    button.dataset.cardId = card.id;
    button.setAttribute("aria-controls", "cardInfo");
    const number = card.kind === "number";
    button.setAttribute("aria-label", number ? cardTypeLabel(card) : `${cardName(card)} · ${cardTypeLabel(card)}`);
    button.append(combatCardFace(card));
    if (!number) {
      const name = document.createElement("strong");
      name.textContent = cardName(card);
      button.append(name);
    }
    button.title = cardText(card);
    if (!choice) button.classList.add("inspectOnly");
    if (pending) button.setAttribute("aria-disabled", "true");
    button.addEventListener("click", event => {
      if (pendingDuelCard(view, choice)) return;
      state.infoCard = { id: card.id, source: choice?.action || "hand" };
      updateHandSelection();
      renderCardInfo(view, choice);
      const confirm = el.cardInfo.querySelector(".cardInfoAction:not([disabled])");
      if (!event.detail && confirm) focusTableElement(confirm);
      else if (matchMedia("(any-pointer: coarse)").matches) el.cardInfo.scrollIntoView({ block: "nearest" });
    });
    el.hand.append(button);
  }
  updateHandSelection(pending?.cardId);
}

function updateHandSelection(cardId = state.infoCard?.id) {
  for (const button of el.hand.children) {
    const selected = button.dataset.cardId === cardId;
    button.classList.toggle("selectedCard", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function canPlayCombatCard(view) {
  const gandalfWait = view.battle?.phase === "cards" &&
    view.battle.fellowshipPiece === "gandalf" &&
    view.battle.sauronPiece !== "warg" &&
    !view.battle.cards.sauron &&
    view.viewer === SIDES.FELLOWSHIP;
  return Boolean(view.viewer && !playbackActive() && !state.animatingMove && view.battle?.phase === "cards" &&
    !view.battle.cards[view.viewer] && !gandalfWait && view.status === "playing");
}

function duelCardChoice(view) {
  if (canPlayCombatCard(view)) return { action: "playCard", cards: view.hand };
  if (view.viewer && !playbackActive() && !state.animatingMove && view.battle?.phase === "magic" &&
      view.battle.magicPending?.[0] === view.viewer) {
    return { action: "chooseMagic", cards: view.discards[view.viewer] };
  }
  return null;
}

function renderDuelOrders(view, choice) {
  const active = document.activeElement;
  const hadDuelFocus = el.duelOrders.contains(active);
  const focusedCard = el.hand.contains(active) ? active.dataset.cardId : null;
  const focusedConfirm = el.cardInfo.contains(active) && active.classList.contains("cardInfoAction");
  const priorPhase = el.duelOrders.dataset.phase;
  const priorAction = el.combatSection.dataset.choice;
  const show = Boolean(view.viewer && (view.battle || !el.duelStage.hidden) && view.status !== "setup" &&
    (view.status === "playing" || playbackActive()));
  el.duelOrders.hidden = el.battleTitle.hidden = el.battle.hidden = !show;
  el.duelOrders.dataset.phase = show ? (playbackActive() ? "replay" : view.battle.phase) : "";
  el.combatSection.hidden = !view.viewer || view.status === "setup";
  el.combatSection.dataset.choice = choice?.action || "";
  if (priorAction !== el.combatSection.dataset.choice) state.infoCard = null;
  const area = choice ? el.duelOrders : el.combatReserve;
  if (el.combatSection.parentElement !== area) area.append(el.combatSection);
  if (show) {
    el.tacticsTab.href = "#duelOrders";
    setText(el.tacticsTab, t("battle"));
    renderBattle(view, choice);
  } else {
    el.battle.replaceChildren();
  }
  setText(el.handTitle, choice ? t(choice.action === "chooseMagic" ? "duelDiscardCount" : "duelHandCount", {
    count: choice.cards.length
  }) : t("combatCards"));
  renderHand(view, choice);
  renderCardInfo(view, choice);
  if (active !== document.activeElement && !el.app.inert && !state.coverVisible) {
    let target = null;
    if (focusedCard && priorAction === el.combatSection.dataset.choice) target = handButton(focusedCard);
    if (focusedConfirm) target = el.cardInfo.querySelector(".cardInfoAction:not([disabled])");
    if (hadDuelFocus && !target && show && priorPhase === el.duelOrders.dataset.phase) {
      target = [...el.battle.querySelectorAll("button:enabled")].find(button => button.textContent === active.textContent);
    }
    if (target) target.focus({ preventScroll: true });
    else if (hadDuelFocus) focusTableElement(show ? el.battleTitle : el.board.closest(".mapColumn"));
  }
}

function handButton(id) {
  return el.hand.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
}

function renderDuelStage(view) {
  const event = state.playback.activeEvent;
  const battle = view.battle;
  const cardReveal = event?.type === "cardReveal";
  const opening = event && state.playback.events.slice(0, state.playback.index + 1)
    .findLast(item => item.type === "battleStart");
  if (!view.viewer || (!battle && !opening && !cardReveal)) {
    el.duelStage.hidden = true;
    el.duelLineup.replaceChildren();
    return;
  }

  const regionId = (cardReveal ? event.region : undefined) ?? battle?.region ?? opening?.region;
  const region = view.regions[regionId];
  el.duelStage.dataset.stage = cardReveal ? "cards" : "characters";
  el.duelStage.dataset.landscape = duelLandscape(region);
  el.duelTitle.textContent = region ? t("duelLocation", { region: regionName(region) }) : t("battle");
  el.duelCaption.hidden = !cardReveal;
  el.duelCaption.textContent = cardReveal ? t("duelCards") : "";
  if (cardReveal) {
    setDuelPair(...revealedDuelCards(event));
  } else {
    const attacker = battle ? view.pieces.find(piece => piece.id === battle.attacker) : opening.attacker;
    const defender = battle ? view.pieces.find(piece => piece.id === battle.defender) : opening.defender;
    const attackingSide = attacker?.side || view.turn;
    setDuelPair(
      duelCombatant(attacker, attackingSide, "duelAttacker"),
      duelCombatant(defender, defender?.side || enemyOf(attackingSide), "duelDefender", battle?.phase === "targetChoice")
    );
  }
  el.duelStage.hidden = false;
  return region?.id;
}

function duelLandscape(region) {
  if (region?.mountain) return "mountains";
  switch (region?.id) {
    case "fangorn":
    case "mirkwood": return "woodland";
    case "mordor":
    case "dagorlad": return "ashlands";
    default: return "plains";
  }
}

function setDuelPair(first, second) {
  const divider = document.createElement("span");
  divider.className = "duelDivider";
  divider.setAttribute("aria-hidden", "true");
  el.duelLineup.replaceChildren(first, divider, second);
}

function duelCombatant(piece, side, role, pending = false) {
  const tile = document.createElement("div");
  tile.className = `duelUnit ${side}`;
  const copy = document.createElement("div");
  copy.className = "duelUnitCopy";
  const label = document.createElement("small");
  label.textContent = `${t(role)} · ${sideLabel(side)}`;
  const title = document.createElement("strong");
  title.textContent = pending ? t("duelSelectTarget") : (piece ? pieceName(piece) : t("hidden"));
  copy.append(label, title);
  if (piece && piece.name !== "Hidden" && piece.strength !== null) {
    const power = document.createElement("span");
    power.className = "duelStrength";
    power.textContent = t("characterStrength", { value: piece.strength });
    copy.append(power);
  }
  tile.append(characterPortrait(piece, side), copy);
  return tile;
}

function renderBattle(view, choice) {
  const event = state.playback.activeEvent;
  if (playbackActive()) {
    setText(el.battleTitle, t("eventPlaybackTitle"));
    el.battle.textContent = event ? eventMessage(event, view) : t("encounterReplay");
    if (event?.type === "cardReveal") {
      const row = document.createElement("div");
      row.className = "compactReveal";
      row.setAttribute("aria-hidden", "true");
      row.append(...revealedDuelCards(event));
      el.battle.append(row);
    }
    return;
  }
  if (view.battle.phase === "cards" || view.battle.phase === "magic") {
    renderDuelCardStatus(view, choice);
    return;
  }
  const actor = battleActor(view);
  setText(el.battleTitle, actor && actor !== view.viewer
    ? t("waitingAction", { side: sideLabel(actor) }) : t("duelDecision"));
  if (view.battle.phase === "targetChoice") {
    const attacker = view.pieces.find((piece) => piece.id === view.battle.attacker);
    el.battle.textContent = view.viewer === actor ? t("chooseBattleTarget") : "";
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
  if (view.battle.phase === "samReplace") {
    el.battle.textContent = t("samPrompt");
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
    el.battle.textContent = t("samBoostPrompt");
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
  if (view.battle.phase === "saruman") {
    el.battle.textContent = t("sarumanNoCardsPrompt");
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
    el.battle.textContent = t("gwaihirPrompt");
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
    el.battle.textContent = t("mayRetreat", { side: sideLabel(side) });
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
  el.battle.textContent = "";
}

function renderDuelCardStatus(view, choice) {
  const magic = view.battle.phase === "magic";
  const status = battleCardsBannerState(view);
  const title = magic ? (choice ? t("magicDetail") : t("mustReplaceMagic", { side: sideLabel(battleActor(view)) }))
    : choice ? t("chooseCombatCard") : status.title;
  setText(el.battleTitle, title);
  const seats = document.createElement("ul");
  seats.className = "duelCardSeats";
  seats.setAttribute("aria-label", t("combatCards"));
  for (const side of [view.viewer, enemyOf(view.viewer)]) {
    const card = view.battle.cards[side];
    const known = card && card.name !== "Chosen";
    const replacement = side === view.viewer && view.battle.effectiveCards?.[side];
    const seat = document.createElement("li");
    seat.className = `duelCardSeat ${side}`;
    seat.dataset.cardState = card ? "sealed" : "open";
    const seal = document.createElement("span");
    seal.className = "duelCardSeal";
    seal.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "duelCardSeatCopy";
    const faction = document.createElement("small");
    faction.textContent = side === view.viewer ? t("yourSide", { side: sideLabel(side) }) : sideLabel(side);
    const message = document.createElement("strong");
    if (known && side !== view.viewer) {
      message.textContent = t("duelCardShown", { card: duelCardLabel(card) });
    } else if (known && replacement && replacement.id !== card.id) {
      message.textContent = t("duelCardReplaced", { original: duelCardLabel(card), card: duelCardLabel(replacement) });
    } else if (known) {
      message.textContent = t("duelCardNamed", { card: duelCardLabel(card) });
    } else {
      message.textContent = t(card ? "duelCardSealed" : "duelCardOpen");
    }
    label.append(faction, message);
    seat.append(seal, label);
    seats.append(seat);
  }
  el.battle.replaceChildren(seats);
  if (!magic && !choice && status.detail) {
    const detail = document.createElement("p");
    detail.className = "duelOrderHint";
    detail.textContent = status.detail;
    el.battle.append(detail);
  }
}

function duelCardLabel(card) {
  return card.kind === "number" ? cardTypeLabel(card) : cardName(card);
}

function cardSummary(card) {
  if (!card) return "";
  if (card.name === "Chosen") return t("chosen");
  if (card.kind === "number") return `${cardName(card)} (${t("strength", { value: card.value })})`;
  return `${cardName(card)} (${t("text")})`;
}

function eventMessage(event, view) {
  if (!event) return "";
  if (event.type === "battleStart") {
    return t("eventBattleStart", { attacker: pieceName(event.attacker), defender: pieceName(event.defender), region: regionName(view.regions[event.region]) });
  }
  if (event.type === "reveal") {
    return t("eventReveal", { pieces: (event.pieces || []).map((piece) => pieceName(piece)).join(" / ") });
  }
  if (event.type === "ability") {
    return t(`eventAbility_${event.ability}`, { source: pieceName(event.source), targets: (event.targets || []).map((piece) => pieceName(piece)).join(" / ") });
  }
  if (event.type === "cardReveal") {
    return t("eventCardReveal", {
      fellowship: cardName(event.cards?.fellowship),
      sauron: cardName(event.cards?.sauron)
    });
  }
  if (event.type === "battleResult") {
    const defeated = (event.defeated || []).map((piece) => pieceName(piece)).join(" / ");
    return defeated ? t("eventBattleResult", { defeated }) : t("eventBattleNoDefeat");
  }
  if (event.type === "defeat") return t("eventDefeat", { piece: pieceName(event.piece) });
  if (event.type === "retreat") return t("eventRetreat", { piece: pieceName(event.piece), region: regionName(view.regions[event.to]) });
  if (event.type === "win") {
    const result = resultDetails({ ...view, winner: event.side, reason: event.reason });
    return t("eventWin", { side: sideLabel(event.side), reason: result.reason });
  }
  return "";
}

function revealedDuelCards(event) {
  return [SIDES.FELLOWSHIP, SIDES.SAURON].map(side => revealedDuelCard(side, event.cards?.[side], event.effectiveCards?.[side]));
}

function revealedDuelCard(side, card, effective) {
  const box = document.createElement("div");
  box.className = `duelUnit ${side}`;
  const copy = document.createElement("div");
  copy.className = "duelUnitCopy";
  const faction = document.createElement("small");
  faction.textContent = sideLabel(side);
  const name = document.createElement("strong");
  name.textContent = !card ? t("none") : card.kind === "number" ? cardTypeLabel(card) : cardName(card);
  copy.append(faction, name);
  if (card) {
    if (effective && effective.id !== card.id) {
      const replacement = document.createElement("span");
      replacement.className = "duelStrength";
      replacement.textContent = t("duelReplacement", { card: cardName(effective) });
      copy.append(replacement);
    }
    box.append(combatCardFace(card));
  }
  box.append(copy);
  return box;
}

function cardTypeLabel(card) {
  return card.kind === "number" ? t("strength", { value: card.value }) : t("text");
}

function combatCardFace(card) {
  const face = document.createElement("span");
  face.className = `cardPortrait ${card.side}`;
  face.setAttribute("aria-hidden", "true");
  if (card.kind === "number") {
    face.classList.add("numberCard");
    face.textContent = card.value;
  } else if (!applySprite(face, "/resources/combat_cards.webp", cardArt.image, cardArt.byKey.get(card.id))) {
    face.classList.add("textCard");
    face.textContent = "◆";
  }
  return face;
}

function renderCardInfo(view, choice = null) {
  if (el.combatSection.hidden) {
    el.cardInfo.replaceChildren();
    return;
  }
  const pending = pendingDuelCard(view, choice);
  const card = choice ? choice.cards.find(item => item.id === (pending?.cardId || state.infoCard?.id)) : findInspectedCard(view);
  if (!card) {
    const hint = document.createElement("p");
    const message = !choice ? "chooseCardInfo" : !choice.cards.length ? "duelNoCards"
      : choice.action === "chooseMagic" ? "duelReviewMagic" : "duelReviewCard";
    hint.textContent = t(message);
    el.cardInfo.replaceChildren(hint);
    el.cardInfo.dataset.selected = "false";
    return;
  }
  el.cardInfo.dataset.selected = "true";
  describeCombatCard(el.cardInfo, card);
  if (choice) {
    const play = document.createElement("button");
    play.type = "button";
    play.className = "primary cardInfoAction";
    play.textContent = t(pending ? "duelCardSubmitting" : choice.action === "chooseMagic" ? "duelConfirmMagic" : "playInspectedCard");
    play.setAttribute("aria-disabled", String(Boolean(pending)));
    play.addEventListener("click", () => confirmDuelCard(view, choice, card.id));
    el.cardInfo.append(play);
  }
}

function pendingDuelCard(view, choice) {
  const request = state.pendingDuelCard;
  return request && request.gameId === view.id && request.side === view.viewer && request.type === choice?.action ? request : null;
}

async function confirmDuelCard(view, choice, cardId) {
  if (pendingDuelCard(view, choice)) return;
  const request = { gameId: view.id, side: view.viewer, type: choice.action, cardId };
  state.pendingDuelCard = request;
  renderDuelOrders(view, choice);
  try {
    if (!await submitAction({ type: request.type, cardId })) {
      const latest = safePassView(currentView());
      const available = duelCardChoice(latest);
      if (pendingDuelCard(latest, available) === request && available.cards.some(card => card.id === cardId)) {
        state.infoCard = { id: cardId, source: request.type };
      }
    }
  } finally {
    if (state.pendingDuelCard === request) {
      state.pendingDuelCard = null;
      if (currentView().id === request.gameId) render();
    }
  }
}

function describeCombatCard(container, card) {
  container.innerHTML = `
    <div class="cardMeta">
      <strong>${card.kind === "number" ? t("strengthCard") : cardName(card)}</strong>
      <span>${sideLabel(card.side)} · ${cardTypeLabel(card)}</span>
    </div>
    <p>${cardText(card)}</p>
  `;
  container.prepend(combatCardFace(card));
}

function findInspectedCard(view) {
  if (!state.infoCard) return null;
  const collections = [
    ...(view.hand || []),
    ...Object.values(view.discards || {}).flat()
  ];
  if (view.battle?.cards) collections.push(...Object.values(view.battle.cards).filter(Boolean));
  return collections.find((card) => card.id === state.infoCard.id) || null;
}

function renderDiscards(roster) {
  const focusedId = el.discards.contains(document.activeElement) ? document.activeElement.dataset.discard : null;
  const allDiscards = roster.flatMap(faction => faction.discards);
  const inspected = allDiscards.find(card => card.id === state.ledgerCardId);
  setText(el.discardsTotal, String(allDiscards.length));
  el.discardInfo.hidden = !inspected;
  if (inspected) {
    const description = `${inspected.id}:${getLanguage()}:${Boolean(cardArt.image)}`;
    if (el.discardInfo.dataset.description !== description) {
      describeCombatCard(el.discardInfo, inspected);
      el.discardInfo.dataset.description = description;
    }
  } else {
    state.ledgerCardId = null;
    delete el.discardInfo.dataset.description;
    el.discardInfo.replaceChildren();
  }
  el.discards.replaceChildren();
  for (const { side, discards } of roster) {
    const stack = document.createElement("div");
    stack.className = `discardStack ${side}`;
    const title = document.createElement("strong");
    title.textContent = sideLabel(side);
    stack.append(title);
    const cards = document.createElement("div");
    cards.className = "discardPills";
    if (!discards.length) {
      cards.textContent = t("ledgerNoDiscards");
    }
    for (const card of discards) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "discardCard";
      button.dataset.discard = card.id;
      button.setAttribute("aria-pressed", String(inspected?.id === card.id));
      button.setAttribute("aria-controls", "discardInfo");
      button.textContent = cardName(card);
      button.addEventListener("click", () => {
        state.ledgerCardId = state.ledgerCardId === card.id ? null : card.id;
        renderDiscards(roster);
        if (state.ledgerCardId) el.discardInfo.scrollIntoView({ block: "nearest" });
      });
      cards.append(button);
    }
    stack.append(cards);
    el.discards.append(stack);
  }
  if (focusedId) {
    const focused = el.discards.querySelector(`[data-discard="${CSS.escape(focusedId)}"]`);
    (focused || el.ledgerDiscards.querySelector("summary")).focus({ preventScroll: true });
  }
}

function renderLog(view) {
  el.log.replaceChildren();
  const lines = view.log.length ? [...view.log].reverse() : [t("ledgerNoLog")];
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    el.log.append(item);
  }
}

function resultDetails(view) {
  let site = null;
  let reason = view.reason;
  switch (reason) {
    case "Frodo reached Mordor.":
      site = "mordor";
      reason = t("resultFrodoArrived");
      break;
    case "Three Sauron characters reached the Shire.":
      site = "shire";
      reason = t("resultShireTaken");
      break;
    case "Frodo was defeated.":
      site = view.lastEvents?.find(event => event.type === "defeat" && event.piece?.id === "frodo")?.locationBeforeDefeat;
      reason = t("resultFrodoLost");
      break;
    case "Fellowship has no legal move.":
    case "Sauron has no legal move.":
      reason = t("resultNoMove", { side: sideLabel(enemyOf(view.winner)) });
      break;
  }
  const move = view.lastEvents?.findLast(event => ["move", "specialMove", "retreat"].includes(event.type)) || view.lastAction;
  const from = view.regions[move?.from];
  const to = view.regions[move?.to];
  return {
    winner: t("resultWinner", { side: sideLabel(view.winner) }),
    reason: reason || "",
    site: view.regions[site] ? site : null,
    march: from && to ? t("resultRoute", { from: regionName(from), to: regionName(to) }) : ""
  };
}

function renderResultBoard(view, result) {
  const legend = document.getElementById("mapDestination");
  legend.hidden = Boolean(result && !result.site);
  el.resultBoardBar.hidden = !result;
  if (!result) return;
  legend.textContent = t("resultSite");
  el.resultBoardBar.dataset.winner = view.winner;
  el.resultBoardTitle.textContent = t("resultBoardTitle");
  el.resultBoardDetail.textContent = result.site
    ? t("resultSiteDetail", { region: regionName(view.regions[result.site]) })
    : result.march;
  el.reviewResult.textContent = t("showResult");
}

function renderResultOverlay(view, result) {
  if (!result || state.dismissedResultGameId === view.id) {
    el.resultOverlay.close();
    return;
  }
  el.resultOverlay.dataset.winner = view.winner;
  el.resultWinner.textContent = result.winner;
  el.resultVerdict.hidden = state.mode === "local" || !view.viewer;
  el.resultVerdict.textContent = t(view.viewer === view.winner ? "victory" : "defeat");
  el.resultTitle.textContent = t(view.winner === SIDES.FELLOWSHIP ? "resultDawn" : "resultShadow");
  el.resultText.textContent = result.reason;
  el.resultMapSummary.hidden = !result.site && !result.march;
  el.resultSiteRow.hidden = !result.site;
  el.resultSiteLabel.textContent = t("resultSite");
  el.resultSite.textContent = result.site ? regionName(view.regions[result.site]) : "";
  el.resultMarchRow.hidden = !result.march;
  el.resultMarchLabel.textContent = t("resultMarch");
  el.resultMarch.textContent = result.march;
  el.resultMusterTitle.textContent = t("resultMuster");
  el.resultMusterRows.replaceChildren(...[SIDES.FELLOWSHIP, SIDES.SAURON].map(side => resultMusterRow(view, side)));
  el.closeResult.textContent = t("viewBoard");
  el.restartGame.textContent = t(state.mode === "online" ? "restartRoom" : "resultRematch");
  if (!el.resultOverlay.open) {
    el.resultOverlay.showModal();
    el.resultTitle.focus({ preventScroll: true });
  }
}

function resultMusterRow(view, side) {
  const pieces = view.pieces.filter(piece => piece.side === side);
  const alive = pieces.filter(piece => piece.alive).length;
  const row = document.createElement("div");
  row.className = `resultMusterRow ${side}`;
  const term = document.createElement("dt");
  term.textContent = sideLabel(side);
  const tally = document.createElement("dd");
  const marks = document.createElement("span");
  marks.className = "resultMusterMarks";
  marks.setAttribute("aria-hidden", "true");
  for (let index = 0; index < pieces.length; index += 1) {
    const mark = document.createElement("i");
    mark.classList.toggle("standing", index < alive);
    marks.append(mark);
  }
  const number = document.createElement("b");
  number.textContent = `${alive} / ${pieces.length}`;
  tally.append(marks, number);
  row.append(term, tally);
  return row;
}

async function submitAction(action) {
  if (state.animatingMove || playbackActive()) return false;
  const isSetup = (state.mode === "online" ? state.online.game : state.localGame)?.status === "setup";
  if (state.mode === "computer" && !isSetup && computerCanAct()) return false;
  const room = state.online;
  if (room && isSetup && state.pendingOnlineSetup?.code === room.code &&
      state.pendingOnlineSetup.playerId === room.playerId) return false;
  state.selectedPiece = null;
  state.infoPieceId = null;
  state.infoCard = null;
  if (state.mode === "local" || state.mode === "computer") {
    const before = state.viewSide;
    const side = state.mode === "computer" ? state.computer.humanSide : state.viewSide;
    const result = applyAction(state.localGame, side, action);
    if (!result.ok) {
      alert(result.error);
      return false;
    }
    if (state.mode === "computer") {
      render();
      return true;
    }
    const after = localWaitingSide() || state.localGame.turn;
    if (state.localGame.status !== "game_over" && before !== after) {
      showPass(after);
    } else {
      render();
    }
    return true;
  }
  if (isSetup) state.pendingOnlineSetup = room;
  try {
    const response = await fetch(`/api/rooms/${room.code}/actions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ playerId: room.playerId, action })
    });
    const data = await response.json();
    if (!isCurrentRoom(room)) return false;
    if (!response.ok) {
      alert(data.error);
      render();
      return false;
    }
    if (data.version >= state.online.version) state.online = data;
    render();
    return true;
  } catch {
    if (isCurrentRoom(room)) {
      alert(t("roomActionFailed"));
      render();
    }
    return false;
  } finally {
    if (state.pendingOnlineSetup === room) state.pendingOnlineSetup = null;
  }
}

function isCurrentRoom({ code, playerId }) {
  return state.mode === "online" && state.online?.code === code && state.online.playerId === playerId;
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
  state.infoPieceId = state.infoCard = state.ledgerCardId = null;
  for (const details of [el.ledgerLosses, el.ledgerDiscards, el.ledgerLog]) details.open = false;
  el.overlayTitle.textContent = t("passTitle", { side: sideLabel(side) });
  el.overlayText.textContent = t("passText", { side: sideLabel(side) });
  el.confirmPass.textContent = t("enterView", { side: sideLabel(side) });
  el.overlay.dataset.side = side;
  el.overlay.dataset.phase = state.localGame.status;
  el.app.inert = true;
  el.overlay.classList.remove("hidden");
  render();
  el.confirmPass.focus({ preventScroll: true });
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
  hideHandoff();
  render();
  const map = el.board.closest(".mapColumn");
  if (state.localGame.status === "setup") focusTableElement(el.deploymentTitle);
  else if (!el.duelOrders.hidden) focusTableElement(el.battleTitle);
  else map.focus({ preventScroll: true });
}

function hideHandoff() {
  el.overlay.classList.add("hidden");
  el.app.inert = false;
}

el.confirmPass.addEventListener("click", enterCurrentLocalView);

el.marchObjectives.addEventListener("click", event => {
  const button = event.target.closest("[data-objective]");
  if (!button) return;
  const landmark = el.board.querySelector(`[data-region="${button.dataset.objective}"]`);
  landmark?.focus({ preventScroll: true });
  landmark?.scrollIntoView({ block: "nearest" });
});

function focusTableElement(target) {
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

el.tacticsTab.addEventListener("click", event => {
  if (el.duelOrders.hidden) return;
  event.preventDefault();
  focusTableElement(el.battleTitle);
});

el.combatSection.addEventListener("keydown", event => {
  const view = safePassView(currentView());
  const choice = duelCardChoice(view);
  if (event.key !== "Escape" || !choice || !state.infoCard || pendingDuelCard(view, choice)) return;
  const selected = handButton(state.infoCard.id);
  state.infoCard = null;
  updateHandSelection();
  renderCardInfo(view, choice);
  focusTableElement(selected);
});

el.mapInspect.addEventListener("click", () => focusTableElement(el.characterTitle));
el.locateCharacter.addEventListener("click", () => {
  const piece = el.board.querySelector(`.piece[data-piece="${CSS.escape(state.infoPieceId)}"]`);
  focusTableElement(piece);
});

el.deploymentNext.addEventListener("click", () => {
  const targets = {
    map: el.board.querySelector(".setupDestination"),
    cards: el.deploymentOrdersTitle,
    ready: el.setupReady,
    edit: el.setupEdit
  };
  focusTableElement(targets[el.deploymentNext.dataset.target]);
});

el.deploymentBackToRoster.addEventListener("click", () => {
  focusTableElement(el.deploymentRoster.querySelector(".inReserve"));
});

el.deploymentStage.closest(".mapColumn").addEventListener("keydown", event => {
  if (el.deploymentStage.hidden || !state.selectedPiece || event.key !== "Escape") return;
  const id = state.selectedPiece;
  state.selectedPiece = null;
  render();
  focusTableElement(el.deploymentRoster.querySelector(`[data-piece="${CSS.escape(id)}"]`));
  event.preventDefault();
});

el.board.addEventListener("keydown", event => {
  const targets = [...el.board.querySelectorAll(".marchTarget, .setupDestination")];
  if (!targets.length) return;
  if (event.key === "Escape" && el.deploymentStage.hidden) {
    const selected = el.board.querySelector(".marchMovable[aria-pressed='true']");
    state.selectedPiece = null;
    selected?.focus({ preventScroll: true });
    render();
    event.preventDefault();
    return;
  }
  const index = targets.indexOf(event.target);
  const direction = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  if (index < 0 || !direction) return;
  targets[(index + direction + targets.length) % targets.length].focus();
  event.preventDefault();
});

el.setupRandom.addEventListener("click", () => submitAction({ type: "randomizeSetupPieces" }));
el.setupClear.addEventListener("click", () => submitAction({ type: "clearSetupPlacements" }));
el.deploymentRemove.addEventListener("click", async () => {
  const pieceId = state.selectedPiece;
  if (await submitAction({ type: "clearSetupPiece", pieceId })) {
    focusTableElement(el.deploymentRoster.querySelector(`[data-piece="${CSS.escape(pieceId)}"]`));
  }
});
el.setupReady.addEventListener("click", async () => {
  if (await submitAction({ type: "readySetup" }) && !el.deploymentOrders.hidden && !el.setupEdit.hidden) {
    focusTableElement(el.setupEdit);
  }
});
el.setupEdit.addEventListener("click", async () => {
  if (await submitAction({ type: "unreadySetup" }) && !el.deploymentOrders.hidden && !el.setupReady.hidden) {
    focusTableElement(el.setupReady);
  }
});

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
  el.coverLanguageSelect.innerHTML = "";
  for (const [code, label] of Object.entries(LANGUAGES)) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = label;
    option.selected = code === getLanguage();
    el.languageSelect.append(option);
    el.coverLanguageSelect.append(option.cloneNode(true));
  }
}

el.languageSelect.addEventListener("change", () => {
  setLanguage(el.languageSelect.value);
  el.coverLanguageSelect.value = el.languageSelect.value;
  render();
});

el.coverLanguageSelect.addEventListener("change", () => {
  setLanguage(el.coverLanguageSelect.value);
  el.languageSelect.value = el.coverLanguageSelect.value;
  render();
});

function setSelectedDifficulty(difficulty) {
  state.selectedDifficulty = DIFFICULTIES.includes(difficulty) ? difficulty : "normal";
  difficultyStorage.setItem("lotr-ai-difficulty", state.selectedDifficulty);
  el.difficultySelect.value = state.selectedDifficulty;
  el.coverDifficultySelect.value = state.selectedDifficulty;
  if (state.mode === "computer" && state.computer) state.computer.difficulty = state.selectedDifficulty;
  clearComputerTimer();
  render();
}

el.difficultySelect.addEventListener("change", () => {
  setSelectedDifficulty(el.difficultySelect.value);
});

el.coverDifficultySelect.addEventListener("change", () => {
  setSelectedDifficulty(el.coverDifficultySelect.value);
});

el.newLocal.addEventListener("click", () => {
  startLocalGame();
});

el.computerFellowship.addEventListener("click", () => {
  startComputerGame(SIDES.FELLOWSHIP);
});

el.computerSauron.addEventListener("click", () => {
  startComputerGame(SIDES.SAURON);
});

el.coverNewLocal.addEventListener("click", () => {
  startLocalGame();
});

el.coverComputerFellowship.addEventListener("click", () => {
  startComputerGame(SIDES.FELLOWSHIP);
});

el.coverComputerSauron.addEventListener("click", () => {
  startComputerGame(SIDES.SAURON);
});

el.coverCreateRoom.addEventListener("click", () => {
  createOnlineRoom();
});

el.coverJoinRoom.addEventListener("click", () => {
  joinOnlineRoom(el.coverRoomInput);
});

for (const [input, other] of [[el.coverRoomInput, el.roomInput], [el.roomInput, el.coverRoomInput]]) {
  input.addEventListener("input", () => {
    other.value = input.value;
    if (!state.pendingRoomEntry) state.roomEntryMessage = "";
    renderRoomEntry();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) joinOnlineRoom(input);
  });
}

function enterGame() {
  state.coverVisible = false;
  state.roomPoll?.abort();
  state.roomPoll = null;
  state.pendingRoomEntry = null;
  state.roomEntryMessage = "";
  state.pendingRoomSeat = null;
  state.roomSeatConflict = null;
  state.roomSeatMessage = "";
  state.roomCopyMessage = "";
  state.roomSyncMessage = "";
  el.roomBriefing.open = false;
  el.matchMenu.open = false;
  hideHandoff();
  el.resultOverlay.close();
  window.scrollTo(0, 0);
}

function startLocalGame() {
  enterGame();
  state.mode = "local";
  state.localGame = createGame();
  state.computer = null;
  state.online = null;
  clearEventPlayback();
  clearComputerTimer();
  state.viewSide = null;
  state.pendingViewSide = null;
  state.selectedPiece = null;
  state.dismissedResultGameId = null;
  render();
  showPass(state.localGame.turn);
}

function startComputerGame(humanSide = null) {
  enterGame();
  state.mode = "computer";
  state.localGame = createGame();
  state.online = null;
  clearEventPlayback();
  state.computer = humanSide ? { humanSide, aiSide: enemyOf(humanSide), difficulty: state.selectedDifficulty } : null;
  state.viewSide = humanSide;
  state.pendingViewSide = null;
  state.selectedPiece = null;
  state.dismissedResultGameId = null;
  clearComputerTimer();
  render();
}

function chooseComputerSide(side) {
  clearComputerTimer();
  state.computer = { humanSide: side, aiSide: enemyOf(side), difficulty: state.selectedDifficulty };
  state.viewSide = side;
  render();
}

el.createRoom.addEventListener("click", () => {
  createOnlineRoom();
});

function createOnlineRoom() {
  openOnlineRoom("/api/rooms");
}

el.joinRoom.addEventListener("click", () => {
  joinOnlineRoom(el.roomInput);
});

function joinOnlineRoom(input) {
  if (state.pendingRoomEntry) return;
  const code = input.value.trim().toUpperCase();
  if (!ROOM_CODE.test(code)) {
    state.roomEntryMessage = "roomInvalidCode";
    renderRoomEntry();
    input.focus();
    return;
  }
  const knownPlayer = getRememberedRoomPlayer(code);
  openOnlineRoom(`/api/rooms/${code}/join`, { playerId: knownPlayer });
}

async function openOnlineRoom(path, body) {
  if (state.pendingRoomEntry) return;
  const request = { method: "POST" };
  if (body) {
    request.headers = { "content-type": "application/json" };
    request.body = JSON.stringify(body);
  }
  state.pendingRoomEntry = request;
  state.roomEntryMessage = body ? "roomJoining" : "roomCreating";
  renderRoomEntry();
  try {
    const response = await fetch(path, request);
    if (state.pendingRoomEntry !== request) return;
    if (!response.ok) {
      state.roomEntryMessage = response.status === 404 && body ? "roomNotFound" : response.status === 409 && body ? "roomFull" : "roomEntryFailed";
      return;
    }
    const data = await response.json();
    if (state.pendingRoomEntry !== request) return;
    rememberRoomPlayer(data.code, data.playerId);
    clearEventPlayback();
    clearComputerTimer();
    enterGame();
    state.mode = "online";
    state.online = data;
    state.computer = null;
    state.selectedPiece = state.infoPieceId = state.infoCard = null;
    state.dismissedResultGameId = null;
    el.roomInput.value = data.code;
    render();
    if (el.roomLobby.hidden) {
      focusTableElement(data.game.status === "setup" ? el.deploymentTitle : document.querySelector("#mapTitle"));
    } else if (document.activeElement !== el.roomLobbyTitle) {
      focusTableElement(el.roomLobbyTitle);
    }
    pollRoom();
  } catch {
    if (state.pendingRoomEntry === request) state.roomEntryMessage = "roomEntryFailed";
  } finally {
    if (state.pendingRoomEntry === request) {
      state.pendingRoomEntry = null;
      renderRoomEntry();
    }
  }
}

function closeResult() {
  const view = currentView();
  state.dismissedResultGameId = view.id;
  el.resultOverlay.close();
  const site = el.board.querySelector(".resultRegion");
  const target = site || el.reviewResult;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "nearest", inline: "nearest" });
}

el.closeResult.addEventListener("click", closeResult);
el.resultOverlay.addEventListener("cancel", event => {
  event.preventDefault();
  closeResult();
});
el.reviewResult.addEventListener("click", () => {
  const view = currentView();
  if (view.status !== "game_over" || playbackActive()) return;
  state.dismissedResultGameId = null;
  renderResultOverlay(view, resultDetails(view));
});

async function restartCurrentGame() {
  if (state.mode === "local") {
    startLocalGame();
    return;
  }
  if (state.mode === "computer") {
    startComputerGame(state.computer?.humanSide || null);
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
  render();
}

el.restartGame.addEventListener("click", restartCurrentGame);

async function pollRoom() {
  if (state.roomPoll) return;
  const controller = new AbortController();
  const { signal } = controller;
  state.roomPoll = controller;
  while (!signal.aborted && state.mode === "online" && state.online) {
    const code = state.online.code;
    const playerId = state.online.playerId;
    const version = state.online.version;
    try {
      const response = await fetch(`/api/rooms/${code}?playerId=${playerId}&since=${version}`, { signal });
      if (signal.aborted || !isCurrentRoom({ code, playerId })) continue;
      if (response.status === 403 || response.status === 404) {
        state.roomSyncMessage = "roomUnavailable";
        render();
        break;
      }
      if (!response.ok) throw new Error("Room sync failed");
      const data = await response.json();
      if (!signal.aborted && isCurrentRoom({ code, playerId }) && data.version >= state.online.version) {
        state.roomSyncMessage = "";
        state.online = data;
        render();
      }
    } catch {
      if (signal.aborted) break;
      if (isCurrentRoom({ code, playerId }) && state.roomSyncMessage !== "roomReconnecting") {
        state.roomSyncMessage = "roomReconnecting";
        render();
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  if (state.roomPoll === controller) state.roomPoll = null;
}

function computerCanAct() {
  if (playbackActive() || state.mode !== "computer" || !state.computer || state.localGame.status === "game_over") return false;
  return legalActions(state.localGame, state.computer.aiSide).length > 0;
}

function scheduleComputerTurn() {
  if (state.aiTimer || state.aiThinking || state.animatingMove || !computerCanAct()) return;
  state.aiTimer = setTimeout(() => {
    state.aiTimer = null;
    runComputerTurn();
  }, 300 + Math.floor(Math.random() * 500));
}

async function runComputerTurn() {
  if (!computerCanAct()) return;
  const requestId = ++state.aiRequestId;
  const aiSide = state.computer.aiSide;
  const difficulty = state.computer.difficulty;
  state.aiThinking = true;
  render();
  const action = await requestComputerAction({
    requestId,
    game: structuredClone(state.localGame),
    side: aiSide,
    difficulty
  });
  if (requestId !== state.aiRequestId || state.mode !== "computer" || state.computer?.aiSide !== aiSide) return;
  state.aiThinking = false;
  if (!computerCanAct()) {
    render();
    return;
  }
  if (!action) {
    render();
    return;
  }
  const result = applyAction(state.localGame, aiSide, action);
  if (!result.ok) {
    console.warn("Computer action failed", action, result);
    render();
    return;
  }
  render();
}

function clearComputerTimer() {
  state.aiRequestId += 1;
  state.aiThinking = false;
  if (state.aiTimer) {
    clearTimeout(state.aiTimer);
    state.aiTimer = null;
  }
  if (state.aiWorker) {
    state.aiWorker.terminate();
    state.aiWorker = null;
  }
}

function requestComputerAction({ requestId, game, side, difficulty }) {
  if (!globalThis.Worker) {
    return Promise.resolve().then(() => fallbackComputerAction(game, side, difficulty));
  }
  const worker = ensureAiWorker();
  return new Promise((resolve) => {
    const handleMessage = (event) => {
      if (event.data?.requestId !== requestId) return;
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      if (event.data.error) {
        console.warn("Computer AI worker failed", event.data.error);
        resolve(null);
        return;
      }
      resolve(event.data.action || null);
    };
    const handleError = (event) => {
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
      console.warn("Computer AI worker error", event.message || event);
      worker.terminate();
      if (state.aiWorker === worker) state.aiWorker = null;
      resolve(fallbackComputerAction(game, side, difficulty));
    };
    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);
    worker.postMessage({ requestId, game, side, options: { difficulty } });
  });
}

function ensureAiWorker() {
  if (!state.aiWorker) {
    state.aiWorker = new Worker(new URL("./ai-worker.mjs", import.meta.url), { type: "module" });
  }
  return state.aiWorker;
}

async function fallbackComputerAction(game, side, difficulty) {
  const { chooseAiAction } = await import("./ai.mjs");
  return chooseAiAction(game, side, { difficulty });
}

el.viewFellowship.hidden = true;
el.viewSauron.hidden = true;
initLanguageSelect();
if (ROOM_CODE.test(inviteCode)) {
  el.roomInput.value = inviteCode;
  const coverRoom = el.coverInvite.parentElement;
  el.coverScreen.querySelector(".coverActions").before(coverRoom);
  coverRoom.append(el.coverCreateRoom);
  coverRoom.classList.add("invitedRoom");
}
state.viewSide = state.localGame.turn;
render();
