export const SIDES = {
  FELLOWSHIP: "fellowship",
  SAURON: "sauron"
};

export const REGIONS = {
  mordor: { id: "mordor", name: "Mordor", row: 0, col: 3, capacity: 4 },
  dagorlad: { id: "dagorlad", name: "Dagorlad", row: 1, col: 2, capacity: 2 },
  gondor: { id: "gondor", name: "Gondor", row: 1, col: 4, capacity: 2 },
  mirkwood: { id: "mirkwood", name: "Mirkwood", row: 2, col: 1, capacity: 2 },
  fangorn: { id: "fangorn", name: "Fangorn", row: 2, col: 3, capacity: 2 },
  rohan: { id: "rohan", name: "Rohan", row: 2, col: 5, capacity: 2 },
  highPass: { id: "highPass", name: "High Pass", row: 3, col: 0, capacity: 1, mountain: true },
  mistyMountains: { id: "mistyMountains", name: "Misty Mountains", row: 3, col: 2, capacity: 1, mountain: true },
  caradhras: { id: "caradhras", name: "Caradhras", row: 3, col: 4, capacity: 1, mountain: true },
  gapOfRohan: { id: "gapOfRohan", name: "Gap of Rohan", row: 3, col: 6, capacity: 1, mountain: true },
  rhudaur: { id: "rhudaur", name: "Rhudaur", row: 4, col: 1, capacity: 2 },
  eregion: { id: "eregion", name: "Eregion", row: 4, col: 3, capacity: 2 },
  enedwaith: { id: "enedwaith", name: "Enedwaith", row: 4, col: 5, capacity: 2 },
  arthedain: { id: "arthedain", name: "Arthedain", row: 5, col: 2, capacity: 2 },
  cardolan: { id: "cardolan", name: "Cardolan", row: 5, col: 4, capacity: 2 },
  shire: { id: "shire", name: "Shire", row: 6, col: 3, capacity: 4 }
};

const EDGES = {
  fellowship: {
    shire: ["arthedain", "cardolan"],
    arthedain: ["rhudaur", "eregion"],
    cardolan: ["eregion", "enedwaith"],
    rhudaur: ["highPass", "mistyMountains"],
    eregion: ["mistyMountains", "caradhras", "fangorn"],
    enedwaith: ["caradhras", "gapOfRohan"],
    highPass: ["mirkwood"],
    mistyMountains: ["mirkwood", "fangorn"],
    caradhras: ["fangorn", "rohan"],
    gapOfRohan: ["rohan"],
    mirkwood: ["dagorlad"],
    fangorn: ["dagorlad", "gondor"],
    rohan: ["gondor"],
    dagorlad: ["mordor"],
    gondor: ["mordor"],
    mordor: []
  },
  sauron: {
    mordor: ["dagorlad", "gondor"],
    dagorlad: ["mirkwood", "fangorn"],
    gondor: ["fangorn", "rohan"],
    mirkwood: ["mistyMountains", "highPass"],
    fangorn: ["mistyMountains", "caradhras"],
    rohan: ["caradhras", "gapOfRohan"],
    highPass: ["rhudaur"],
    mistyMountains: ["rhudaur", "eregion"],
    caradhras: ["eregion", "enedwaith"],
    gapOfRohan: ["enedwaith"],
    rhudaur: ["arthedain"],
    eregion: ["arthedain", "cardolan"],
    enedwaith: ["cardolan"],
    arthedain: ["shire"],
    cardolan: ["shire"],
    shire: []
  }
};

export const SPECIAL_ROUTES = [
  { from: "eregion", to: "fangorn", kind: "tunnel", label: "Moria", labelAt: "from", curve: -58, arrowYOffset: -14 },
  { from: "mirkwood", to: "fangorn", kind: "river", label: "Anduin", arrowOffset: 18, inset: 16 },
  { from: "fangorn", to: "rohan", kind: "river", label: "Anduin", arrowOffset: 18, inset: 16 }
];

const SPECIAL_EDGES = {
  fellowship: SPECIAL_ROUTES.map((route) => [route.from, route.to]),
  sauron: []
};

const START_SLOTS = {
  fellowship: ["shire", "shire", "shire", "shire", "arthedain", "cardolan", "rhudaur", "eregion", "enedwaith"],
  sauron: ["mordor", "mordor", "mordor", "mordor", "gondor", "dagorlad", "fangorn", "mirkwood", "rohan"]
};

const FELLOWSHIP = [
  ["frodo", "Frodo", 1, "When attacked, may retreat sideways at battle start. Cannot retreat when attacking or in mountains. Wins immediately by entering Mordor."],
  ["sam", "Sam", 2, "If with Frodo and Frodo is attacked first, may replace Frodo. Strength 5 while with Frodo. Text ignored by Warg."],
  ["pippin", "Pippin", 1, "When attacking, may retreat backward at battle start after reveal."],
  ["merry", "Merry", 2, "Immediately defeats the Witch King before cards."],
  ["gandalf", "Gandalf", 5, "If cards are played, Sauron chooses and reveals first; then Fellowship chooses."],
  ["aragorn", "Aragorn", 4, "May attack into any adjacent region, including sideways/backward, but not sideways in mountains."],
  ["legolas", "Legolas", 3, "Immediately defeats the Flying Nazgul before cards."],
  ["gimli", "Gimli", 3, "Immediately defeats the Orcs before cards."],
  ["boromir", "Boromir", 0, "In battle both characters are defeated immediately, except against Warg or Balrog in the Moria tunnel."]
];

const SAURON = [
  ["balrog", "Balrog", 5, "If in Caradhras when Fellowship uses Moria tunnel, may reveal to defeat that character before battle."],
  ["shelob", "Shelob", 5, "If Shelob defeats a Fellowship character outside Gondor, she returns to Gondor or is defeated if Gondor is blocked."],
  ["witchking", "Witch King", 5, "May move sideways to attack, never sideways in mountains. Frodo may retreat to Witch King's previous region after a sideways attack."],
  ["flyingnazgul", "Flying Nazgul", 3, "May move to any region occupied by exactly one Fellowship character; otherwise uses normal movement."],
  ["blackrider", "Black Rider", 3, "May move forward any number of regions to attack, without passing through enemies or full Sauron regions."],
  ["saruman", "Saruman", 4, "If battle reaches cards, Sauron may choose no cards; compare character strengths only."],
  ["orcs", "Orcs", 2, "When attacking, immediately defeat the first Fellowship character attacked this turn unless Fellowship text prevents it."],
  ["warg", "Warg", 2, "In battle, the Fellowship character text has no effect."],
  ["cavetroll", "Cave Troll", 9, "When cards are played, Sauron's card is ignored but still played and discarded."]
];

const CARDS = {
  fellowship: [
    ["f1", "1", "number", 1],
    ["f2", "2", "number", 2],
    ["f3", "3", "number", 3],
    ["f4", "4", "number", 4],
    ["f5", "5", "number", 5],
    ["fmagic", "Magic", "text", 0],
    ["fsacrifice", "Noble Sacrifice", "text", 0],
    ["fcloak", "Elven Cloak", "text", 0],
    ["fretreat", "Retreat", "text", 0]
  ],
  sauron: [
    ["s1", "1", "number", 1],
    ["s2", "2", "number", 2],
    ["s3", "3", "number", 3],
    ["s4", "4", "number", 4],
    ["s5", "5", "number", 5],
    ["s6", "6", "number", 6],
    ["smagic", "Magic", "text", 0],
    ["seye", "Eye of Sauron", "text", 0],
    ["sretreat", "Retreat", "text", 0]
  ]
};

export const SPECIAL_CARDS = {
  fellowship: [
    { id: "shadowfax", name: "Shadowfax", timing: "turn", text: "Before moving, move one Fellowship character forward once, then move that same character normally." },
    { id: "gandalfwhite", name: "Gandalf the White", timing: "skip", text: "Skip Fellowship turn to return defeated Gandalf to Fangorn." },
    { id: "kingrevealed", name: "A King Revealed", timing: "skip", text: "Skip Fellowship turn; reveal Aragorn and force one Sauron character to move next." },
    { id: "gwaihir", name: "Gwaihir the Windlord", timing: "battle", text: "At battle start, replace Fellowship text with immediate sideways/backward retreat. Not against Warg." }
  ],
  sauron: [
    { id: "palantir", name: "Palantir", timing: "turn", text: "During Sauron's turn, reveal all Fellowship characters in one non-Shire region until turn end." },
    { id: "recall", name: "Recall to Mordor", timing: "skip", text: "Skip Sauron turn to place one Sauron character in Mordor." },
    { id: "darkmordor", name: "The Dark of Mordor", timing: "turn", text: "Before moving, move one Sauron character forward once, then move a different Sauron character normally." },
    { id: "crebain", name: "Crebain of Dunland", timing: "skip", text: "Skip Sauron turn to reveal one Fellowship character for the rest of the game." }
  ]
};

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makePieces(side, list) {
  return list.map(([id, name, strength, text]) => ({
    id,
    side,
    name,
    strength,
    text,
    location: null,
    alive: true,
    revealed: false
  }));
}

function makeCards(side) {
  return CARDS[side].map(([id, name, kind, value]) => ({ id, side, name, kind, value }));
}

function createGameId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export function createGame(options = {}) {
  const pieces = [...makePieces(SIDES.FELLOWSHIP, FELLOWSHIP), ...makePieces(SIDES.SAURON, SAURON)];
  const setupMode = !options.skipSetup;
  const game = {
    id: createGameId(),
    status: setupMode ? "setup" : "playing",
    turn: setupMode ? SIDES.FELLOWSHIP : SIDES.SAURON,
    log: [setupMode ? "Setup started." : "Game started. Sauron moves first."],
    pieces,
    hands: {
      fellowship: makeCards(SIDES.FELLOWSHIP),
      sauron: makeCards(SIDES.SAURON)
    },
    setup: makeSetupState(options.specialSelection),
    specials: makeSpecialState(options.specialSelection),
    discards: { fellowship: [], sauron: [] },
    battle: null,
    movedThisTurn: false,
    forcedMove: null,
    pendingNormalMove: null,
    actionSeq: 0,
    lastAction: null,
    eventBatchSeq: 0,
    eventSeq: 0,
    lastEventBatchId: 0,
    lastEvents: [],
    aiMemory: makeAiMemoryState()
  };
  if (!setupMode) applyInitialPlacement(game);
  return game;
}

function applyInitialPlacement(game) {
  const f = shuffle(game.pieces.filter((piece) => piece.side === SIDES.FELLOWSHIP));
  const s = shuffle(game.pieces.filter((piece) => piece.side === SIDES.SAURON));
  START_SLOTS.fellowship.forEach((loc, i) => f[i].location = loc);
  START_SLOTS.sauron.forEach((loc, i) => s[i].location = loc);
  shuffleConcealedPieces(game);
}

function makeSetupState(selection = {}) {
  return {
    fellowship: {
      specialSelection: [...(selection.fellowship || [])],
      placements: {},
      ready: false
    },
    sauron: {
      specialSelection: [...(selection.sauron || [])],
      placements: {},
      ready: false
    }
  };
}

function makeSpecialState(selection = {}) {
  return {
    fellowship: {
      available: [...(selection.fellowship || ["shadowfax", "gandalfwhite"])],
      used: []
    },
    sauron: {
      available: [...(selection.sauron || ["palantir", "recall"])],
      used: []
    }
  };
}

function makeAiMemoryState() {
  return {
    fellowship: {},
    sauron: {
      frodoRegions: {}
    }
  };
}

function piecesAt(game, region, side = null) {
  return game.pieces.filter((piece) => piece.alive && piece.location && piece.location === region && (!side || piece.side === side));
}

function isConcealed(piece) {
  return piece.alive &&
    piece.location &&
    !piece.revealed &&
    !piece.permanentReveal &&
    !piece.tempRevealed &&
    !piece.revealedUntilTurnEnd;
}

function isRevealedToOpponent(piece) {
  return Boolean(piece.revealed || piece.permanentReveal || piece.tempRevealed || piece.revealedUntilTurnEnd);
}

function shuffleConcealedPieces(game) {
  const groups = new Map();
  for (const piece of game.pieces) {
    if (!isConcealed(piece)) continue;
    const key = `${piece.side}:${piece.location}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(piece);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const shuffled = shuffle(group);
    const positions = group.map((piece) => game.pieces.indexOf(piece)).sort((a, b) => a - b);
    positions.forEach((position, index) => game.pieces[position] = shuffled[index]);
  }
}

function enemyOf(side) {
  return side === SIDES.FELLOWSHIP ? SIDES.SAURON : SIDES.FELLOWSHIP;
}

function publicPiece(piece, viewer) {
  const visible = piece.side === viewer || piece.revealed || piece.permanentReveal || piece.revealedUntilTurnEnd || !piece.alive;
  return {
    id: piece.id,
    side: piece.side,
    location: piece.location,
    alive: piece.alive,
    revealed: piece.revealed,
    illuminated: Boolean(piece.tempRevealed || (piece.side === viewer && piece.palantirMarked)),
    crebainMarked: Boolean(piece.permanentReveal),
    name: visible ? piece.name : "Hidden",
    strength: visible ? piece.strength : null,
    text: visible ? piece.text : null
  };
}

function setupPublicPiece(game, piece, viewer) {
  const visible = piece.side === viewer;
  return {
    id: piece.id,
    side: piece.side,
    location: visible ? (game.setup[piece.side].placements[piece.id] || null) : null,
    alive: piece.alive,
    revealed: false,
    illuminated: false,
    crebainMarked: false,
    name: visible ? piece.name : "Hidden",
    strength: visible ? piece.strength : null,
    text: visible ? piece.text : null
  };
}

function viewPieces(game, viewer, setupMode) {
  const pieces = game.pieces.map((piece) => setupMode ? setupPublicPiece(game, piece, viewer) : publicPiece(piece, viewer));
  const counts = {};
  for (const piece of pieces) {
    if (!piece.alive || !piece.location || piece.name !== "Hidden") continue;
    const key = `${piece.side}:${piece.location}`;
    counts[key] = (counts[key] || 0) + 1;
    piece.hiddenIndex = counts[key];
  }
  return pieces;
}

export function getPrivateView(game, side) {
  const setupMode = game.status === "setup";
  return {
    id: game.id,
    status: game.status,
    winner: game.winner,
    reason: game.reason,
    turn: game.turn,
    viewer: side,
    regions: REGIONS,
    edges: EDGES,
    specialRoutes: SPECIAL_ROUTES,
    startSlots: START_SLOTS,
    pieces: viewPieces(game, side, setupMode),
    hand: setupMode ? [] : game.hands[side],
    setup: setupView(game, side),
    specials: setupMode ? setupSpecialCardsView(game) : specialCardsView(game),
    specialTargets: setupMode ? {} : specialTargets(game, side),
    enemyHandCount: game.hands[enemyOf(side)].length,
    discards: game.discards,
    battle: game.battle ? {
      ...game.battle,
      fellowshipPiece: battlePiece(game, SIDES.FELLOWSHIP)?.id,
      sauronPiece: battlePiece(game, SIDES.SAURON)?.id,
      targetOptions: visibleBattleTargetOptions(game, side),
      retreatOptions: battleRetreatOptions(game),
      cards: visibleBattleCards(game, side)
    } : null,
    legalMoves: setupMode ? {} : legalMoves(game, side),
    lastAction: game.lastAction,
    lastEventBatchId: game.lastEventBatchId || 0,
    lastEvents: visibleEvents(game, side),
    log: privateLog(game, side).slice(-16)
  };
}

function visibleEvents(game, viewer) {
  return (game.lastEvents || []).map((event) => {
    const copy = { ...event };
    if (copy.pieces) copy.pieces = copy.pieces.map((piece) => visibleEventPiece(piece, viewer));
    if (copy.piece) copy.piece = visibleEventPiece(copy.piece, viewer);
    if (copy.attacker) copy.attacker = visibleEventPiece(copy.attacker, viewer);
    if (copy.defender) copy.defender = visibleEventPiece(copy.defender, viewer);
    if (copy.source) copy.source = visibleEventPiece(copy.source, viewer);
    if (copy.targets) copy.targets = copy.targets.map((piece) => visibleEventPiece(piece, viewer));
    if (copy.defeated) copy.defeated = copy.defeated.map((piece) => visibleEventPiece(piece, viewer));
    if (copy.cards) copy.cards = Object.fromEntries(Object.entries(copy.cards).map(([side, card]) => [side, card ? { ...card } : null]));
    return copy;
  });
}

function visibleEventPiece(piece, viewer) {
  if (!piece) return null;
  const visible = piece.side === viewer || piece.revealed || piece.permanentReveal || piece.tempRevealed || piece.revealedUntilTurnEnd || piece.alive === false;
  return {
    id: piece.id,
    side: piece.side,
    location: piece.location,
    alive: piece.alive,
    name: visible ? piece.name : "Hidden",
    strength: visible ? piece.strength : null
  };
}

function privateLog(game, viewer) {
  const hiddenNames = game.pieces
    .filter((piece) => piece.side !== viewer && isConcealed(piece))
    .map((piece) => piece.name)
    .sort((a, b) => b.length - a.length);
  if (!hiddenNames.length) return [...game.log];
  return game.log.map((line) => {
    let text = line;
    for (const name of hiddenNames) text = text.replaceAll(name, "Hidden character");
    return text;
  });
}

function setupView(game, side) {
  if (game.status !== "setup") return null;
  return {
    side,
    own: {
      specialSelection: [...game.setup[side].specialSelection],
      placements: { ...game.setup[side].placements },
      ready: game.setup[side].ready
    },
    opponentReady: game.setup[enemyOf(side)].ready,
    opponentSpecialSelection: [...game.setup[enemyOf(side)].specialSelection],
    canReady: setupComplete(game, side).ok
  };
}

function specialCardsView(game) {
  return {
    fellowship: sideSpecialCardsView(game, SIDES.FELLOWSHIP),
    sauron: sideSpecialCardsView(game, SIDES.SAURON)
  };
}

function setupSpecialCardsView(game) {
  return {
    fellowship: {
      selected: game.setup.fellowship.specialSelection.map((id) => specialCard(SIDES.FELLOWSHIP, id))
    },
    sauron: {
      selected: game.setup.sauron.specialSelection.map((id) => specialCard(SIDES.SAURON, id))
    }
  };
}

function sideSpecialCardsView(game, side) {
  return {
    available: game.specials[side].available.map((id) => specialCard(side, id)),
    used: game.specials[side].used.map((id) => specialCard(side, id))
  };
}

function specialCard(side, id) {
  return SPECIAL_CARDS[side].find((card) => card.id === id) || { id, name: id, text: "" };
}

function specialTargets(game, side) {
  const result = {};
  for (const id of game.specials[side].available) {
    if (id === "shadowfax") result[id] = specialForwardTargets(game, side, { allowSpecialRoutes: true });
    if (id === "darkmordor") result[id] = specialForwardTargets(game, side, { allowSpecialRoutes: false });
    if (id === "gandalfwhite") result[id] = canUseGandalfWhite(game, side) ? [{ type: "self" }] : [];
    if (id === "kingrevealed") result[id] = canUseSkipSpecial(game, side) && getPiece(game, "aragorn")?.alive
      ? hiddenChoiceTargets(game, SIDES.SAURON)
      : [];
    if (id === "gwaihir") result[id] = game.battle?.phase === "gwaihir" ? (game.battle.retreatOptions || []).map((to) => ({ to })) : [];
    if (id === "palantir") result[id] = game.turn === side && !game.battle
      ? Object.keys(REGIONS).filter((regionId) => regionId !== "shire" && piecesAt(game, regionId, SIDES.FELLOWSHIP).length).map((regionId) => ({ regionId }))
      : [];
    if (id === "recall") result[id] = canUseRecall(game, side)
      ? game.pieces.filter((piece) => piece.side === SIDES.SAURON && piece.alive).map((piece) => ({ pieceId: piece.id }))
      : [];
    if (id === "crebain") result[id] = canUseSkipSpecial(game, side) && !game.forcedMove
      ? hiddenChoiceTargets(game, SIDES.FELLOWSHIP)
      : [];
  }
  return result;
}

function hiddenChoiceTargets(game, side) {
  const counts = {};
  return game.pieces
    .filter((piece) => piece.side === side && piece.alive && REGIONS[piece.location])
    .map((piece) => {
      counts[piece.location] = (counts[piece.location] || 0) + 1;
      return { pieceId: piece.id, location: piece.location, index: counts[piece.location], label: `${REGIONS[piece.location].name} #${counts[piece.location]}` };
    });
}

function specialForwardTargets(game, side, options) {
  if (!canUseTurnBeforeMoveSpecial(game, side)) return [];
  const targets = [];
  for (const piece of game.pieces.filter((item) => item.side === side && item.alive)) {
    const destinations = new Set(EDGES[side][piece.location] || []);
    if (options.allowSpecialRoutes) {
      for (const [from, to] of SPECIAL_EDGES[side] || []) if (from === piece.location) destinations.add(to);
    }
    for (const to of destinations) {
      if (!piecesAt(game, to, enemyOf(side)).length && piecesAt(game, to, side).length < REGIONS[to].capacity) {
        targets.push({ pieceId: piece.id, to });
      }
    }
  }
  return targets;
}

function visibleBattleCards(game, side) {
  return {
    [side]: game.battle.cards[side] || null,
    [enemyOf(side)]: visibleEnemyBattleCard(game, side, enemyOf(side))
  };
}

function visibleBattleTargetOptions(game, side) {
  if (game.battle?.phase !== "targetChoice") return null;
  const attacker = getPiece(game, game.battle.attacker);
  if (attacker?.side !== side) return null;
  return game.battle.targetOptions;
}

function visibleEnemyBattleCard(game, viewer, owner) {
  const battle = game.battle;
  const card = battle.cards[owner];
  if (!card) return null;
  if (viewer === SIDES.FELLOWSHIP &&
      owner === SIDES.SAURON &&
      battlePiece(game, SIDES.FELLOWSHIP)?.id === "gandalf" &&
      !fellowshipTextIgnoredByWarg(game) &&
      battle.cards[SIDES.SAURON] &&
      !battle.cards[SIDES.FELLOWSHIP] &&
      battle.phase === "cards") {
    return battle.effectiveCards?.[SIDES.SAURON] || card;
  }
  return { id: "chosen", name: "Chosen" };
}

export function getPublicView(game) {
  return getPrivateView(game, SIDES.FELLOWSHIP);
}

export function legalMoves(game, side) {
  if (game.status !== "playing" || game.turn !== side || game.battle) return {};
  const moves = {};
  for (const piece of game.pieces.filter((p) => p.side === side && p.alive)) {
    if (game.forcedMove?.side === side && game.forcedMove.pieceId !== piece.id) continue;
    if (game.pendingNormalMove?.side === side) {
      if (game.pendingNormalMove.pieceId && game.pendingNormalMove.pieceId !== piece.id) continue;
      if (game.pendingNormalMove.excludePieceId && game.pendingNormalMove.excludePieceId === piece.id) continue;
    }
    const destinations = routeDestinations(piece).filter((region) => canMoveTo(game, piece, region).ok);
    if (destinations.length) moves[piece.id] = destinations;
  }
  return moves;
}

function canMoveTo(game, piece, to) {
  if (!piece || !piece.alive) return { ok: false, error: "Piece is unavailable" };
  if (!routeDestinations(piece).includes(to)) return { ok: false, error: "Illegal route" };
  const friendly = piecesAt(game, to, piece.side).length;
  const enemy = piecesAt(game, to, enemyOf(piece.side)).length;
  if (piece.id === "flyingnazgul" && !isNormalDestination(piece, to)) {
    if (enemy !== 1 || friendly > 0) return { ok: false, error: "Flying Nazgul can only fly to a single enemy" };
  }
  if (piece.id === "aragorn" && !isNormalDestination(piece, to)) {
    const sideways = sidewaysDestinations(piece).includes(to);
    const backward = backwardDestinations(piece).includes(to);
    if (!sideways && !backward) return { ok: false, error: "Aragorn may only attack adjacent regions" };
    if (!enemy) return { ok: false, error: "Aragorn special movement must attack" };
    if (sideways && (REGIONS[piece.location].mountain || REGIONS[to].mountain)) return { ok: false, error: "No sideways attacks in mountains" };
  }
  if (piece.id === "witchking" && !isNormalDestination(piece, to)) {
    if (!sidewaysDestinations(piece).includes(to)) return { ok: false, error: "Witch King may only attack sideways" };
    if (!enemy) return { ok: false, error: "Witch King special movement must attack" };
    if (REGIONS[piece.location].mountain || REGIONS[to].mountain) return { ok: false, error: "No sideways attacks in mountains" };
  }
  if (piece.id === "blackrider" && !isNormalDestination(piece, to)) {
    if (!enemy) return { ok: false, error: "Black Rider long move must attack" };
    const path = forwardPath(game, piece, to);
    if (!path) return { ok: false, error: "No forward path" };
  }
  if (friendly >= REGIONS[to].capacity) return { ok: false, error: "Region is full" };
  if (friendly && enemy) return { ok: false, error: "Mixed region is already in combat" };
  return { ok: true };
}

function forwardPath(game, piece, target) {
  const queue = (EDGES[piece.side][piece.location] || []).map((region) => [region]);
  const seen = new Set();
  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];
    if (last === target) return path;
    if (seen.has(last)) continue;
    seen.add(last);
    if (blackRiderPathBlocked(game, piece, last)) continue;
    for (const next of EDGES[piece.side][last] || []) queue.push([...path, next]);
  }
  return null;
}

function movementPath(game, piece, to) {
  const from = piece.location;
  if (piece.id === "blackrider" && !isNormalDestination(piece, to)) {
    const path = forwardPath(game, piece, to);
    if (path) return [from, ...path];
  }
  return [from, to];
}

function recordMoveAction(game, piece, from, to, path, kind = "move") {
  game.actionSeq += 1;
  updateAiMemoryForMove(game, piece, from, to);
  game.lastAction = {
    id: game.actionSeq,
    type: "pieceMoved",
    kind,
    side: piece.side,
    pieceId: piece.id,
    from,
    to,
    path
  };
  recordEvent(game, { type: kind === "specialMove" ? "specialMove" : "move", piece: eventPiece(piece), from, to, path });
}

function ensureAiMemory(game) {
  if (!game.aiMemory) game.aiMemory = makeAiMemoryState();
  if (!game.aiMemory.fellowship) game.aiMemory.fellowship = {};
  if (!game.aiMemory.sauron) game.aiMemory.sauron = {};
  if (!game.aiMemory.sauron.frodoRegions) game.aiMemory.sauron.frodoRegions = {};
  return game.aiMemory;
}

function updateAiMemoryForMove(game, piece, from, to) {
  if (!piece || piece.side !== SIDES.FELLOWSHIP || !from || !to) return;
  const memory = ensureAiMemory(game).sauron.frodoRegions;
  if (isRevealedToOpponent(piece)) {
    if (piece.id === "frodo") setOnlyFrodoMemory(memory, to);
    return;
  }

  const confidence = memory[from] || 0;
  if (confidence <= 0) return;
  const hiddenCount = hiddenCountBeforeMove(game, piece, from);
  if (hiddenCount <= 1) {
    delete memory[from];
    memory[to] = (memory[to] || 0) + confidence;
  } else {
    memory[from] = confidence * (hiddenCount - 1) / hiddenCount;
    memory[to] = (memory[to] || 0) + confidence / hiddenCount;
  }
  pruneFrodoMemory(memory);
}

function hiddenCountBeforeMove(game, piece, from) {
  let count = piecesAt(game, from, piece.side).filter(isConcealed).length;
  if (piece.location !== from && piece.alive && !isRevealedToOpponent(piece)) count += 1;
  return Math.max(1, count);
}

function refreshKnownAiMemory(game) {
  const memory = ensureAiMemory(game).sauron.frodoRegions;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  if (!frodo?.alive || !frodo.location) {
    setOnlyFrodoMemory(memory, null);
    return;
  }
  if (isRevealedToOpponent(frodo)) setOnlyFrodoMemory(memory, frodo.location);
  pruneFrodoMemory(memory);
}

function setOnlyFrodoMemory(memory, regionId) {
  for (const key of Object.keys(memory)) delete memory[key];
  if (regionId) memory[regionId] = 1;
}

function pruneFrodoMemory(memory) {
  for (const [regionId, confidence] of Object.entries(memory)) {
    if (confidence < 0.01) delete memory[regionId];
  }
}

function beginActionEvents(game) {
  game.eventBatchSeq = (game.eventBatchSeq || 0) + 1;
  game.lastEventBatchId = game.eventBatchSeq;
  game.eventSeq = 0;
  game.lastEvents = [];
}

function recordEvent(game, event) {
  if (!game.lastEventBatchId) beginActionEvents(game);
  game.eventSeq = (game.eventSeq || 0) + 1;
  game.lastEvents.push({
    id: game.eventSeq,
    batchId: game.lastEventBatchId,
    ...event
  });
}

function eventPiece(piece) {
  if (!piece) return null;
  return {
    id: piece.id,
    side: piece.side,
    name: piece.name,
    strength: piece.strength,
    location: piece.location,
    alive: piece.alive,
    revealed: piece.revealed,
    permanentReveal: piece.permanentReveal,
    tempRevealed: piece.tempRevealed,
    revealedUntilTurnEnd: piece.revealedUntilTurnEnd
  };
}

function blackRiderPathBlocked(game, piece, region) {
  if (piecesAt(game, region, enemyOf(piece.side)).length) return true;
  return piecesAt(game, region, piece.side).length >= REGIONS[region].capacity;
}

function isNormalDestination(piece, to) {
  return (EDGES[piece.side][piece.location] || []).includes(to);
}

function routeDestinations(piece) {
  if (piece.id === "flyingnazgul") {
    return Object.keys(REGIONS);
  }
  let normal = EDGES[piece.side][piece.location] || [];
  if (piece.id === "aragorn") {
    normal = [...normal, ...backwardDestinations(piece), ...sidewaysDestinations(piece)];
  }
  if (piece.id === "witchking") {
    normal = [...normal, ...sidewaysDestinations(piece)];
  }
  if (piece.id === "blackrider") {
    normal = [...normal, ...forwardReachable(piece)];
  }
  const special = (SPECIAL_EDGES[piece.side] || [])
    .filter(([from]) => from === piece.location)
    .map(([, to]) => to);
  return [...new Set([...normal, ...special])];
}

function forwardReachable(piece) {
  const seen = new Set();
  const queue = [...(EDGES[piece.side][piece.location] || [])];
  while (queue.length) {
    const region = queue.shift();
    if (seen.has(region)) continue;
    seen.add(region);
    for (const next of EDGES[piece.side][region] || []) queue.push(next);
  }
  return [...seen];
}

export function applyAction(game, side, action) {
  beginActionEvents(game);
  ensureAiMemory(game);
  const result = applyActionBody(game, side, action);
  if (result.ok) refreshKnownAiMemory(game);
  return result;
}

function applyActionBody(game, side, action) {
  if (game.status === "setup") return applySetupAction(game, side, action);
  if (game.status !== "playing") return { ok: false, error: "Game is over" };
  if (action.type?.startsWith("setup") || ["setSpecialSelection", "placeSetupPiece", "clearSetupPiece", "clearSetupPlacements", "randomizeSetupPieces", "readySetup", "unreadySetup"].includes(action.type)) {
    return { ok: false, error: "Setup is already complete" };
  }
  if (action.type === "move") return move(game, side, action.pieceId, action.to, action.target);
  if (action.type === "chooseBattleTarget") return chooseBattleTarget(game, side, action.target);
  if (action.type === "playCard") return playCard(game, side, action.cardId);
  if (action.type === "chooseMagic") return chooseMagicReplacement(game, side, action.cardId);
  if (action.type === "cardRetreat") return resolveCardRetreat(game, side, action.to);
  if (action.type === "retreat") return retreatFromBattle(game, side, action.to);
  if (action.type === "declineRetreat") return declineRetreat(game, side);
  if (action.type === "replaceWithSam") return replaceFrodoWithSam(game, side);
  if (action.type === "declineSam") return declineSamReplacement(game, side);
  if (action.type === "revealFrodoForSam") return revealFrodoForSam(game, side);
  if (action.type === "declineSamBoost") return declineSamBoost(game, side);
  if (action.type === "sarumanNoCards") return sarumanNoCards(game, side);
  if (action.type === "sarumanUseCards") return sarumanUseCards(game, side);
  if (action.type === "useSpecial") return useSpecial(game, side, action);
  if (action.type === "declineGwaihir") return declineGwaihir(game, side);
  if (action.type === "localSwitch") return { ok: true };
  return { ok: false, error: "Unknown action" };
}

export function legalActions(game, side) {
  if (!game?.setup?.[side]) return [];
  if (game.status === "setup") return legalSetupActions(game, side);
  if (game.status !== "playing") return [];
  if (game.battle) return legalBattleActions(game, side);

  const actions = [];
  for (const [pieceId, destinations] of Object.entries(legalMoves(game, side))) {
    for (const to of destinations) actions.push({ type: "move", pieceId, to });
  }
  actions.push(...legalSpecialActions(game, side));
  return actions;
}

function legalSetupActions(game, side) {
  const setup = game.setup[side];
  if (setup.ready) return [];

  const actions = [];
  const selected = setup.specialSelection;
  if (selected.length !== 2) {
    const cards = SPECIAL_CARDS[side].map((card) => card.id);
    for (let i = 0; i < cards.length; i += 1) {
      for (let j = i + 1; j < cards.length; j += 1) {
        actions.push({ type: "setSpecialSelection", cards: [cards[i], cards[j]] });
      }
    }
  }

  const pieces = game.pieces.filter((piece) => piece.side === side);
  if (pieces.some((piece) => !setup.placements[piece.id])) {
    actions.push({ type: "randomizeSetupPieces" });
    for (const piece of pieces.filter((item) => !setup.placements[item.id])) {
      for (const regionId of START_SLOTS[side]) {
        const capacity = START_SLOTS[side].filter((slot) => slot === regionId).length;
        const occupied = Object.values(setup.placements).filter((placed) => placed === regionId).length;
        if (occupied < capacity) actions.push({ type: "placeSetupPiece", pieceId: piece.id, regionId });
      }
    }
  }

  if (setupComplete(game, side).ok) actions.push({ type: "readySetup" });
  return actions;
}

function legalSpecialActions(game, side) {
  const targets = specialTargets(game, side);
  const actions = [];
  for (const [cardId, options] of Object.entries(targets)) {
    for (const option of options) {
      if (option.type === "self") actions.push({ type: "useSpecial", cardId });
      if (option.pieceId && option.to) actions.push({ type: "useSpecial", cardId, pieceId: option.pieceId, to: option.to });
      if (option.regionId) actions.push({ type: "useSpecial", cardId, regionId: option.regionId });
      if (option.pieceId && !option.to) actions.push({ type: "useSpecial", cardId, pieceId: option.pieceId });
      if (option.to && !option.pieceId) actions.push({ type: "useSpecial", cardId, to: option.to });
    }
  }
  return actions;
}

function legalBattleActions(game, side) {
  const battle = game.battle;
  if (battle.phase === "targetChoice") {
    const attacker = getPiece(game, battle.attacker);
    if (attacker?.side !== side) return [];
    const actions = (battle.targetOptions.revealed || []).map((pieceId) => ({ type: "chooseBattleTarget", target: { type: "revealed", pieceId } }));
    if (battle.targetOptions.hidden) actions.push({ type: "chooseBattleTarget", target: { type: "hidden" } });
    return actions;
  }
  if (battle.phase === "gwaihir") {
    if (side !== SIDES.FELLOWSHIP) return [];
    return [
      ...legalSpecialActions(game, side).filter((action) => action.cardId === "gwaihir"),
      { type: "declineGwaihir" }
    ];
  }
  if (battle.phase === "samReplace") {
    return side === SIDES.FELLOWSHIP ? [{ type: "replaceWithSam" }, { type: "declineSam" }] : [];
  }
  if (battle.phase === "samBoost") {
    return side === SIDES.FELLOWSHIP ? [{ type: "revealFrodoForSam" }, { type: "declineSamBoost" }] : [];
  }
  if (battle.phase === "retreat") {
    if (side !== SIDES.FELLOWSHIP) return [];
    return [
      ...(battle.retreatOptions || []).map((to) => ({ type: "retreat", to })),
      { type: "declineRetreat" }
    ];
  }
  if (battle.phase === "saruman") {
    return side === SIDES.SAURON ? [{ type: "sarumanNoCards" }, { type: "sarumanUseCards" }] : [];
  }
  if (battle.phase === "magic") {
    if (battle.magicPending?.[0] !== side) return [];
    return game.discards[side].map((card) => ({ type: "chooseMagic", cardId: card.id }));
  }
  if (battle.phase === "cardRetreat") {
    if (battle.retreatSide !== side) return [];
    return (battle.retreatOptions || []).map((to) => ({ type: "cardRetreat", to }));
  }
  if (battle.phase === "cards") {
    if (!battleSide(game, side) || battle.cards[side] || gandalfControlsCardOrder(game, side)) return [];
    return game.hands[side].map((card) => ({ type: "playCard", cardId: card.id }));
  }
  return [];
}

function applySetupAction(game, side, action) {
  if (!game.setup[side]) return { ok: false, error: "Unknown setup side" };
  if (action.type === "setSpecialSelection") return setSetupSpecialSelection(game, side, action.cards);
  if (action.type === "placeSetupPiece") return placeSetupPiece(game, side, action.pieceId, action.regionId);
  if (action.type === "clearSetupPiece") return clearSetupPiece(game, side, action.pieceId);
  if (action.type === "clearSetupPlacements") return clearSetupPlacements(game, side);
  if (action.type === "randomizeSetupPieces") return randomizeSetupPieces(game, side);
  if (action.type === "readySetup") return readySetup(game, side);
  if (action.type === "unreadySetup") return unreadySetup(game, side);
  return { ok: false, error: "Finish setup before playing" };
}

function setSetupSpecialSelection(game, side, cards) {
  const unique = [...new Set(cards || [])];
  const valid = SPECIAL_CARDS[side].map((card) => card.id);
  if (unique.length > 2) return { ok: false, error: "Choose at most two Special Cards" };
  if (unique.some((id) => !valid.includes(id))) return { ok: false, error: "Invalid Special Card" };
  game.setup[side].specialSelection = unique;
  game.setup[side].ready = false;
  return { ok: true };
}

function placeSetupPiece(game, side, pieceId, regionId) {
  const piece = getPiece(game, pieceId);
  if (!piece || piece.side !== side) return { ok: false, error: "Choose your own character" };
  if (!START_SLOTS[side].includes(regionId)) return { ok: false, error: "Illegal starting region" };
  const placements = game.setup[side].placements;
  const capacity = START_SLOTS[side].filter((region) => region === regionId).length;
  const occupied = Object.entries(placements).filter(([id, region]) => id !== pieceId && region === regionId).length;
  if (occupied >= capacity) return { ok: false, error: "Starting region is full" };
  placements[pieceId] = regionId;
  game.setup[side].ready = false;
  return { ok: true };
}

function clearSetupPiece(game, side, pieceId) {
  delete game.setup[side].placements[pieceId];
  game.setup[side].ready = false;
  return { ok: true };
}

function clearSetupPlacements(game, side) {
  game.setup[side].placements = {};
  game.setup[side].ready = false;
  return { ok: true };
}

function randomizeSetupPieces(game, side) {
  const pieces = shuffle(game.pieces.filter((piece) => piece.side === side));
  const placements = {};
  START_SLOTS[side].forEach((region, index) => placements[pieces[index].id] = region);
  game.setup[side].placements = placements;
  game.setup[side].ready = false;
  return { ok: true };
}

function readySetup(game, side) {
  const complete = setupComplete(game, side);
  if (!complete.ok) return complete;
  game.setup[side].ready = true;
  game.log.push(`${sideName(side)} setup is ready.`);
  if (game.setup.fellowship.ready && game.setup.sauron.ready) startGameFromSetup(game);
  return { ok: true };
}

function unreadySetup(game, side) {
  game.setup[side].ready = false;
  return { ok: true };
}

function setupComplete(game, side) {
  const setup = game.setup[side];
  if (setup.specialSelection.length !== 2) return { ok: false, error: "Choose exactly two Special Cards" };
  const pieces = game.pieces.filter((piece) => piece.side === side);
  if (pieces.some((piece) => !setup.placements[piece.id])) return { ok: false, error: "Place every character" };
  for (const region of START_SLOTS[side]) {
    const capacity = START_SLOTS[side].filter((slot) => slot === region).length;
    const count = Object.values(setup.placements).filter((placed) => placed === region).length;
    if (count > capacity) return { ok: false, error: "A starting region is over capacity" };
  }
  if (Object.values(setup.placements).some((region) => !START_SLOTS[side].includes(region))) return { ok: false, error: "Illegal starting region" };
  return { ok: true };
}

function startGameFromSetup(game) {
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    for (const piece of game.pieces.filter((item) => item.side === side)) {
      piece.location = game.setup[side].placements[piece.id];
      piece.revealed = false;
    }
  }
  game.specials = makeSpecialState({
    fellowship: game.setup.fellowship.specialSelection,
    sauron: game.setup.sauron.specialSelection
  });
  game.status = "playing";
  game.turn = SIDES.SAURON;
  shuffleConcealedPieces(game);
  game.log.push("Game started. Sauron moves first.");
}

function move(game, side, pieceId, to, target = null) {
  if (game.turn !== side) return { ok: false, error: "Not your turn" };
  if (game.battle) return { ok: false, error: "Resolve the battle first" };
  if (game.forcedMove?.side === side && game.forcedMove.pieceId !== pieceId) return { ok: false, error: "This character must move this turn" };
  if (game.pendingNormalMove?.side === side) {
    if (game.pendingNormalMove.pieceId && game.pendingNormalMove.pieceId !== pieceId) return { ok: false, error: "This character must make the normal move" };
    if (game.pendingNormalMove.excludePieceId && game.pendingNormalMove.excludePieceId === pieceId) return { ok: false, error: "A different character must make the normal move" };
  }
  const piece = game.pieces.find((p) => p.id === pieceId && p.side === side);
  const check = canMoveTo(game, piece, to);
  if (!check.ok) return check;
  const from = piece.location;
  const path = movementPath(game, piece, to);
  if (piece.side === SIDES.FELLOWSHIP && piece.location === "eregion" && to === "fangorn") {
    const balrog = getPiece(game, "balrog");
    if (balrog?.alive && balrog.location === "caradhras") {
      recordMoveAction(game, piece, from, to, path);
      piece.revealed = true;
      balrog.revealed = true;
      recordEvent(game, { type: "ability", ability: "balrog", source: eventPiece(balrog), targets: [eventPiece(piece)] });
      defeat(game, piece);
      shuffleConcealedPieces(game);
      game.log.push(`Balrog defeated ${piece.name} in the Tunnel of Moria.`);
      if (game.status === "playing") endTurn(game);
      return { ok: true };
    }
  }
  const enemies = piecesAt(game, to, enemyOf(side));
  piece.location = to;
  recordMoveAction(game, piece, from, to, path);
  shuffleConcealedPieces(game);
  game.movedThisTurn = true;
  game.pendingNormalMove = null;
  if (game.forcedMove?.side === side && game.forcedMove.pieceId === pieceId) game.forcedMove = null;
  game.log.push(`${piece.name} moved to ${REGIONS[to].name}.`);
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo" && to === "mordor") return win(game, SIDES.FELLOWSHIP, "Frodo reached Mordor.");
  if (side === SIDES.SAURON && piecesAt(game, "shire", SIDES.SAURON).length >= 3) return win(game, SIDES.SAURON, "Three Sauron characters reached the Shire.");
  if (enemies.length) {
    startBattle(game, piece, from, target);
  } else {
    endTurn(game);
  }
  return { ok: true };
}

function playCard(game, side, cardId) {
  if (!game.battle) return { ok: false, error: "No battle is active" };
  if (game.battle.phase !== "cards") return { ok: false, error: "Resolve character abilities first" };
  if (gandalfControlsCardOrder(game, side)) return { ok: false, error: "Gandalf changes card order" };
  const participant = battleSide(game, side);
  if (!participant) return { ok: false, error: "You are not in this battle" };
  if (game.battle.cards[side]) return { ok: false, error: "Card already selected" };
  const index = game.hands[side].findIndex((card) => card.id === cardId);
  if (index < 0) return { ok: false, error: "Card is not in hand" };
  const [card] = game.hands[side].splice(index, 1);
  game.battle.cards[side] = card;
  game.log.push(`${sideName(side)} selected a combat card.`);
  if (gandalfSauronMagicPending(game, side, card)) {
    prepareGandalfSauronMagic(game);
    return { ok: true };
  }
  if (game.battle.cards.fellowship && game.battle.cards.sauron) prepareCombatCards(game);
  return { ok: true };
}

function gandalfControlsCardOrder(game, side) {
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  return fPiece?.id === "gandalf" && !fellowshipTextIgnoredByWarg(game) && !game.battle.cards.sauron && side === SIDES.FELLOWSHIP;
}

function gandalfSauronMagicPending(game, side, card) {
  return side === SIDES.SAURON &&
    battlePiece(game, SIDES.FELLOWSHIP)?.id === "gandalf" &&
    battlePiece(game, SIDES.SAURON)?.id !== "cavetroll" &&
    !fellowshipTextIgnoredByWarg(game) &&
    !game.battle.cards[SIDES.FELLOWSHIP] &&
    card.id === "smagic" &&
    game.discards[SIDES.SAURON].length > 0;
}

function prepareGandalfSauronMagic(game) {
  const battle = game.battle;
  battle.effectiveCards = {
    fellowship: battle.cards.fellowship,
    sauron: battle.cards.sauron
  };
  battle.usedCards = {
    fellowship: [],
    sauron: [battle.cards.sauron]
  };
  battle.magicPending = [SIDES.SAURON];
  battle.phase = "magic";
  game.log.push("Gandalf requires Sauron's Magic replacement to be revealed first.");
}

function startBattle(game, attacker, from = null, target = null) {
  const enemies = piecesAt(game, attacker.location, enemyOf(attacker.side));
  const defender = chooseDefender(game, attacker, enemies, target);
  if (!defender) {
    game.battle = {
      attacker: attacker.id,
      region: attacker.location,
      attackerFrom: from,
      phase: "targetChoice",
      targetOptions: battleTargetOptions(enemies),
      cards: {}
    };
    game.log.push(`${attacker.name} must choose a battle target.`);
    return;
  }
  beginBattleWithDefender(game, attacker, defender, from);
}

function chooseDefender(game, attacker, enemies, target) {
  const revealed = enemies.filter((enemy) => isRevealedToOpponent(enemy));
  const hidden = enemies.filter((enemy) => !isRevealedToOpponent(enemy));
  if (target?.type === "revealed") return revealed.find((enemy) => enemy.id === target.pieceId) || null;
  if (target?.type === "hidden") return randomItem(hidden);
  if (revealed.length && hidden.length) return null;
  return hidden.length ? randomItem(hidden) : randomItem(revealed);
}

function battleTargetOptions(enemies) {
  const revealed = enemies.filter((enemy) => isRevealedToOpponent(enemy));
  const hidden = enemies.filter((enemy) => !isRevealedToOpponent(enemy));
  return {
    revealed: revealed.map((piece) => piece.id),
    hidden: hidden.length
  };
}

function randomItem(items) {
  return items.length ? items[Math.floor(Math.random() * items.length)] : null;
}

function beginBattleWithDefender(game, attacker, defender, from = null) {
  attacker.revealed = true;
  defender.revealed = true;
  game.battle = {
    attacker: attacker.id,
    defender: defender.id,
    region: attacker.location,
    attackerFrom: from,
    phase: "cards",
    cards: {}
  };
  const fPiece = attacker.side === SIDES.FELLOWSHIP ? attacker : defender;
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  game.log.push(`Battle: ${attacker.name} attacks ${defender.name}.`);
  recordEvent(game, {
    type: "battleStart",
    attacker: eventPiece(attacker),
    defender: eventPiece(defender),
    region: attacker.location,
    attackerFrom: from
  });
  recordEvent(game, {
    type: "reveal",
    pieces: [eventPiece(attacker), eventPiece(defender)]
  });
  if (hasSpecial(game, SIDES.FELLOWSHIP, "gwaihir") && sPiece.id !== "warg") {
    const options = gwaihirRetreatOptions(game, fPiece);
    if (options.length) {
      game.battle.phase = "gwaihir";
      game.battle.retreatOptions = options;
      return;
    }
  }
  if (canSamReplaceFrodo(game, attacker, fPiece, sPiece)) {
    game.battle.phase = "samReplace";
    game.battle.samReplacement = true;
    return;
  }
  if (canSamRevealFrodo(game, attacker, fPiece, sPiece)) {
    game.battle.phase = "samBoost";
    game.battle.samBoostChoice = true;
    return;
  }
  const mayRetreat = canRetreatAtBattleStart(game, fPiece, sPiece);
  if (mayRetreat) {
    game.battle.phase = "retreat";
    const retreatType = fPiece.id === "frodo" ? "sideways" : "backward";
    game.battle.retreatOptions = game.battle.specialRetreatOptions || cardRetreatDestinations(game, fPiece, retreatType);
    return;
  }
  continueAfterOpeningAbilities(game, attacker, fPiece, sPiece);
}

function chooseBattleTarget(game, side, target) {
  const pending = game.battle;
  if (!pending || pending.phase !== "targetChoice") return { ok: false, error: "No battle target choice is pending" };
  const attacker = getPiece(game, pending.attacker);
  if (!attacker || attacker.side !== side) return { ok: false, error: "Only the attacker may choose the battle target" };
  const enemies = piecesAt(game, pending.region, enemyOf(side));
  const defender = chooseDefender(game, attacker, enemies, target);
  if (!defender) return { ok: false, error: "Choose a revealed character or random hidden target" };
  beginBattleWithDefender(game, attacker, defender, pending.attackerFrom);
  return { ok: true };
}

function gwaihirRetreatOptions(game, fPiece) {
  const backward = backwardDestinations(fPiece).filter((region) => canRetreatTo(game, fPiece, region, { blockReverseSpecial: true }));
  const sideways = sidewaysDestinations(fPiece).filter((region) => canGwaihirRetreatSidewaysTo(game, fPiece, region));
  return [...new Set([...backward, ...sideways])];
}

function canGwaihirRetreatSidewaysTo(game, piece, to) {
  if (!REGIONS[to] || REGIONS[to].mountain) return false;
  if (piecesAt(game, to, enemyOf(piece.side)).length) return false;
  if (piecesAt(game, to, piece.side).length >= REGIONS[to].capacity) return false;
  return true;
}

function resolveOpeningAbilitiesAfterNoRetreat(game, attacker, fPiece, sPiece) {
  if (sPiece.id !== "warg" && resolveFellowshipOpeningText(game, fPiece, sPiece)) return true;
  if (resolveSauronOpeningText(game, attacker, fPiece, sPiece)) return true;
  return false;
}

function continueAfterOpeningAbilities(game, attacker, fPiece, sPiece) {
  if (resolveOpeningAbilitiesAfterNoRetreat(game, attacker, fPiece, sPiece)) return;
  if (!game.battle || game.battle.phase !== "cards") return;
  if (battleHasPiece(game, "saruman")) {
    game.battle.phase = "saruman";
    game.log.push("Saruman may choose no combat cards.");
  }
}

function canSamReplaceFrodo(game, attacker, fPiece, sPiece) {
  const sam = getPiece(game, "sam");
  return sPiece.id !== "warg" &&
    fPiece.id === "frodo" &&
    attacker.side === SIDES.SAURON &&
    sam?.alive &&
    sam.location === fPiece.location;
}

function canSamRevealFrodo(game, attacker, fPiece, sPiece) {
  return sPiece.id !== "warg" &&
    fPiece.id === "sam" &&
    attacker.side === SIDES.SAURON &&
    piecesAt(game, fPiece.location, SIDES.FELLOWSHIP).some((piece) => piece.id !== "sam");
}

function replaceFrodoWithSam(game, side) {
  if (!game.battle || game.battle.phase !== "samReplace") return { ok: false, error: "Sam replacement is not pending" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can choose Sam replacement" };
  const sam = getPiece(game, "sam");
  sam.revealed = true;
  game.battle.defender = "sam";
  boostSamForBattle(game, sam);
  game.battle.phase = "cards";
  game.log.push("Sam replaced Frodo in battle.");
  const attacker = getPiece(game, game.battle.attacker);
  const sPiece = battlePiece(game, SIDES.SAURON);
  continueAfterOpeningAbilities(game, attacker, sam, sPiece);
  return { ok: true };
}

function declineSamReplacement(game, side) {
  if (!game.battle || game.battle.phase !== "samReplace") return { ok: false, error: "Sam replacement is not pending" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can decline Sam replacement" };
  const attacker = getPiece(game, game.battle.attacker);
  const defender = getPiece(game, game.battle.defender);
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  game.battle.phase = "cards";
  game.log.push("Fellowship declined Sam replacement.");
  const mayRetreat = canRetreatAtBattleStart(game, defender, sPiece);
  if (mayRetreat) {
    game.battle.phase = "retreat";
    game.battle.retreatOptions = cardRetreatDestinations(game, defender, "sideways");
    return { ok: true };
  }
  continueAfterOpeningAbilities(game, attacker, defender, sPiece);
  return { ok: true };
}

function revealFrodoForSam(game, side) {
  if (!game.battle || game.battle.phase !== "samBoost") return { ok: false, error: "Sam strength choice is not pending" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can reveal Frodo" };
  const sam = battlePiece(game, SIDES.FELLOWSHIP);
  const frodo = getPiece(game, "frodo");
  if (!sam || sam.id !== "sam" || !frodo?.alive || frodo.location !== sam.location) return { ok: false, error: "Frodo is not available" };
  frodo.revealed = true;
  boostSamForBattle(game, sam);
  game.battle.phase = "cards";
  game.log.push("Frodo was revealed; Sam fights with strength 5.");
  const attacker = getPiece(game, game.battle.attacker);
  const sPiece = battlePiece(game, SIDES.SAURON);
  continueAfterOpeningAbilities(game, attacker, sam, sPiece);
  return { ok: true };
}

function boostSamForBattle(game, sam) {
  if (!game.battle?.samBoosted) game.battle.samOriginalStrength = sam.strength;
  sam.strength = 5;
  game.battle.samBoosted = true;
}

function declineSamBoost(game, side) {
  if (!game.battle || game.battle.phase !== "samBoost") return { ok: false, error: "Sam strength choice is not pending" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can decline Sam strength" };
  const sam = battlePiece(game, SIDES.FELLOWSHIP);
  game.battle.phase = "cards";
  game.log.push("Fellowship did not reveal Frodo for Sam.");
  const attacker = getPiece(game, game.battle.attacker);
  const sPiece = battlePiece(game, SIDES.SAURON);
  continueAfterOpeningAbilities(game, attacker, sam, sPiece);
  return { ok: true };
}

function resolveFellowshipOpeningText(game, fPiece, sPiece) {
  if (fPiece.id === "merry" && sPiece.id === "witchking") {
    recordEvent(game, { type: "ability", ability: "merry", source: eventPiece(fPiece), targets: [eventPiece(sPiece)] });
    defeat(game, sPiece);
    endBattle(game);
    return true;
  }
  if (fPiece.id === "legolas" && sPiece.id === "flyingnazgul") {
    recordEvent(game, { type: "ability", ability: "legolas", source: eventPiece(fPiece), targets: [eventPiece(sPiece)] });
    defeat(game, sPiece);
    endBattle(game);
    return true;
  }
  if (fPiece.id === "gimli" && sPiece.id === "orcs") {
    recordEvent(game, { type: "ability", ability: "gimli", source: eventPiece(fPiece), targets: [eventPiece(sPiece)] });
    defeat(game, sPiece);
    endBattle(game);
    return true;
  }
  if (fPiece.id === "boromir") {
    recordEvent(game, { type: "ability", ability: "boromir", source: eventPiece(fPiece), targets: [eventPiece(fPiece), eventPiece(sPiece)] });
    defeat(game, fPiece);
    defeat(game, sPiece);
    endBattle(game);
    return true;
  }
  return false;
}

function resolveSauronOpeningText(game, attacker, fPiece, sPiece) {
  if (sPiece.id === "orcs" && attacker.id === "orcs" && !game.orcsFirstAttackUsed) {
    game.orcsFirstAttackUsed = true;
    sPiece.revealedUntilTurnEnd = enemyOf(sPiece.side);
    recordEvent(game, { type: "ability", ability: "orcs", source: eventPiece(sPiece), targets: [eventPiece(fPiece)] });
    defeat(game, fPiece);
    endBattle(game);
    return true;
  }
  return false;
}

function canRetreatAtBattleStart(game, fPiece, sPiece) {
  if (sPiece.id === "warg") return false;
  const battle = game.battle;
  if (fPiece.id === "frodo" && battle.attacker !== "frodo") {
    const options = cardRetreatDestinations(game, fPiece, "sideways");
    if (sPiece.id === "witchking" && battle.attacker === "witchking" && battle.attackerFrom && !isNormalDestination(sPiece, fPiece.location)) {
      const from = battle.attackerFrom;
      if (!piecesAt(game, from, SIDES.SAURON).length && piecesAt(game, from, SIDES.FELLOWSHIP).length < REGIONS[from].capacity) {
        options.push(from);
      }
    }
    battle.specialRetreatOptions = [...new Set(options)];
    return battle.specialRetreatOptions.length > 0;
  }
  return fPiece.id === "pippin" && battle.attacker === "pippin" && cardRetreatDestinations(game, fPiece, "backward").length > 0;
}

function retreatFromBattle(game, side, to) {
  if (!game.battle || game.battle.phase !== "retreat") return { ok: false, error: "No retreat is available" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only the Fellowship character may retreat now" };
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  const retreatType = fPiece.id === "frodo" ? "sideways" : "backward";
  // Battle-start retreat options are generated when the battle begins. Keep that
  // list as the source of truth so special allowances, such as Frodo escaping a
  // Witch King sideways attack, cannot appear in the UI but fail on click.
  const options = game.battle.retreatOptions || cardRetreatDestinations(game, fPiece, retreatType);
  if (!options.includes(to)) return { ok: false, error: "Illegal retreat" };
  const attacker = getPiece(game, game.battle.attacker);
  const sPiece = battlePiece(game, SIDES.SAURON);
  if (fPiece.id === "frodo" && sPiece.id === "orcs" && attacker.id === "orcs") {
    game.orcsFirstAttackUsed = true;
  }
  const from = fPiece.location;
  fPiece.location = to;
  recordEvent(game, { type: "retreat", piece: eventPiece(fPiece), from, to, path: [from, to] });
  shuffleConcealedPieces(game);
  game.log.push(`${fPiece.name} retreated to ${REGIONS[to].name}.`);
  endBattle(game);
  return { ok: true };
}

function declineRetreat(game, side) {
  if (!game.battle || game.battle.phase !== "retreat") return { ok: false, error: "No retreat is pending" };
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can continue this battle" };
  game.battle.phase = "cards";
  game.log.push("Fellowship declined to retreat.");
  const attacker = getPiece(game, game.battle.attacker);
  const defender = getPiece(game, game.battle.defender);
  const fPiece = attacker.side === SIDES.FELLOWSHIP ? attacker : defender;
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  continueAfterOpeningAbilities(game, attacker, fPiece, sPiece);
  return { ok: true };
}

function battlePiece(game, side) {
  const a = getPiece(game, game.battle.attacker);
  const d = getPiece(game, game.battle.defender);
  return a.side === side ? a : d;
}

function battleSide(game, side) {
  const a = game.pieces.find((p) => p.id === game.battle.attacker);
  const d = game.pieces.find((p) => p.id === game.battle.defender);
  return a?.side === side || d?.side === side;
}

function getPiece(game, id) {
  return game.pieces.find((piece) => piece.id === id);
}

function prepareCombatCards(game) {
  const battle = game.battle;
  battle.effectiveCards = {
    fellowship: battle.effectiveCards?.fellowship || battle.cards.fellowship,
    sauron: battle.effectiveCards?.sauron || battle.cards.sauron
  };
  battle.usedCards = {
    fellowship: battle.usedCards?.fellowship?.length ? battle.usedCards.fellowship : [battle.cards.fellowship],
    sauron: battle.usedCards?.sauron?.length ? battle.usedCards.sauron : [battle.cards.sauron]
  };
  battle.magicPending = [SIDES.SAURON, SIDES.FELLOWSHIP].filter((side) => {
    const card = battle.cards[side];
    if (side === SIDES.SAURON && battlePiece(game, SIDES.SAURON)?.id === "cavetroll") return false;
    return card.id.endsWith("magic") && game.discards[side].length > 0 && !magicWasAlreadyReplaced(battle, side);
  });
  if (battle.magicPending.length) {
    battle.phase = "magic";
    game.log.push("Magic replacement pending.");
    return;
  }
  resolveBattle(game);
}

function magicWasAlreadyReplaced(battle, side) {
  return (battle.usedCards?.[side] || []).length > 1;
}

function battleHasPiece(game, id) {
  return game.battle && (game.battle.attacker === id || game.battle.defender === id);
}

function fellowshipTextIgnoredByWarg(game) {
  return game.battle && battlePiece(game, SIDES.SAURON)?.id === "warg";
}

function sarumanNoCards(game, side) {
  if (!game.battle || game.battle.phase !== "saruman") return { ok: false, error: "Saruman choice is not pending" };
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron may choose Saruman ability" };
  const attacker = getPiece(game, game.battle.attacker);
  const defender = getPiece(game, game.battle.defender);
  const fPiece = attacker.side === SIDES.FELLOWSHIP ? attacker : defender;
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  const result = compareCharacterStrengthsOnly(fPiece, sPiece);
  for (const piece of result.defeated) defeat(game, piece);
  afterBattleDefeats(game, fPiece, sPiece, result.defeated);
  endBattle(game);
  return { ok: true };
}

function sarumanUseCards(game, side) {
  if (!game.battle || game.battle.phase !== "saruman") return { ok: false, error: "Saruman choice is not pending" };
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron may choose Saruman ability" };
  game.battle.phase = "cards";
  return { ok: true };
}

function compareCharacterStrengthsOnly(fPiece, sPiece) {
  if (fPiece.strength > sPiece.strength) return { defeated: [sPiece] };
  if (sPiece.strength > fPiece.strength) return { defeated: [fPiece] };
  return { defeated: [fPiece, sPiece] };
}

function chooseMagicReplacement(game, side, cardId) {
  const battle = game.battle;
  if (!battle || battle.phase !== "magic") return { ok: false, error: "No Magic replacement is pending" };
  if (battle.magicPending[0] !== side) return { ok: false, error: "Not your Magic replacement" };
  const index = game.discards[side].findIndex((card) => card.id === cardId);
  if (index < 0) return { ok: false, error: "Card is not in your discard pile" };
  const [replacement] = game.discards[side].splice(index, 1);
  battle.effectiveCards[side] = replacement;
  battle.usedCards[side].push(replacement);
  battle.magicPending.shift();
  game.log.push(`${sideName(side)} replaced Magic with ${replacement.name}.`);
  if (battle.magicPending.length) return { ok: true };
  battle.phase = "cards";
  if (!battle.cards[SIDES.FELLOWSHIP] || !battle.cards[SIDES.SAURON]) return { ok: true };
  resolveBattle(game);
  return { ok: true };
}

function useSpecial(game, side, action) {
  if (game.status !== "playing") return { ok: false, error: "Game is over" };
  if (!hasSpecial(game, side, action.cardId)) return { ok: false, error: "Special card is not available" };
  if (action.cardId === "shadowfax") return useShadowfax(game, side, action.pieceId, action.to);
  if (action.cardId === "gandalfwhite") return useGandalfTheWhite(game, side);
  if (action.cardId === "kingrevealed") return useKingRevealed(game, side, action.pieceId);
  if (action.cardId === "gwaihir") return useGwaihir(game, side, action.to);
  if (action.cardId === "palantir") return usePalantir(game, side, action.regionId);
  if (action.cardId === "recall") return useRecallToMordor(game, side, action.pieceId);
  if (action.cardId === "darkmordor") return useDarkOfMordor(game, side, action.pieceId, action.to);
  if (action.cardId === "crebain") return useCrebain(game, side, action.pieceId);
  return { ok: false, error: "Unknown special card" };
}

function hasSpecial(game, side, cardId) {
  return game.specials?.[side]?.available.includes(cardId);
}

function markSpecialUsed(game, side, cardId) {
  game.specials[side].available = game.specials[side].available.filter((id) => id !== cardId);
  game.specials[side].used.push(cardId);
  game.log.push(`${sideName(side)} used ${specialCard(side, cardId).name}.`);
}

function requireOwnTurnBeforeMove(game, side) {
  if (game.turn !== side) return { ok: false, error: "Not your turn" };
  if (game.battle) return { ok: false, error: "Resolve the battle first" };
  if (game.movedThisTurn || game.pendingNormalMove) return { ok: false, error: "This special must be used before a normal move" };
  return { ok: true };
}

function canUseTurnBeforeMoveSpecial(game, side) {
  return game.turn === side && !game.battle && !game.movedThisTurn && !game.pendingNormalMove;
}

function canUseSkipSpecial(game, side) {
  return canUseTurnBeforeMoveSpecial(game, side);
}

function canUseGandalfWhite(game, side) {
  const gandalf = getPiece(game, "gandalf");
  return side === SIDES.FELLOWSHIP &&
    canUseSkipSpecial(game, side) &&
    gandalf &&
    !gandalf.alive &&
    !piecesAt(game, "fangorn", SIDES.SAURON).length &&
    piecesAt(game, "fangorn", SIDES.FELLOWSHIP).length < 2;
}

function canUseRecall(game, side) {
  return side === SIDES.SAURON &&
    canUseSkipSpecial(game, side) &&
    !game.forcedMove &&
    !piecesAt(game, "mordor", SIDES.FELLOWSHIP).length &&
    piecesAt(game, "mordor", SIDES.SAURON).length < 4;
}

function useShadowfax(game, side, pieceId, to) {
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can use Shadowfax" };
  const ready = requireOwnTurnBeforeMove(game, side);
  if (!ready.ok) return ready;
  const piece = getPiece(game, pieceId);
  const moved = specialForwardMove(game, side, piece, to, { allowSpecialRoutes: true, allowBalrog: true });
  if (!moved.ok) return moved;
  markSpecialUsed(game, side, "shadowfax");
  if (game.status === "playing" && piece.alive) game.pendingNormalMove = { side, pieceId };
  return { ok: true };
}

function useDarkOfMordor(game, side, pieceId, to) {
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron can use The Dark of Mordor" };
  const ready = requireOwnTurnBeforeMove(game, side);
  if (!ready.ok) return ready;
  const piece = getPiece(game, pieceId);
  const moved = specialForwardMove(game, side, piece, to, { allowSpecialRoutes: false, allowBalrog: false });
  if (!moved.ok) return moved;
  markSpecialUsed(game, side, "darkmordor");
  game.pendingNormalMove = { side, excludePieceId: pieceId };
  return { ok: true };
}

function specialForwardMove(game, side, piece, to, options) {
  if (!piece || piece.side !== side || !piece.alive) return { ok: false, error: "Piece is unavailable" };
  const forward = new Set(EDGES[side][piece.location] || []);
  if (options.allowSpecialRoutes) {
    for (const [from, dest] of SPECIAL_EDGES[side] || []) if (from === piece.location) forward.add(dest);
  }
  if (!forward.has(to)) return { ok: false, error: "Special move must be forward to an adjacent region" };
  if (piecesAt(game, to, enemyOf(side)).length) return { ok: false, error: "Special move cannot enter an enemy region" };
  if (piecesAt(game, to, side).length >= REGIONS[to].capacity) return { ok: false, error: "Region is full" };
  if (options.allowBalrog && side === SIDES.FELLOWSHIP && piece.location === "eregion" && to === "fangorn") {
    const balrog = getPiece(game, "balrog");
    if (balrog?.alive && balrog.location === "caradhras") {
      recordMoveAction(game, piece, piece.location, to, [piece.location, to], "specialMove");
      piece.revealed = true;
      balrog.revealed = true;
      recordEvent(game, { type: "ability", ability: "balrog", source: eventPiece(balrog), targets: [eventPiece(piece)] });
      defeat(game, piece);
      shuffleConcealedPieces(game);
      game.log.push(`Balrog defeated ${piece.name} during Shadowfax movement.`);
      endTurn(game);
      return { ok: true };
    }
  }
  const from = piece.location;
  piece.location = to;
  recordMoveAction(game, piece, from, to, [from, to], "specialMove");
  shuffleConcealedPieces(game);
  game.log.push(`${piece.name} moved to ${REGIONS[to].name} with a special card.`);
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo" && to === "mordor") return win(game, SIDES.FELLOWSHIP, "Frodo reached Mordor.");
  return { ok: true };
}

function useGandalfTheWhite(game, side) {
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can use Gandalf the White" };
  const gandalf = getPiece(game, "gandalf");
  if (!canUseGandalfWhite(game, side)) return { ok: false, error: "Gandalf the White cannot be used now" };
  gandalf.alive = true;
  gandalf.location = "fangorn";
  gandalf.revealed = false;
  gandalf.permanentReveal = false;
  shuffleConcealedPieces(game);
  markSpecialUsed(game, side, "gandalfwhite");
  endTurn(game);
  return { ok: true };
}

function useKingRevealed(game, side, pieceId) {
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can use A King Revealed" };
  const ready = requireOwnTurnBeforeMove(game, side);
  if (!ready.ok) return ready;
  const aragorn = getPiece(game, "aragorn");
  const target = getPiece(game, pieceId);
  if (!aragorn?.alive) return { ok: false, error: "Aragorn has been defeated" };
  if (!target || target.side !== SIDES.SAURON || !target.alive) return { ok: false, error: "Choose a Sauron character" };
  aragorn.revealed = true;
  aragorn.revealedUntilTurnEnd = SIDES.SAURON;
  game.forcedMove = { side: SIDES.SAURON, pieceId };
  markSpecialUsed(game, side, "kingrevealed");
  endTurn(game);
  return { ok: true };
}

function useGwaihir(game, side, to) {
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can use Gwaihir" };
  if (!game.battle || game.battle.phase !== "gwaihir") return { ok: false, error: "Gwaihir is not available now" };
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  if (!game.battle.retreatOptions.includes(to)) return { ok: false, error: "Illegal Gwaihir retreat" };
  markSpecialUsed(game, side, "gwaihir");
  const from = fPiece.location;
  fPiece.location = to;
  recordEvent(game, { type: "retreat", piece: eventPiece(fPiece), from, to, path: [from, to], special: "gwaihir" });
  shuffleConcealedPieces(game);
  game.log.push(`${fPiece.name} retreated to ${REGIONS[to].name} with Gwaihir.`);
  endBattle(game);
  return { ok: true };
}

function declineGwaihir(game, side) {
  if (side !== SIDES.FELLOWSHIP) return { ok: false, error: "Only Fellowship can decline Gwaihir" };
  if (!game.battle || game.battle.phase !== "gwaihir") return { ok: false, error: "Gwaihir is not pending" };
  const attacker = getPiece(game, game.battle.attacker);
  const defender = getPiece(game, game.battle.defender);
  const fPiece = attacker.side === SIDES.FELLOWSHIP ? attacker : defender;
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  game.battle.phase = "cards";
  const mayRetreat = canRetreatAtBattleStart(game, fPiece, sPiece);
  if (mayRetreat) {
    game.battle.phase = "retreat";
    const retreatType = fPiece.id === "frodo" ? "sideways" : "backward";
    game.battle.retreatOptions = game.battle.specialRetreatOptions || cardRetreatDestinations(game, fPiece, retreatType);
    return { ok: true };
  }
  continueAfterOpeningAbilities(game, attacker, fPiece, sPiece);
  return { ok: true };
}

function usePalantir(game, side, regionId) {
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron can use Palantir" };
  if (game.turn !== side || game.battle) return { ok: false, error: "Palantir must be used during Sauron's turn" };
  if (regionId === "shire" || !REGIONS[regionId]) return { ok: false, error: "Choose a non-Shire region" };
  const targets = piecesAt(game, regionId, SIDES.FELLOWSHIP);
  if (!targets.length) return { ok: false, error: "No Fellowship characters in that region" };
  for (const piece of targets) {
    piece.revealed = true;
    piece.tempRevealed = true;
  }
  markSpecialUsed(game, side, "palantir");
  return { ok: true };
}

function useRecallToMordor(game, side, pieceId) {
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron can use Recall to Mordor" };
  if (!canUseRecall(game, side)) return { ok: false, error: "Recall to Mordor cannot be used now" };
  const piece = getPiece(game, pieceId);
  if (!piece || piece.side !== side || !piece.alive) return { ok: false, error: "Choose a Sauron character" };
  const from = piece.location;
  piece.location = "mordor";
  recordMoveAction(game, piece, from, "mordor", [from, "mordor"], "specialMove");
  shuffleConcealedPieces(game);
  markSpecialUsed(game, side, "recall");
  endTurn(game);
  return { ok: true };
}

function useCrebain(game, side, pieceId) {
  if (side !== SIDES.SAURON) return { ok: false, error: "Only Sauron can use Crebain" };
  const ready = requireOwnTurnBeforeMove(game, side);
  if (!ready.ok) return ready;
  if (game.forcedMove?.side === side) return { ok: false, error: "A King Revealed forces a normal move" };
  const piece = getPiece(game, pieceId);
  if (!piece || piece.side !== SIDES.FELLOWSHIP || !piece.alive) return { ok: false, error: "Choose a Fellowship character" };
  piece.revealed = true;
  piece.permanentReveal = true;
  markSpecialUsed(game, side, "crebain");
  endTurn(game);
  return { ok: true };
}

function resolveBattle(game) {
  const battle = game.battle;
  const attacker = getPiece(game, battle.attacker);
  const defender = getPiece(game, battle.defender);
  const fPiece = attacker.side === SIDES.FELLOWSHIP ? attacker : defender;
  const sPiece = attacker.side === SIDES.SAURON ? attacker : defender;
  const fCard = battle.effectiveCards?.fellowship || battle.cards.fellowship;
  const sCard = battle.effectiveCards?.sauron || battle.cards.sauron;
  game.log.push(`Revealed: Fellowship ${battle.cards.fellowship.name}, Sauron ${battle.cards.sauron.name}.`);
  recordEvent(game, {
    type: "cardReveal",
    cards: {
      [SIDES.FELLOWSHIP]: battle.cards.fellowship,
      [SIDES.SAURON]: battle.cards.sauron
    },
    effectiveCards: {
      [SIDES.FELLOWSHIP]: fCard,
      [SIDES.SAURON]: sCard
    }
  });
  const textResult = resolveCombatText(game, attacker, defender, fPiece, sPiece, fCard, sCard);
  if (textResult.pendingRetreat) return;
  if (textResult.defeated.length) {
    recordEvent(game, { type: "battleResult", defeated: textResult.defeated.map(eventPiece) });
    discardBattleCards(game);
    for (const piece of textResult.defeated) defeat(game, piece);
    afterBattleDefeats(game, fPiece, sPiece, textResult.defeated);
    endBattle(game);
    return;
  }
  const result = compareBattleStrengths(game, attacker, fPiece, sPiece, fCard, sCard, textResult);
  recordEvent(game, { type: "battleResult", defeated: result.defeated.map(eventPiece) });
  discardBattleCards(game);
  for (const piece of result.defeated) defeat(game, piece);
  afterBattleDefeats(game, fPiece, sPiece, result.defeated);
  endBattle(game);
}

function resolveCombatText(game, attacker, defender, fPiece, sPiece, fCard, sCard) {
  const result = { defeated: [], ignoreFellowshipText: false, ignoreSauronStrength: false, pendingRetreat: false };
  const battle = game.battle;
  const sauronCardIgnored = sPiece.id === "cavetroll";
  const sauronRetreatOptions = !sauronCardIgnored && sCard.id === "sretreat" ? cardRetreatDestinations(game, sPiece, "sideways") : [];
  if (!sauronCardIgnored && sCard.id === "sretreat" && sauronRetreatOptions.length) {
    battle.phase = "cardRetreat";
    battle.retreatSide = SIDES.SAURON;
    battle.retreatPiece = sPiece.id;
    battle.retreatOptions = sauronRetreatOptions;
    result.pendingRetreat = true;
    return result;
  }
  if (!sauronCardIgnored && sCard.id === "seye" && fCard.kind === "text") result.ignoreFellowshipText = true;
  if (result.ignoreFellowshipText) return result;
  if (fCard.id === "fsacrifice") {
    result.defeated = [fPiece, sPiece];
    return result;
  }
  if (fCard.id === "fcloak" && sCard.kind === "number") result.ignoreSauronStrength = true;
  if (fCard.id === "fretreat") {
    const options = cardRetreatDestinations(game, fPiece, "backward");
    if (options.length) {
      battle.phase = "cardRetreat";
      battle.retreatSide = SIDES.FELLOWSHIP;
      battle.retreatPiece = fPiece.id;
      battle.retreatOptions = options;
      result.pendingRetreat = true;
    }
  }
  return result;
}

function compareBattleStrengths(game, attacker, fPiece, sPiece, fCard, sCard, textResult) {
  let fCardValue = fCard.kind === "number" ? fCard.value : 0;
  let sCardValue = textResult.ignoreSauronStrength ? 0 : (sCard.kind === "number" ? sCard.value : 0);
  if (sPiece.id === "warg" && fCard.kind === "text") fCardValue = 0;
  if (sPiece.id === "cavetroll") sCardValue = 0;

  let fScore = fPiece.strength + fCardValue;
  let sScore = sPiece.strength + sCardValue;
  if (fPiece.id === "sam" && game.battle?.samBoosted) fScore = fPiece.strength + fCardValue;
  if (fScore > sScore) return { defeated: [sPiece] };
  if (sScore > fScore) return { defeated: [fPiece] };
  return { defeated: [fPiece, sPiece] };
}

function resolveCardRetreat(game, side, to) {
  const battle = game.battle;
  if (!battle || battle.phase !== "cardRetreat") return { ok: false, error: "No combat-card retreat is pending" };
  if (battle.retreatSide !== side) return { ok: false, error: "Not your retreat" };
  if (!battle.retreatOptions.includes(to)) return { ok: false, error: "Illegal retreat" };
  const piece = getPiece(game, battle.retreatPiece);
  const from = piece.location;
  piece.location = to;
  recordEvent(game, { type: "retreat", piece: eventPiece(piece), from, to, path: [from, to], cardRetreat: true });
  shuffleConcealedPieces(game);
  game.log.push(`${piece.name} retreated to ${REGIONS[to].name}.`);
  discardBattleCards(game);
  endBattle(game);
  return { ok: true };
}

function discardBattleCards(game) {
  const battle = game.battle;
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    const used = battle.usedCards?.[side] || [battle.cards[side]];
    game.discards[side].push(...used);
  }
  recycleCards(game);
}

function battleRetreatOptions(game) {
  if (!game.battle) return {};
  if (game.battle.phase === "retreat" && game.battle.retreatOptions) {
    const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
    return { [fPiece.id]: game.battle.retreatOptions };
  }
  if (game.battle.phase === "cardRetreat") return { [game.battle.retreatPiece]: game.battle.retreatOptions };
  if (game.battle.phase !== "retreat") return {};
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  return { [fPiece.id]: retreatDestinations(game, fPiece) };
}

function retreatDestinations(game, piece) {
  if (!piece?.alive) return [];
  const candidates = [...backwardDestinations(piece), ...sidewaysDestinations(piece)];
  return [...new Set(candidates)].filter((region) => canRetreatTo(game, piece, region));
}

function backwardDestinations(piece) {
  const ownRoutes = EDGES[piece.side];
  return Object.entries(ownRoutes)
    .filter(([, tos]) => tos.includes(piece.location))
    .map(([from]) => from);
}

function sidewaysDestinations(piece) {
  const region = REGIONS[piece.location];
  if (!region || region.mountain) return [];
  return Object.values(REGIONS)
    .filter((candidate) => candidate.row === region.row && Math.abs(candidate.col - region.col) === 2)
    .map((candidate) => candidate.id);
}

function cardRetreatDestinations(game, piece, type) {
  const candidates = type === "backward" ? backwardDestinations(piece) : sidewaysDestinations(piece);
  return [...new Set(candidates)].filter((region) => {
    if (!canRetreatTo(game, piece, region, { blockReverseSpecial: type === "backward" })) return false;
    if (type === "sideways" && REGIONS[region].mountain) return false;
    return true;
  });
}

function canRetreatTo(game, piece, to, options = {}) {
  if (!REGIONS[to]) return false;
  if (piecesAt(game, to, enemyOf(piece.side)).length) return false;
  if (piecesAt(game, to, piece.side).length >= REGIONS[to].capacity) return false;
  if (options.blockReverseSpecial && isReverseSpecialRoute(piece.location, to, piece.side)) return false;
  return true;
}

function isReverseSpecialRoute(from, to, side) {
  return (SPECIAL_EDGES[side] || []).some(([specialFrom, specialTo]) => specialFrom === to && specialTo === from);
}

function retreatRegion(piece) {
  if (piece.side === SIDES.FELLOWSHIP) {
    const routes = Object.entries(EDGES.fellowship).filter(([, tos]) => tos.includes(piece.location));
    return routes[0]?.[0] || piece.location;
  }
  const routes = Object.entries(EDGES.sauron).filter(([, tos]) => tos.includes(piece.location));
  return routes[0]?.[0] || piece.location;
}

function defeat(game, piece) {
  const before = eventPiece(piece);
  const locationBeforeDefeat = piece.location;
  piece.alive = false;
  piece.location = null;
  piece.revealed = true;
  recordEvent(game, { type: "defeat", piece: { ...before, alive: false, location: locationBeforeDefeat }, locationBeforeDefeat });
  game.log.push(`${piece.name} was defeated.`);
  if (piece.id === "frodo") win(game, SIDES.SAURON, "Frodo was defeated.");
}

function afterBattleDefeats(game, fPiece, sPiece, defeatedPieces) {
  if (sPiece.id !== "shelob" || !defeatedPieces.includes(fPiece)) return;
  const shelob = sPiece;
  if (!shelob.alive || shelob.location === "gondor") return;
  const blocked = piecesAt(game, "gondor", SIDES.FELLOWSHIP).length > 0 || piecesAt(game, "gondor", SIDES.SAURON).length >= 2;
  if (blocked) {
    defeat(game, shelob);
  } else {
    shelob.location = "gondor";
    shuffleConcealedPieces(game);
    game.log.push("Shelob returned to Gondor.");
  }
}

function endBattle(game) {
  const battle = game.battle;
  restoreSamBoost(game, battle);
  game.battle = null;
  concealRevealed(game);
  shuffleConcealedPieces(game);
  if (game.status !== "playing") return;
  if (gameOverCheck(game)) return;
  const attacker = getPiece(game, battle.attacker);
  if (attacker?.alive && attacker.location === battle.region) {
    const enemies = piecesAt(game, battle.region, enemyOf(attacker.side));
    if (enemies.length) {
      startBattle(game, attacker);
      return;
    }
  }
  endTurn(game);
}

function restoreSamBoost(game, battle) {
  if (!battle?.samBoosted) return;
  const sam = getPiece(game, "sam");
  if (sam && typeof battle.samOriginalStrength === "number") sam.strength = battle.samOriginalStrength;
}

function concealRevealed(game) {
  for (const piece of game.pieces) {
    if (piece.alive && !piece.permanentReveal && !piece.tempRevealed && !piece.revealedUntilTurnEnd) piece.revealed = false;
  }
}

function recycleCards(game) {
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    if (game.hands[side].length === 0) {
      game.hands[side] = game.discards[side];
      game.discards[side] = [];
      game.log.push(`${sideName(side)} recovered all combat cards.`);
    }
  }
}

function gameOverCheck(game) {
  if (piecesAt(game, "shire", SIDES.SAURON).length >= 3) return win(game, SIDES.SAURON, "Three Sauron characters reached the Shire.");
  if (getPiece(game, "frodo")?.alive && getPiece(game, "frodo")?.location === "mordor") return win(game, SIDES.FELLOWSHIP, "Frodo reached Mordor.");
  if (!Object.keys(legalMoves(game, game.turn)).length) return win(game, enemyOf(game.turn), `${sideName(game.turn)} has no legal move.`);
  return false;
}

function endTurn(game) {
  const endingSide = game.turn;
  game.orcsFirstAttackUsed = false;
  clearTemporaryReveals(game, endingSide);
  game.movedThisTurn = false;
  game.pendingNormalMove = null;
  game.turn = enemyOf(game.turn);
  shuffleConcealedPieces(game);
  if (!Object.keys(legalMoves(game, game.turn)).length) win(game, enemyOf(game.turn), `${sideName(game.turn)} has no legal move.`);
}

function clearTemporaryReveals(game, endingSide) {
  for (const piece of game.pieces) {
    if (endingSide === SIDES.FELLOWSHIP) piece.palantirMarked = false;
    if (piece.tempRevealed && endingSide === SIDES.SAURON) piece.palantirMarked = true;
    if (piece.tempRevealed && !piece.permanentReveal && !piece.revealedUntilTurnEnd) piece.revealed = false;
    piece.tempRevealed = false;
    if (piece.revealedUntilTurnEnd === endingSide) {
      piece.revealedUntilTurnEnd = null;
      if (!piece.permanentReveal && !piece.tempRevealed) piece.revealed = false;
    }
  }
}

function win(game, side, reason) {
  game.status = "game_over";
  game.winner = side;
  game.reason = reason;
  recordEvent(game, { type: "win", side, reason });
  game.log.push(`${sideName(side)} wins: ${reason}`);
  return { ok: true };
}

function sideName(side) {
  return side === SIDES.FELLOWSHIP ? "Fellowship" : "Sauron";
}
