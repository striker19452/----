import { applyAction, legalActions, legalMoves, SIDES, REGIONS } from "./game.mjs";

const RECOMMENDED_SPECIALS = {
  [SIDES.FELLOWSHIP]: ["shadowfax", "gwaihir"],
  [SIDES.SAURON]: ["palantir", "darkmordor"]
};

const SAURON_SPECIAL_PACKAGES = [
  ["palantir", "darkmordor"],
  ["crebain", "darkmordor"],
  ["palantir", "recall"],
  ["palantir", "crebain"],
  ["darkmordor", "crebain"]
];

const SAURON_SETUP_PLANS = [
  {
    name: "center",
    placements: {
      balrog: "mordor",
      witchking: "mordor",
      blackrider: "mordor",
      warg: "mordor",
      shelob: "gondor",
      flyingnazgul: "dagorlad",
      saruman: "fangorn",
      orcs: "mirkwood",
      cavetroll: "rohan"
    }
  },
  {
    name: "moria",
    placements: {
      balrog: "mordor",
      warg: "mordor",
      blackrider: "mordor",
      saruman: "mordor",
      shelob: "gondor",
      witchking: "dagorlad",
      orcs: "fangorn",
      flyingnazgul: "mirkwood",
      cavetroll: "rohan"
    }
  },
  {
    name: "rider",
    placements: {
      blackrider: "mordor",
      warg: "mordor",
      orcs: "mordor",
      balrog: "mordor",
      shelob: "gondor",
      witchking: "dagorlad",
      flyingnazgul: "fangorn",
      saruman: "mirkwood",
      cavetroll: "rohan"
    }
  },
  {
    name: "rightTrap",
    placements: {
      balrog: "mordor",
      blackrider: "mordor",
      flyingnazgul: "mordor",
      warg: "mordor",
      cavetroll: "gondor",
      witchking: "dagorlad",
      saruman: "fangorn",
      orcs: "mirkwood",
      shelob: "rohan"
    }
  }
];

const SAURON_PLAN_WEIGHTS = {
  hunter: { hunt: 1.35, block: 0.95, shire: 0.75, trap: 0.75, info: 1.2, risk: 1.15 },
  blocker: { hunt: 1, block: 1.45, shire: 0.75, trap: 1, info: 1, risk: 0.9 },
  shireRush: { hunt: 0.8, block: 0.85, shire: 1.7, trap: 0.75, info: 0.8, risk: 1.05 },
  trap: { hunt: 0.9, block: 1, shire: 0.75, trap: 1.5, info: 1.05, risk: 0.65 }
};

const SAURON_STYLE_PROFILES = [
  { opening: "hunter", variance: 2.2, conserveCards: 0.9 },
  { opening: "blocker", variance: 1.4, conserveCards: 1.1 },
  { opening: "shireRush", variance: 2.8, conserveCards: 0.8 },
  { opening: "trap", variance: 1.8, conserveCards: 1.25 }
];

const FRODO_CHOKEPOINTS = new Set(["dagorlad", "gondor", "mirkwood", "fangorn", "rohan"]);
const FRODO_FINAL_APPROACHES = new Set(["dagorlad", "gondor"]);
const FRODO_SHADOWFAX_LAUNCHES = {
  mirkwood: ["dagorlad"],
  fangorn: ["dagorlad", "gondor"],
  rohan: ["gondor"]
};
const SHADOWFAX_DANGER = {
  dagorlad: 90,
  gondor: 90,
  mirkwood: 55,
  fangorn: 55,
  rohan: 55,
  highPass: 25,
  mistyMountains: 25,
  caradhras: 25,
  gapOfRohan: 25
};

const MOVEMENT_EDGES = {
  [SIDES.FELLOWSHIP]: {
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
  [SIDES.SAURON]: {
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

const FELLOWSHIP_SPECIAL_BACKWARD_BLOCKS = new Set(["fangorn->eregion"]);

const SETUP_PLANS = {
  [SIDES.FELLOWSHIP]: {
    frodo: "shire",
    sam: "shire",
    gandalf: "shire",
    aragorn: "shire",
    pippin: "arthedain",
    merry: "cardolan",
    legolas: "rhudaur",
    gimli: "eregion",
    boromir: "enedwaith"
  },
  [SIDES.SAURON]: {
    ...SAURON_SETUP_PLANS[0].placements
  }
};

const PIECE_VALUES = {
  frodo: 100,
  gandalf: 16,
  aragorn: 14,
  sam: 12,
  legolas: 10,
  gimli: 10,
  merry: 9,
  pippin: 7,
  boromir: 5,
  balrog: 15,
  shelob: 14,
  witchking: 14,
  saruman: 12,
  flyingnazgul: 10,
  blackrider: 11,
  cavetroll: 9,
  orcs: 8,
  warg: 8
};

const UNKNOWN_VALUES = {
  [SIDES.FELLOWSHIP]: 8,
  [SIDES.SAURON]: 11
};

const CARD_VALUES = {
  fmagic: 4,
  smagic: 5,
  fsacrifice: 5,
  fcloak: 4,
  fretreat: 3,
  seye: 4,
  sretreat: 3
};

const COMBAT_DECKS = {
  [SIDES.FELLOWSHIP]: [
    { id: "f1", side: SIDES.FELLOWSHIP, name: "1", kind: "number", value: 1 },
    { id: "f2", side: SIDES.FELLOWSHIP, name: "2", kind: "number", value: 2 },
    { id: "f3", side: SIDES.FELLOWSHIP, name: "3", kind: "number", value: 3 },
    { id: "f4", side: SIDES.FELLOWSHIP, name: "4", kind: "number", value: 4 },
    { id: "f5", side: SIDES.FELLOWSHIP, name: "5", kind: "number", value: 5 },
    { id: "fmagic", side: SIDES.FELLOWSHIP, name: "Magic", kind: "text", value: 0 },
    { id: "fsacrifice", side: SIDES.FELLOWSHIP, name: "Noble Sacrifice", kind: "text", value: 0 },
    { id: "fcloak", side: SIDES.FELLOWSHIP, name: "Elven Cloak", kind: "text", value: 0 },
    { id: "fretreat", side: SIDES.FELLOWSHIP, name: "Retreat", kind: "text", value: 0 }
  ],
  [SIDES.SAURON]: [
    { id: "s1", side: SIDES.SAURON, name: "1", kind: "number", value: 1 },
    { id: "s2", side: SIDES.SAURON, name: "2", kind: "number", value: 2 },
    { id: "s3", side: SIDES.SAURON, name: "3", kind: "number", value: 3 },
    { id: "s4", side: SIDES.SAURON, name: "4", kind: "number", value: 4 },
    { id: "s5", side: SIDES.SAURON, name: "5", kind: "number", value: 5 },
    { id: "s6", side: SIDES.SAURON, name: "6", kind: "number", value: 6 },
    { id: "smagic", side: SIDES.SAURON, name: "Magic", kind: "text", value: 0 },
    { id: "seye", side: SIDES.SAURON, name: "Eye of Sauron", kind: "text", value: 0 },
    { id: "sretreat", side: SIDES.SAURON, name: "Retreat", kind: "text", value: 0 }
  ]
};

const WIN_SCORE = 100000;

export function chooseAiAction(game, side, options = {}) {
  const difficulty = options.difficulty || "normal";
  const actions = legalActions(game, side);
  if (!actions.length) return null;
  if (difficulty === "easy" && Math.random() < 0.45) return randomItem(actions);
  if (game.status === "setup") return chooseSetupAction(game, side, actions);
  if (game.battle) return chooseBattleAction(game, side, actions, options);
  return chooseStrategicAction(game, side, actions, options);
}

function chooseSetupAction(game, side, actions) {
  const setup = game.setup[side];
  // Openings are deterministic per game, but Sauron rotates between viable packages
  // so the computer does not always start Palantir + Dark of Mordor.
  const preferred = preferredSpecials(game, side);
  const specialAction = actions.find((action) =>
    action.type === "setSpecialSelection" &&
    preferred.every((id) => action.cards.includes(id))
  );
  if (setup.specialSelection.length !== 2 && specialAction) return specialAction;

  const plan = setupPlanFor(game, side);
  for (const piece of setupOrder(side)) {
    if (setup.placements[piece]) continue;
    const planned = actions.find((action) =>
      action.type === "placeSetupPiece" &&
      action.pieceId === piece &&
      action.regionId === plan[piece]
    );
    if (planned) return planned;
  }

  return actions.find((action) => action.type === "readySetup") ||
    actions.find((action) => action.type === "randomizeSetupPieces") ||
    bestScored(actions, (action) => scoreSetupFallback(side, action));
}

function chooseStrategicAction(game, side, actions, options) {
  const knowledge = knowledgeFrom(game, side);
  const enemy = enemyOf(side);
  const depth = options.difficulty === "hard" ? 2 : 1;
  const plan = strategyContext(game, side);
  const candidates = cautiousStrategicActions(game, side, actions, knowledge);
  return flexibleBestScored(game, side, candidates, (action) => {
    const immediate = tacticalActionScore(game, side, action, knowledge, plan);
    if (actionWouldRevealHiddenEnemy(game, side, action, knowledge)) {
      return evaluateState(game, side, knowledge, plan) + immediate;
    }
    const simulated = simulateAction(game, side, action);
    if (!simulated.ok) return -WIN_SCORE;
    let score = evaluateState(simulated.game, side, knowledge, plan) + immediate;
    if (depth > 1 && simulated.game.status === "playing") {
      const enemyActions = legalActions(simulated.game, enemy);
      if (enemyActions.length) {
        const enemyKnowledge = knowledgeFrom(simulated.game, enemy);
        const replies = enemyActions
          .map((reply) => simulateAction(simulated.game, enemy, reply))
          .filter((result) => result.ok)
          .map((result) => evaluateState(result.game, side, knowledge, plan) - evaluateState(result.game, enemy, enemyKnowledge) * 0.25);
        if (replies.length) score = Math.min(score, ...replies);
      }
    }
    return score;
  });
}

function cautiousStrategicActions(game, side, actions, knowledge) {
  if (side !== SIDES.SAURON || actions.length <= 1) return actions;
  const filtered = actions.filter((action) =>
    !isAvoidableBlindRaid(game, action, knowledge) &&
    !isAvoidableGandalfFeed(game, action, knowledge)
  );
  return filtered.length ? filtered : actions;
}

function isAvoidableBlindRaid(game, action, knowledge) {
  if (action.type !== "move") return false;
  const piece = getPiece(game, action.pieceId);
  if (!piece || !["blackrider", "flyingnazgul"].includes(piece.id)) return false;
  const enemies = piecesAt(game, action.to, SIDES.FELLOWSHIP);
  if (!enemies.length) return false;
  if (action.to === "shire" && piecesAt(game, "shire", SIDES.SAURON).length >= 2) return false;
  if (enemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "frodo")) return false;
  return enemies.every((enemy) => !pieceKnownTo(SIDES.SAURON, enemy, knowledge));
}

function isAvoidableGandalfFeed(game, action, knowledge) {
  if (action.type !== "move") return false;
  const piece = getPiece(game, action.pieceId);
  if (!piece || !["blackrider", "flyingnazgul", "saruman", "cavetroll"].includes(piece.id)) return false;
  return piecesAt(game, action.to, SIDES.FELLOWSHIP)
    .some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "gandalf");
}

function chooseBattleAction(game, side, actions, options) {
  const knowledge = knowledgeFrom(game, side);
  const plan = strategyContext(game, side);
  return flexibleBestScored(game, side, actions, (action) => {
    const tactical = tacticalBattleScore(game, side, action, knowledge, plan);
    const simulated = simulateAction(game, side, action);
    if (!simulated.ok) return -WIN_SCORE;
    return tactical + evaluateState(simulated.game, side, knowledge, plan) * 0.35 + cardConservationScore(game, side, action, plan);
  });
}

function simulateAction(game, side, action) {
  const clone = structuredClone(game);
  const originalRandom = Math.random;
  Math.random = () => 0;
  try {
    const result = applyAction(clone, side, structuredClone(action));
    return result.ok ? { ok: true, game: clone } : { ok: false, error: result.error };
  } finally {
    Math.random = originalRandom;
  }
}

function evaluateState(game, side, knowledge, plan = strategyContext(game, side)) {
  // The evaluator stays inside the legal rule engine: actions are simulated with
  // applyAction, while hidden enemy identities are converted to probabilities.
  const enemy = enemyOf(side);
  if (game.status === "game_over") {
    if (game.winner === side) return WIN_SCORE;
    if (game.winner === enemy) return -WIN_SCORE;
  }

  let score = 0;
  score += materialScore(game, side, knowledge);
  score -= materialScore(game, enemy, knowledge) * 0.8;
  score += objectiveScore(game, side, knowledge, plan);
  score -= objectiveScore(game, enemy, knowledge) * 0.9;
  const enemyMobility = hasHiddenEnemyPieces(game, side, knowledge) ? 0 : mobilityScore(game, enemy) * 0.65;
  score += mobilityScore(game, side) - enemyMobility;
  score += formationScore(game, side, knowledge, plan);
  score -= threatScore(game, side, knowledge);
  if (game.turn === side) score += 2;
  return score;
}

function hasHiddenEnemyPieces(game, side, knowledge) {
  return game.pieces.some((piece) =>
    piece.side === enemyOf(side) &&
    piece.alive &&
    piece.location &&
    !pieceKnownTo(side, piece, knowledge)
  );
}

function materialScore(game, side, knowledge) {
  return game.pieces
    .filter((piece) => piece.alive && piece.side === side)
    .reduce((sum, piece) => sum + pieceValue(piece, knowledge), 0);
}

function objectiveScore(game, side, knowledge, plan) {
  if (side === SIDES.FELLOWSHIP) {
    const frodo = getKnownPiece(game, "frodo", knowledge);
    if (frodo?.alive && frodo.location) {
      return progressScore(side, frodo.location) * 15 + safeRouteBonus(game, frodo.location, side);
    }
    const candidates = likelyFrodoLocations(game, knowledge);
    if (!candidates.length) return -WIN_SCORE / 2;
    return candidates.reduce((sum, candidate) => {
      const route = progressScore(side, candidate.regionId) * 15 + safeRouteBonus(game, candidate.regionId, side);
      return sum + route * candidate.weight;
    }, 0) / candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  }
  const shireCount = piecesAt(game, "shire", SIDES.SAURON).length;
  const weights = planWeights(plan);
  let score = shireCount * 45 * weights.shire;
  score += knownFrodoDefenseStateScore(game, knowledge) * weights.block;
  const candidates = likelyFrodoLocations(game, knowledge);
  if (candidates.length) {
    const chasers = game.pieces.filter((piece) => piece.side === SIDES.SAURON && piece.alive && piece.location);
    for (const candidate of candidates) {
      const distance = Math.min(...chasers.map((piece) => boardDistance(piece.location, candidate.regionId)));
      score += Math.max(0, 10 - distance) * candidate.weight * 1.6 * weights.hunt;
      score += shadowfaxDangerScore(game, candidate.regionId) * candidate.weight * 0.25 * weights.block;
    }
    score += sauronChokepointControl(game, candidates) * 8 * weights.block;
  }
  return score;
}

function formationScore(game, side, knowledge, plan) {
  if (side === SIDES.FELLOWSHIP) {
    const frodo = getKnownPiece(game, "frodo", knowledge);
    const sam = getKnownPiece(game, "sam", knowledge);
    let score = 0;
    if (frodo?.alive && sam?.alive && frodo.location === sam.location) score += 18;
    const blockers = game.pieces.filter((piece) =>
      piece.side === SIDES.FELLOWSHIP &&
      piece.id !== "frodo" &&
      piece.alive &&
      frodo?.location &&
      boardDistance(piece.location, frodo.location) <= 2
    );
    score += blockers.length * 3;
    return score;
  }
  const weights = planWeights(plan);
  return piecesAt(game, "shire", SIDES.SAURON).length * 12 * weights.shire +
    centralControlScore(game, side) * weights.block +
    trapFormationScore(game) * weights.trap;
}

function threatScore(game, side, knowledge) {
  if (side !== SIDES.FELLOWSHIP) return 0;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location) return WIN_SCORE / 2;
  const sauronPieces = game.pieces.filter((piece) => piece.side === SIDES.SAURON && piece.alive && piece.location);
  return sauronPieces.reduce((sum, piece) => {
    const distance = boardDistance(piece.location, frodo.location);
    const value = pieceKnownTo(SIDES.FELLOWSHIP, piece, knowledge) ? pieceValue(piece, knowledge) : UNKNOWN_VALUES[SIDES.SAURON];
    return sum + Math.max(0, 6 - distance) * value;
  }, 0);
}

function tacticalActionScore(game, side, action, knowledge, plan) {
  if (action.type === "move") return tacticalMoveScore(game, side, action, knowledge, plan);
  if (action.type === "useSpecial") return tacticalSpecialScore(game, side, action, knowledge, plan);
  return 0;
}

function actionWouldRevealHiddenEnemy(game, side, action, knowledge) {
  if (action.type === "useSpecial" && action.cardId === "palantir") {
    return piecesAt(game, action.regionId, enemyOf(side)).some((piece) => !pieceKnownTo(side, piece, knowledge));
  }
  if (action.type === "useSpecial" && action.cardId === "crebain") {
    const piece = getPiece(game, action.pieceId);
    return piece && piece.side === enemyOf(side) && !pieceKnownTo(side, piece, knowledge);
  }
  if (action.type !== "move") return false;
  return piecesAt(game, action.to, enemyOf(side)).some((piece) => !pieceKnownTo(side, piece, knowledge));
}

function tacticalMoveScore(game, side, action, knowledge, plan = strategyContext(game, side)) {
  const piece = getPiece(game, action.pieceId);
  if (!piece) return -1000;
  const enemies = piecesAt(game, action.to, enemyOf(side));
  const weights = planWeights(plan);
  let score = progressScore(side, action.to) * (piece.id === "frodo" ? 7 : 2);
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo" && action.to === "mordor") score += WIN_SCORE;
  if (side === SIDES.SAURON && action.to === "shire" && piecesAt(game, "shire", side).length >= 2) score += WIN_SCORE;
  if (enemies.length) {
    score += estimateAttackScore(game, side, piece, enemies, knowledge);
    if (piece.id === "frodo") score -= 45;
  }
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo") {
    score -= frodoMountainDanger(game, piece, action.to, knowledge);
  }
  if (side === SIDES.SAURON) {
    score += sauronFrodoHuntMoveScore(game, piece, action, knowledge) * weights.hunt;
    score += sauronPlanMoveScore(game, piece, action, knowledge, plan);
    score += knownFrodoDefenseMoveScore(game, piece, action, knowledge) * weights.block;
  }
  return score;
}

function tacticalBattleScore(game, side, action, knowledge, plan) {
  if (action.type === "playCard") return scoreCombatCard(game, side, action, knowledge, plan);
  if (action.type === "chooseMagic") return scoreMagic(game, side, action);
  if (action.type === "chooseBattleTarget") return scoreBattleTarget(game, side, action, knowledge);
  if (action.type === "sarumanNoCards") return scoreSarumanNoCards(game);
  if (action.type === "sarumanUseCards") return scoreSarumanUseCards(game, knowledge);
  if (action.type === "replaceWithSam" || action.type === "revealFrodoForSam") return 22;
  if (action.type === "declineSam" || action.type === "declineSamBoost") return 1;
  if (action.type === "useSpecial" && action.cardId === "gwaihir") return scoreGwaihir(game, action, knowledge);
  if (action.type === "retreat" || action.type === "cardRetreat" || action.type === "useSpecial") return scoreRetreat(game, side, action);
  if (action.type === "declineGwaihir") return scoreDeclineGwaihir(game, knowledge);
  if (action.type === "declineRetreat") return 2;
  return 0;
}

function scoreCombatCard(game, side, action, knowledge, plan) {
  const card = game.hands[side].find((item) => item.id === action.cardId);
  const own = battlePiece(game, side);
  const enemy = battlePiece(game, enemyOf(side));
  if (!card || !own || !enemy) return 0;

  let score = scoreCardAgainstDistribution(game, side, card, own, enemy, knowledge);
  if (side === SIDES.FELLOWSHIP && own.id === "frodo") {
    score += scoreFrodoSurvivalCard(game, card, own, enemy, knowledge);
  }
  if (side === SIDES.SAURON) {
    score += sauronPlanCardScore(game, card, own, enemy, plan);
  }
  return score;
}

function scoreMagic(game, side, action) {
  const card = game.discards[side].find((item) => item.id === action.cardId);
  if (!card) return 0;
  const own = battlePiece(game, side);
  const enemy = battlePiece(game, enemyOf(side));
  if (!own || !enemy) return card.kind === "number" ? 12 + card.value : 8 + (CARD_VALUES[card.id] || 1);
  return scoreCardAgainstDistribution(game, side, card, own, enemy, knowledgeFrom(game, side)) + 8;
}

function scoreBattleTarget(game, side, action, knowledge) {
  if (action.target.type === "hidden") {
    const attacker = getPiece(game, game.battle?.attacker);
    const enemies = piecesAt(game, game.battle?.region, enemyOf(side)).filter((piece) => !pieceKnownTo(side, piece, knowledge));
    return attacker ? 10 + estimateAttackScore(game, side, attacker, enemies, knowledge) : 10 + UNKNOWN_VALUES[enemyOf(side)];
  }
  const target = getPiece(game, action.target.pieceId);
  const attacker = getPiece(game, game.battle?.attacker);
  return target && attacker ? 10 + estimateAttackScore(game, side, attacker, [target], knowledge) : 0;
}

function tacticalSpecialScore(game, side, action, knowledge, plan = strategyContext(game, side)) {
  const weights = planWeights(plan);
  if (action.cardId === "palantir") {
    const suspicion = frodoSuspicionAt(game, action.regionId, knowledge);
    const occupants = piecesAt(game, action.regionId, SIDES.FELLOWSHIP).length;
    const actionable = palantirActionableScore(game, action.regionId, knowledge);
    return suspicion * 42 * weights.info +
      occupants * 4 +
      routeImportance(action.regionId, SIDES.FELLOWSHIP) +
      actionable * 24 -
      specialResourceCost(game, side, "palantir") -
      (suspicion || actionable ? 0 : 28);
  }
  if (action.cardId === "crebain") return scoreCrebain(game, action, knowledge, weights);
  if (action.cardId === "gandalfwhite") return scoreGandalfWhite(game, knowledge);
  if (action.cardId === "recall") return scoreRecall(game, action, knowledge);
  if (action.cardId === "kingrevealed") return scoreKingRevealed(game, action, knowledge);
  if (action.cardId === "shadowfax") return scoreShadowfax(game, action, knowledge);
  if (action.cardId === "darkmordor") {
    const piece = getPiece(game, action.pieceId);
    return piece ? sauronFrodoHuntMoveScore(game, piece, action, knowledge) * 0.75 * weights.hunt +
      progressScore(side, action.to) * 2 * weights.shire +
      darkMordorTempoScore(game, piece, action, knowledge, plan) -
      specialResourceCost(game, side, "darkmordor") : -20;
  }
  if (action.cardId === "gwaihir") return scoreGwaihir(game, action, knowledge);
  return 0;
}

function scoreSarumanNoCards(game) {
  const saruman = battlePiece(game, SIDES.SAURON);
  const enemy = battlePiece(game, SIDES.FELLOWSHIP);
  if (!saruman || !enemy) return 0;
  if (saruman.strength > enemy.strength) return expectedEnemyValue(enemy, SIDES.SAURON, knowledgeFrom(game, SIDES.SAURON)) * 2.5 + 18;
  if (saruman.strength === enemy.strength) return (expectedEnemyValue(enemy, SIDES.SAURON, knowledgeFrom(game, SIDES.SAURON)) - PIECE_VALUES.saruman) * 1.5;
  return -PIECE_VALUES.saruman * 3;
}

function scoreSarumanUseCards(game, knowledge) {
  const saruman = battlePiece(game, SIDES.SAURON);
  const enemy = battlePiece(game, SIDES.FELLOWSHIP);
  if (!saruman || !enemy) return 4;
  if (enemy.id !== "gandalf" || !pieceKnownByRules(enemy)) return 4;
  return bestSauronCardAfterGandalfReveal(game, saruman, enemy, knowledge) + 8;
}

function scoreRetreat(game, side, action) {
  const to = action.to;
  const piece = action.type === "useSpecial" ? battlePiece(game, SIDES.FELLOWSHIP) : battlePiece(game, side);
  if (!to || !piece) return 0;
  return progressScore(piece.side, to) * 5 - dangerAt(game, to, piece.side) + (piece.id === "frodo" ? 25 : 8);
}

function specialResourceCost(game, side, cardId) {
  const base = {
    gwaihir: 76,
    shadowfax: 58,
    darkmordor: 45,
    palantir: 28,
    crebain: 42,
    recall: 34,
    gandalfwhite: 32,
    kingrevealed: 36
  }[cardId] ?? 25;
  const knowledge = knowledgeFrom(game, side);
  const frodo = getKnownPiece(game, "frodo", knowledge);
  const urgentFrodo = frodo?.alive && (FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo));
  if (cardId === "gwaihir" && battlePiece(game, SIDES.FELLOWSHIP)?.id === "frodo") return Math.max(8, base - 46);
  if (urgentFrodo && ["shadowfax", "darkmordor", "kingrevealed", "palantir", "crebain"].includes(cardId)) return Math.max(12, base - 18);
  return base;
}

function scoreGwaihir(game, action, knowledge) {
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  const sPiece = battlePiece(game, SIDES.SAURON);
  if (!fPiece || !sPiece || !action.to) return -40;
  if (game.battle?.attacker === fPiece.id && fPiece.id !== "frodo") return -140;
  let score = scoreRetreat(game, SIDES.FELLOWSHIP, action) - specialResourceCost(game, SIDES.FELLOWSHIP, "gwaihir");
  if (fPiece.id === "frodo") {
    score += 170;
    if (FRODO_FINAL_APPROACHES.has(fPiece.location)) score += 60;
    if (["dagorlad", "gondor", "mirkwood", "fangorn", "rohan"].includes(action.to)) score += 20;
  } else if (["sam", "gandalf", "aragorn"].includes(fPiece.id)) {
    score += 34 + (PIECE_VALUES[fPiece.id] || 0);
  } else if ((PIECE_VALUES[fPiece.id] || 0) <= 7) {
    score -= 28;
  }
  if (["balrog", "witchking", "shelob", "saruman"].includes(sPiece.id)) score += 18;
  score -= Math.max(0, declineGwaihirTacticalValue(game, knowledge)) * 1.25;
  return score;
}

function scoreDeclineGwaihir(game, knowledge) {
  return 2 + declineGwaihirTacticalValue(game, knowledge);
}

function declineGwaihirTacticalValue(game, knowledge) {
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  const sPiece = battlePiece(game, SIDES.SAURON);
  if (!fPiece || !sPiece) return 0;
  if (fPiece.id === "frodo") return -180;
  if (game.battle?.attacker === fPiece.id) return 42;
  const enemyValue = expectedEnemyValue(sPiece, SIDES.FELLOWSHIP, knowledge);
  const ownValue = PIECE_VALUES[fPiece.id] || fPiece.strength || 0;
  if (fPiece.id === "boromir" && !["warg", "balrog"].includes(sPiece.id)) return enemyValue * 4 - ownValue * 2 + 18;
  if (fPiece.id === "legolas" && sPiece.id === "flyingnazgul") return enemyValue * 4 + 32;
  if (fPiece.id === "gimli" && sPiece.id === "orcs") return enemyValue * 4 + 28;
  if (fPiece.id === "merry" && sPiece.id === "witchking") return enemyValue * 4 + 34;
  if (sPiece.id === "warg") return -80;
  return (enemyValue - ownValue) * 1.3;
}

function scoreShadowfax(game, action, knowledge) {
  const piece = getPiece(game, action.pieceId);
  if (!piece || piece.side !== SIDES.FELLOWSHIP) return -40;
  let score = progressScore(SIDES.FELLOWSHIP, action.to) * 16 - dangerAt(game, action.to, SIDES.FELLOWSHIP);
  if (piece.id === "frodo") {
    if (action.to === "mordor" && (legalMoves(game, SIDES.FELLOWSHIP)[piece.id] || []).includes("mordor")) return WIN_SCORE / 2;
    score += 90 + shadowfaxDangerScore(game, action.to);
    if (FRODO_FINAL_APPROACHES.has(action.to)) score += 180;
    if (action.to === "mordor") score += WIN_SCORE;
    score -= frodoMountainDanger(game, piece, action.to, knowledge, { viaShadowfax: true });
  } else {
    score += (PIECE_VALUES[piece.id] || 0) * 1.6;
    if (["gandalf", "aragorn", "sam"].includes(piece.id)) score += 18;
  }
  const enemies = piecesAt(game, action.to, SIDES.SAURON);
  if (enemies.length) score -= 80;
  return score - specialResourceCost(game, SIDES.FELLOWSHIP, "shadowfax");
}

function scoreGandalfWhite(game, knowledge) {
  const gandalf = getPiece(game, "gandalf");
  if (!gandalf || gandalf.alive) return -60;
  let score = 58;
  if (piecesAt(game, "fangorn", SIDES.SAURON).length) score -= 70;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (frodo?.alive && FRODO_FINAL_APPROACHES.has(frodo.location)) score -= 115;
  if (frodoCanShadowfaxToMordor(game, frodo)) score -= 70;
  return score - specialResourceCost(game, SIDES.FELLOWSHIP, "gandalfwhite");
}

function scoreKingRevealed(game, action, knowledge) {
  const aragorn = getPiece(game, "aragorn");
  const target = getPiece(game, action.pieceId);
  if (!aragorn?.alive || !target || target.side !== SIDES.SAURON) return -50;
  let score = 18 + routeImportance(target.location, SIDES.FELLOWSHIP) * 6;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (frodo?.alive) {
    const exits = frodoThreatExitRegions(game, frodo);
    if (target.location === frodo.location) score += FRODO_FINAL_APPROACHES.has(frodo.location) ? 135 : 70;
    if (exits.includes(target.location)) score += 90;
    if (FRODO_FINAL_APPROACHES.has(frodo.location) && !exits.includes(target.location) && target.location !== frodo.location) score -= 90;
  }
  score += (PIECE_VALUES[target.id] || 0) * 1.2;
  return score - specialResourceCost(game, SIDES.FELLOWSHIP, "kingrevealed");
}

function scoreRecall(game, action, knowledge) {
  const piece = getPiece(game, action.pieceId);
  if (!piece || piece.side !== SIDES.SAURON) return -50;
  let score = 18 + (PIECE_VALUES[piece.id] || 0) * 1.4;
  if (["balrog", "shelob", "witchking", "saruman"].includes(piece.id)) score += 18;
  if (piece.location === "shire") score -= 95;
  if (["dagorlad", "gondor", "mirkwood", "fangorn", "rohan"].includes(piece.location)) score -= 28;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (frodo?.alive && (FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo))) score -= 120;
  if (piecesAt(game, "mordor", SIDES.SAURON).length >= 3) score -= 30;
  return score - specialResourceCost(game, SIDES.SAURON, "recall");
}

function scoreCrebain(game, action, knowledge, weights) {
  const target = getPiece(game, action.pieceId);
  if (!target || target.side !== SIDES.FELLOWSHIP || target.permanentReveal) return -50;
  const known = pieceKnownTo(SIDES.SAURON, target, knowledge);
  const suspicion = frodoSuspicionAt(game, target.location, knowledge);
  let score = suspicion * 70 * weights.info + routeImportance(target.location, SIDES.FELLOWSHIP) * 5;
  if (known) {
    if (target.id === "frodo") score += 160;
    if (["gandalf", "aragorn", "sam"].includes(target.id)) score += 36;
    score += (PIECE_VALUES[target.id] || 0) * 1.8;
  } else {
    score += 18;
  }
  const immediateAttackers = game.pieces.filter((piece) =>
    piece.side === SIDES.SAURON &&
    piece.alive &&
    (legalMoves(game, SIDES.SAURON)[piece.id] || []).includes(target.location)
  ).length;
  score += immediateAttackers * 18;
  return score - specialResourceCost(game, SIDES.SAURON, "crebain");
}

function cardConservationScore(game, side, action, plan) {
  if (action.type !== "playCard") return 0;
  const card = game.hands[side].find((item) => item.id === action.cardId);
  if (!card || card.kind !== "number") return 0;
  return -card.value * 1.4 * (plan?.style?.conserveCards || 1);
}

function knowledgeFrom(game, side) {
  const knownEnemyIds = new Set(game.pieces
    .filter((piece) => piece.side !== side && piece.alive && pieceKnownByRules(piece))
    .map((piece) => piece.id));
  for (const event of game.lastEvents || []) {
    for (const piece of eventPieces(event)) {
      if (piece.side !== side && piece.alive !== false) knownEnemyIds.add(piece.id);
    }
  }
  return {
    side,
    knownEnemyIds
  };
}

function eventPieces(event) {
  const pieces = [];
  if (event?.piece) pieces.push(event.piece);
  if (event?.attacker) pieces.push(event.attacker);
  if (event?.defender) pieces.push(event.defender);
  if (event?.source) pieces.push(event.source);
  if (Array.isArray(event?.pieces)) pieces.push(...event.pieces);
  if (Array.isArray(event?.targets)) pieces.push(...event.targets);
  return pieces;
}

function setupPlanFor(game, side) {
  if (side !== SIDES.SAURON) return SETUP_PLANS[side];
  return SAURON_SETUP_PLANS[stableHash(`${game.id || ""}:setup`) % SAURON_SETUP_PLANS.length].placements;
}

function preferredSpecials(game, side) {
  if (side !== SIDES.SAURON) return RECOMMENDED_SPECIALS[side] || [];
  const plan = strategyContext(game, side);
  if (plan.mode === "hunter") {
    const hunter = SAURON_SPECIAL_PACKAGES.find((cards) => cards.includes("palantir") && cards.includes("darkmordor"));
    if (hunter && stableHash(`${game.id || ""}:hunter`) % 3 !== 0) return hunter;
  }
  if (plan.mode === "trap") {
    const trap = SAURON_SPECIAL_PACKAGES.find((cards) => cards.includes("crebain") && cards.includes("darkmordor"));
    if (trap && stableHash(`${game.id || ""}:trap`) % 2 === 0) return trap;
  }
  return SAURON_SPECIAL_PACKAGES[
    (stableHash(game.id || "") * 7 + stableHash("specials")) % SAURON_SPECIAL_PACKAGES.length
  ];
}

function strategyContext(game, side) {
  if (side !== SIDES.SAURON) return { mode: "fellowship", style: { variance: 0.8, conserveCards: 1 } };
  const style = SAURON_STYLE_PROFILES[stableHash(`${game.id || ""}:style`) % SAURON_STYLE_PROFILES.length];
  return {
    mode: chooseSauronPlan(game, style.opening),
    style
  };
}

function chooseSauronPlan(game, fallback) {
  const frodo = getPiece(game, "frodo");
  const shireCount = piecesAt(game, "shire", SIDES.SAURON).length;
  if (shireCount >= 2) return "shireRush";
  if (frodo?.alive && pieceKnownByRules(frodo)) {
    if (["dagorlad", "gondor"].includes(frodo.location)) return "hunter";
    if (["mirkwood", "fangorn", "rohan"].includes(frodo.location)) return "blocker";
    return "hunter";
  }
  const sauronCenter = game.pieces.filter((piece) =>
    piece.side === SIDES.SAURON &&
    piece.alive &&
    ["mirkwood", "fangorn", "rohan", "mistyMountains", "caradhras"].includes(piece.location)
  ).length;
  if (sauronCenter < 2 && fallback !== "shireRush") return "blocker";
  return fallback || "hunter";
}

function planWeights(plan) {
  return SAURON_PLAN_WEIGHTS[plan?.mode] || { hunt: 1, block: 1, shire: 1, trap: 1, info: 1, risk: 1 };
}

function stableHash(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pieceKnownTo(viewer, piece, knowledge) {
  if (piece.side === viewer) return true;
  if (knowledge) return knowledge.knownEnemyIds.has(piece.id);
  return pieceKnownByRules(piece);
}

function pieceKnownByRules(piece) {
  return Boolean(piece.revealed || piece.permanentReveal || piece.tempRevealed || piece.revealedUntilTurnEnd);
}

function pieceValue(piece, knowledge) {
  if (!piece) return 0;
  if (knowledge && !pieceKnownTo(knowledge.side, piece, knowledge)) return UNKNOWN_VALUES[piece.side];
  return PIECE_VALUES[piece.id] || piece.strength || UNKNOWN_VALUES[piece.side] || 6;
}

function expectedEnemyValue(piece, viewer, knowledge) {
  if (!piece) return 0;
  if (pieceKnownTo(viewer, piece, knowledge)) return PIECE_VALUES[piece.id] || piece.strength || 0;
  return UNKNOWN_VALUES[piece.side];
}

function getKnownPiece(game, id, knowledge) {
  const piece = getPiece(game, id);
  if (!piece) return null;
  if (!knowledge || pieceKnownTo(knowledge.side, piece, knowledge)) return piece;
  return null;
}

function knownFrodoLocation(game, knowledge) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  return frodo?.alive ? frodo.location : null;
}

function likelyFrodoLocations(game, knowledge) {
  const known = knownFrodoLocation(game, knowledge);
  if (known) return [{ regionId: known, weight: 5, known: true }];

  // Fair hidden-info model: Sauron may infer from public positions and reveals,
  // but does not read the real id of concealed Fellowship pieces.
  const candidates = game.pieces
    .filter((piece) =>
      piece.side === SIDES.FELLOWSHIP &&
      piece.alive &&
      piece.location &&
      !pieceKnownTo(knowledge.side, piece, knowledge)
    )
    .map((piece) => ({
      regionId: piece.location,
      weight: 1 + progressScore(SIDES.FELLOWSHIP, piece.location) * 0.8 + shadowfaxDangerScore(game, piece.location) / 35
    }));

  const grouped = new Map();
  for (const candidate of candidates) {
    grouped.set(candidate.regionId, (grouped.get(candidate.regionId) || 0) + candidate.weight);
  }
  return [...grouped.entries()]
    .map(([regionId, weight]) => ({ regionId, weight, known: false }))
    .sort((a, b) => b.weight - a.weight);
}

function mobilityScore(game, side) {
  if (game.status !== "playing" || game.battle) return 0;
  return Object.values(legalMoves(game, side)).reduce((sum, destinations) => sum + destinations.length, 0) * 2;
}

function safeRouteBonus(game, regionId, side) {
  return Math.max(0, 10 - dangerAt(game, regionId, side));
}

function dangerAt(game, regionId, side) {
  const enemy = enemyOf(side);
  return game.pieces
    .filter((piece) => piece.side === enemy && piece.alive && piece.location)
    .reduce((sum, piece) => sum + Math.max(0, 4 - boardDistance(piece.location, regionId)), 0);
}

function frodoMountainDanger(game, frodo, regionId, knowledge, options = {}) {
  const region = REGIONS[regionId];
  if (!frodo?.alive || !region?.mountain || regionId === "mordor") return 0;

  const projectedFrodo = { ...frodo, location: regionId };
  const attackers = projectedSauronAttackers(game, frodo, regionId);
  const nearbyEnemies = game.pieces.filter((piece) =>
    piece.side === SIDES.SAURON &&
    piece.alive &&
    piece.location &&
    boardDistance(piece.location, regionId) <= 2.5
  );
  const own = handFlags(game.hands[SIDES.FELLOWSHIP] || []);
  const enemy = handFlags(game.hands[SIDES.SAURON] || []);
  const hasRetreatCard = own.retreat && cardRetreatOptions(game, projectedFrodo, "fretreat").length > 0;
  const sam = getPiece(game, "sam");
  const samCover = sam?.alive && sam.location === regionId;
  const gwaihirReady = hasAvailableSpecial(game, SIDES.FELLOWSHIP, "gwaihir");

  let risk = 58;
  risk += attackers.reduce((sum, attacker) => {
    if (pieceKnownTo(SIDES.FELLOWSHIP, attacker, knowledge)) return sum + frodoHunterThreat(attacker.id);
    return sum + 56;
  }, 0);
  if (attackers.length > 1) risk += (attackers.length - 1) * 28;
  risk += nearbyEnemies.reduce((sum, enemyPiece) => {
    const known = pieceKnownTo(SIDES.FELLOWSHIP, enemyPiece, knowledge);
    const threat = known ? frodoHunterThreat(enemyPiece.id) : UNKNOWN_VALUES[SIDES.SAURON] * 4;
    return sum + Math.max(0, 3 - boardDistance(enemyPiece.location, regionId)) * threat * 0.18;
  }, 0);

  if (attackers.some((piece) => piece.id === "flyingnazgul")) risk += 38;
  if (attackers.some((piece) => piece.id === "blackrider")) risk += 36;
  if (attackers.some((piece) => piece.id === "saruman")) risk += 34;
  if (attackers.some((piece) => piece.id === "warg")) risk += 28;

  if (!gwaihirReady) risk += 30;
  if (!samCover) risk += 24;
  if (!hasRetreatCard) risk += 22;
  if (enemy.eye && (hasRetreatCard || own.cloak || own.sacrifice || own.magic)) risk += 24;
  if (enemy.maxNumber >= 5) risk += 18;
  if (enemy.magic && game.discards[SIDES.SAURON]?.length) risk += 12;

  if (gwaihirReady) risk -= 36;
  if (samCover) risk -= 42;
  if (hasRetreatCard && !enemy.eye) risk -= 32;
  if (own.highNumber) risk -= 8;

  if (options.viaShadowfax) {
    risk -= shadowfaxMountainExitRelief(game, frodo, regionId, knowledge);
  }

  return Math.max(0, risk);
}

function projectedSauronAttackers(game, frodo, regionId) {
  const originalLocation = frodo.location;
  const originalTurn = game.turn;
  const originalBattle = game.battle;
  frodo.location = regionId;
  game.turn = SIDES.SAURON;
  game.battle = null;
  try {
    const moves = legalMoves(game, SIDES.SAURON);
    return game.pieces.filter((piece) =>
      piece.side === SIDES.SAURON &&
      piece.alive &&
      (moves[piece.id] || []).includes(regionId)
    );
  } finally {
    frodo.location = originalLocation;
    game.turn = originalTurn;
    game.battle = originalBattle;
  }
}

function frodoHunterThreat(pieceId) {
  return {
    saruman: 92,
    warg: 88,
    balrog: 84,
    shelob: 82,
    witchking: 78,
    cavetroll: 74,
    blackrider: 70,
    flyingnazgul: 68,
    orcs: 64
  }[pieceId] || UNKNOWN_VALUES[SIDES.SAURON] * 5;
}

function shadowfaxMountainExitRelief(game, frodo, regionId, knowledge) {
  const exits = (MOVEMENT_EDGES[SIDES.FELLOWSHIP][regionId] || []).filter((to) =>
    !piecesAt(game, to, SIDES.SAURON).length &&
    piecesAt(game, to, SIDES.FELLOWSHIP).length < REGIONS[to].capacity
  );
  if (!exits.length) return 0;
  const safestExitDanger = Math.min(...exits.map((to) => {
    const projected = { ...frodo, location: to };
    return REGIONS[to]?.mountain ? frodoMountainDanger(game, projected, to, knowledge) : dangerAt(game, to, SIDES.FELLOWSHIP) * 8;
  }));
  return Math.max(10, 64 - safestExitDanger);
}

function centralControlScore(game, side) {
  const center = ["fangorn", "mistyMountains", "eregion", "caradhras", "mirkwood", "rohan"];
  return game.pieces.filter((piece) => piece.side === side && piece.alive && center.includes(piece.location)).length * 5;
}

function trapFormationScore(game) {
  let score = 0;
  const balrog = getPiece(game, "balrog");
  if (balrog?.alive && balrog.location === "caradhras") score += 18;
  const shelob = getPiece(game, "shelob");
  if (shelob?.alive && ["gondor", "rohan", "fangorn"].includes(shelob.location)) score += 8;
  const warg = getPiece(game, "warg");
  if (warg?.alive && ["gondor", "dagorlad", "fangorn"].includes(warg.location)) score += 8;
  const saruman = getPiece(game, "saruman");
  if (saruman?.alive && ["fangorn", "gondor", "dagorlad"].includes(saruman.location)) score += 6;
  return score;
}

function buildOpponentPieceModel(game, side, knowledge) {
  const enemy = enemyOf(side);
  const aliveEnemies = game.pieces.filter((piece) => piece.side === enemy && piece.alive);
  const hiddenPool = aliveEnemies.filter((piece) => !pieceKnownTo(side, piece, knowledge));
  const models = new Map();

  for (const piece of aliveEnemies) {
    if (pieceKnownTo(side, piece, knowledge)) {
      models.set(piece.id, { piece, candidates: [{ id: piece.id, weight: 1 }] });
      continue;
    }
    const candidates = hiddenPool.map((candidate) => ({
      id: candidate.id,
      weight: hiddenPieceCandidateWeight(candidate.id, piece.location, side, game)
    }));
    models.set(piece.id, { piece, candidates: normalizeCandidates(candidates) });
  }
  return models;
}

function hiddenPieceCandidateWeight(candidateId, regionId, viewer, game) {
  const progress = progressScore(enemyOf(viewer), regionId);
  if (candidateId === "frodo") return 1 + progress * 1.2 + shadowfaxDangerScore(game, regionId) / 30;
  if (candidateId === "sam") return 1 + progress * 0.45;
  if (["merry", "legolas", "gimli"].includes(candidateId)) return 1 + progress * 0.25;
  if (candidateId === "witchking" || candidateId === "balrog" || candidateId === "shelob") return 1.3 + progress * 0.2;
  return 1;
}

function normalizeCandidates(candidates) {
  const total = candidates.reduce((sum, candidate) => sum + candidate.weight, 0) || 1;
  return candidates.map((candidate) => ({ ...candidate, weight: candidate.weight / total }));
}

function estimateAttackScore(game, side, attacker, enemies, knowledge) {
  const models = buildOpponentPieceModel(game, side, knowledge);
  if (!enemies.length) return 0;
  return enemies.reduce((sum, enemy) => {
    const model = models.get(enemy.id);
    return sum + estimateMatchupOutcome(game, attacker, model || { piece: enemy, candidates: [{ id: enemy.id, weight: 1 }] }, side);
  }, 0) / enemies.length;
}

function estimateMatchupOutcome(game, attacker, defenderModel, side) {
  // This is the move-level combat model: it uses the public candidate pool for
  // hidden pieces, then values attacks that either win before cards or enter a
  // favorable card fight.
  return defenderModel.candidates.reduce((sum, candidate) => {
    const defender = getPiece(game, candidate.id);
    if (!defender) return sum;
    const text = openingTextMatchupScore(attacker, defender, side);
    const cardFight = expectedCardFightScore(game, side, attacker, defender);
    const cardGame = gameTheoryAttackMoveScore(game, side, attacker, defender);
    const targetValue = PIECE_VALUES[defender.id] || defender.strength;
    const ownValue = PIECE_VALUES[attacker.id] || attacker.strength;
    const frodoBonus = defender.id === "frodo" ? 120 : 0;
    const survivalRisk = Math.max(0, defender.strength - attacker.strength) * ownValue * 0.35;
    const blindRaidPenalty = blindRaidRisk(game, attacker, defender, side);
    return sum + candidate.weight * (
      targetValue * 2.2 +
      frodoBonus +
      text +
      cardFight +
      cardGame.score -
      survivalRisk -
      blindRaidPenalty -
      cardGame.penalty -
      weakHandAttackPenalty(game, side, attacker, defender) -
      gandalfAttackPenalty(game, side, attacker, defender)
    );
  }, 0);
}

function gameTheoryAttackMoveScore(game, side, attacker, defender) {
  const ownCards = game.hands[side].length ? game.hands[side] : COMBAT_DECKS[side];
  const attackerInBattle = { ...attacker, location: defender.location };
  const enemyInBattle = { ...defender };
  const enemyValue = PIECE_VALUES[defender.id] || defender.strength || 8;
  const ownValue = PIECE_VALUES[attacker.id] || attacker.strength || 8;
  let best = null;
  for (const card of ownCards) {
    const stats = gameTheoryCardStats(game, side, card, attackerInBattle, enemyInBattle);
    const ownIsFellowship = side === SIDES.FELLOWSHIP;
    const killRate = ownIsFellowship ? stats.fKill : stats.sKill;
    const deathRate = ownIsFellowship ? stats.sKill : stats.fKill;
    const ownSurviveRate = ownIsFellowship ? stats.fSurvive : stats.sSurvive;
    const ownRetreatRate = ownIsFellowship ? stats.fRetreat : stats.sRetreat;
    const enemyRetreatRate = ownIsFellowship ? stats.sRetreat : stats.fRetreat;
    const score =
      killRate * (46 + enemyValue * 3.2) -
      deathRate * (52 + ownValue * 3.4) +
      ownSurviveRate * 12 +
      enemyRetreatRate * 14 +
      ownRetreatRate * retreatUtility(attacker, defender) * 0.25 +
      stats.mutual * (enemyValue - ownValue) * 1.4;
    if (!best || score > best.score) {
      best = { score, killRate, deathRate, ownSurviveRate, card };
    }
  }
  if (!best) return { score: 0, penalty: 0 };

  const textScore = openingTextMatchupScore(attacker, defender, side);
  const valuableForcedAttack = defender.id === "frodo" || textScore >= 80;
  let penalty = 0;
  if (!valuableForcedAttack && best.killRate < 0.28 && best.deathRate > 0.44) {
    penalty += (0.28 - best.killRate) * 120 + (best.deathRate - 0.44) * 100;
  }
  if (!valuableForcedAttack && best.ownSurviveRate < 0.35 && ownValue >= enemyValue) {
    penalty += (0.35 - best.ownSurviveRate) * ownValue * 4;
  }
  return { ...best, penalty };
}

function blindRaidRisk(game, attacker, defender, side) {
  if (side !== SIDES.SAURON || attacker.side !== SIDES.SAURON || defender.side !== SIDES.FELLOWSHIP) return 0;
  if (pieceKnownByRules(defender)) return 0;
  const highMobilityHunter = ["blackrider", "flyingnazgul"].includes(attacker.id);
  if (!highMobilityHunter) return 0;
  let risk = 0;
  if (["eregion", "rhudaur", "enedwaith"].includes(defender.location)) risk += 45;
  if (progressScore(SIDES.FELLOWSHIP, defender.location) <= 2) risk += 25;
  if (!hasAvailableSpecial(game, SIDES.SAURON, "palantir") && attacker.id === "blackrider") risk += 20;
  if (attacker.id === "flyingnazgul") risk += 12;
  return risk;
}

function openingTextMatchupScore(attacker, defender, side) {
  if (attacker.id === "merry" && defender.id === "witchking") return 95;
  if (attacker.id === "legolas" && defender.id === "flyingnazgul") return 90;
  if (attacker.id === "gimli" && defender.id === "orcs") return 85;
  if (attacker.id === "boromir" && !["warg", "balrog"].includes(defender.id)) return PIECE_VALUES[defender.id] * 1.7 - 8;
  if (attacker.id === "orcs") return defender.id === "frodo" ? 105 : 34;
  if (attacker.id === "warg" && defender.side === SIDES.FELLOWSHIP && fellowshipTextThreat(defender.id)) return 46;
  if (attacker.id === "witchking" && defender.id === "merry") return -120;
  if (attacker.id === "flyingnazgul" && defender.id === "legolas") return -105;
  if (attacker.id === "orcs" && defender.id === "gimli") return -95;
  if (side === SIDES.FELLOWSHIP && attacker.id === "frodo") return -50;
  return 0;
}

function fellowshipTextThreat(id) {
  return ["frodo", "sam", "pippin", "merry", "gandalf", "legolas", "gimli", "boromir"].includes(id);
}

function expectedCardFightScore(game, side, own, enemy) {
  const ownCards = game.hands[side].filter((card) => card.kind === "number");
  const enemyCards = buildCombatCardModel(game, side).cards.filter((item) => item.card.kind === "number");
  if (!ownCards.length || !enemyCards.length) return 0;
  const ownMedian = median(ownCards.map((card) => card.value));
  const enemyExpected = enemyCards.reduce((sum, item) => sum + item.card.value * item.weight, 0);
  return (own.strength + ownMedian - enemy.strength - enemyExpected) * 5;
}

function gandalfAttackPenalty(game, side, attacker, defender) {
  if (!isRevealedGandalfBattle(side, attacker, defender)) return 0;
  if (attacker.id === "orcs") return 0;
  const worstResponseScore = bestSauronCardAfterGandalfReveal(game, attacker, defender);
  const forceResourcePressure = ["balrog", "shelob", "witchking"].includes(attacker.id);
  if (forceResourcePressure) return worstResponseScore < -20 ? 8 : 0;
  const riskyRolePenalty = {
    flyingnazgul: 90,
    blackrider: 86,
    saruman: 96,
    cavetroll: 70
  }[attacker.id] || 35;
  const losingPenalty = Math.max(0, -worstResponseScore) * 1.15;
  return riskyRolePenalty + losingPenalty;
}

function isRevealedGandalfBattle(side, attacker, defender) {
  return side === SIDES.SAURON &&
    attacker?.side === SIDES.SAURON &&
    attacker.id !== "warg" &&
    defender?.id === "gandalf" &&
    pieceKnownByRules(defender);
}

function bestSauronCardAfterGandalfReveal(game, sPiece, gandalf, knowledge) {
  const cards = game.hands[SIDES.SAURON].length ? game.hands[SIDES.SAURON] : COMBAT_DECKS[SIDES.SAURON];
  if (!cards.length) return compareCharacterFallbackScore(SIDES.SAURON, sPiece, gandalf, knowledge);
  return Math.max(...cards.map((card) => gandalfBestResponseScore(game, sPiece, gandalf, card, knowledge)));
}

function gandalfBestResponseScore(game, sPiece, gandalf, sCard, knowledge) {
  const fellowshipCards = game.hands[SIDES.FELLOWSHIP].length ? game.hands[SIDES.FELLOWSHIP] : COMBAT_DECKS[SIDES.FELLOWSHIP];
  if (!fellowshipCards.length) return compareCharacterFallbackScore(SIDES.SAURON, sPiece, gandalf, knowledge);
  return Math.min(...fellowshipCards.map((fCard) =>
    evaluateBattleCardPair(game, SIDES.SAURON, sPiece, gandalf, sCard, fCard, knowledge)
  ));
}

function compareCharacterFallbackScore(side, own, enemy, knowledge) {
  const ownValue = pieceValue(own, knowledge);
  const enemyValue = expectedEnemyValue(enemy, side, knowledge);
  if (own.strength > enemy.strength) return enemyValue * 3;
  if (enemy.strength > own.strength) return -ownValue * 3;
  return enemyValue - ownValue;
}

function weakHandAttackPenalty(game, side, attacker, defender) {
  const bestNumber = game.hands[side]
    .filter((card) => card.kind === "number")
    .reduce((best, card) => Math.max(best, card.value), 0);
  const gap = defender.strength - attacker.strength - bestNumber;
  if (gap < 0) return 0;
  return (gap + 1) * (defender.id === "frodo" ? 5 : 18);
}

function buildHandState(game, side) {
  const enemy = enemyOf(side);
  const ownHand = game.hands[side] || [];
  const enemyHand = game.hands[enemy] || [];
  const ownDiscards = game.discards[side] || [];
  const enemyDiscards = game.discards[enemy] || [];
  return {
    side,
    enemy,
    ownHand,
    enemyHand,
    ownDiscards,
    enemyDiscards,
    ownHas: handFlags(ownHand),
    enemyHas: handFlags(enemyHand),
    ownDiscardHas: handFlags(ownDiscards),
    enemyDiscardHas: handFlags(enemyDiscards)
  };
}

function handFlags(cards) {
  const numbers = cards.filter((card) => card.kind === "number").map((card) => card.value);
  return {
    highNumber: numbers.some((value) => value >= 5),
    maxNumber: numbers.length ? Math.max(...numbers) : 0,
    magic: cards.some((card) => card.id.endsWith("magic")),
    retreat: cards.some((card) => card.id === "fretreat" || card.id === "sretreat"),
    eye: cards.some((card) => card.id === "seye"),
    cloak: cards.some((card) => card.id === "fcloak"),
    sacrifice: cards.some((card) => card.id === "fsacrifice"),
    textCount: cards.filter((card) => card.kind === "text").length,
    numberCount: numbers.length
  };
}

function buildCombatCardModel(game, side, ownCandidate = null) {
  const handState = buildHandState(game, side);
  const enemy = handState.enemy;
  const chosen = game.battle?.cards?.[enemy];
  if (chosen) return { side: enemy, cards: [{ card: chosen, weight: 1 }] };
  const cards = handState.enemyHand
    .map((card) => ({ card, weight: combatCardLikelihood(game, side, card, ownCandidate, handState) }));
  const total = cards.reduce((sum, item) => sum + item.weight, 0) || 1;
  return { side: enemy, cards: cards.map((item) => ({ card: item.card, weight: item.weight / total })) };
}

function combatCardLikelihood(game, side, card, ownCandidate = null, handState = buildHandState(game, side)) {
  const own = battlePiece(game, side);
  const enemy = battlePiece(game, enemyOf(side));
  if (!own || !enemy) return 1;
  if (card.kind === "number") {
    const needed = Math.max(1, own.strength - enemy.strength + 1);
    return 1 + Math.max(0, 4 - Math.abs(card.value - needed)) * 0.35;
  }
  if (card.id === "seye") {
    const candidateText = ownCandidate?.kind === "text";
    const ownTextDensity = handState.ownHand.length ? handState.ownHas.textCount / handState.ownHand.length : 0;
    return candidateText ? 3.2 : 1 + ownTextDensity * 1.8;
  }
  if (card.id === "fretreat" || card.id === "sretreat") return PIECE_VALUES[enemy.id] > PIECE_VALUES[own.id] ? 1.8 : 0.9;
  if (card.id === "fcloak") return own.side === SIDES.SAURON && own.strength >= enemy.strength ? 1.8 : 1;
  if (card.id === "fsacrifice") return PIECE_VALUES[own.id] > PIECE_VALUES[enemy.id] ? 1.7 : 0.8;
  if (card.id.endsWith("magic")) return game.discards[card.side].length ? 1.6 : 0.7;
  return 1;
}

function scoreCardAgainstDistribution(game, side, card, own, enemy, knowledge) {
  if (side === SIDES.SAURON && own.id === "cavetroll") {
    return scoreIgnoredCaveTrollCard(card);
  }
  if (side === SIDES.SAURON && own.id !== "warg" && enemy.id === "gandalf" && pieceKnownByRules(enemy) && !game.battle?.cards?.[SIDES.FELLOWSHIP]) {
    return gandalfBestResponseScore(game, own, enemy, card, knowledge) +
      cardSpecificSwing(game, side, card, own, enemy, { side: SIDES.FELLOWSHIP, cards: [] }) +
      gandalfCardPressureAdjustment(own, enemy, card);
  }
  const model = buildCombatCardModel(game, side, card);
  const outcome = model.cards.reduce((sum, item) => {
    return sum + item.weight * evaluateBattleCardPair(game, side, own, enemy, card, item.card, knowledge);
  }, 0);
  const swing = cardSpecificSwing(game, side, card, own, enemy, model);
  return outcome + swing + handStateCardAdjustment(game, side, card, own, enemy, model) +
    gameTheoryCardScore(game, side, card, own, enemy);
}

function gameTheoryCardScore(game, side, card, own, enemy) {
  const stats = gameTheoryCardStats(game, side, card, own, enemy);
  const ownIsFellowship = side === SIDES.FELLOWSHIP;
  const killRate = ownIsFellowship ? stats.fKill : stats.sKill;
  const deathRate = ownIsFellowship ? stats.sKill : stats.fKill;
  const ownRetreatRate = ownIsFellowship ? stats.fRetreat : stats.sRetreat;
  const enemyRetreatRate = ownIsFellowship ? stats.sRetreat : stats.fRetreat;
  const ownSurviveRate = ownIsFellowship ? stats.fSurvive : stats.sSurvive;
  const enemyValue = PIECE_VALUES[enemy.id] || enemy.strength || 8;
  const ownValue = PIECE_VALUES[own.id] || own.strength || 8;
  let score = 0;
  score += killRate * (68 + enemyValue * 4);
  score -= deathRate * (62 + ownValue * 4);
  score += ownSurviveRate * 18;
  score += enemyRetreatRate * Math.max(8, enemyValue * 1.4);
  score += ownRetreatRate * retreatUtility(own, enemy) * 0.45;
  score += stats.mutual * (enemyValue - ownValue) * 2.2;
  score += (ownIsFellowship ? stats.utility : -stats.utility) * 26;

  if (own.id === "frodo") {
    score += ownSurviveRate * 85;
    score -= deathRate * 220;
  }
  if (enemy.id === "frodo") {
    score += killRate * 260;
    score -= enemyRetreatRate * 65;
  }
  return score;
}

function gameTheoryCardStats(game, side, card, own, enemy) {
  const enemySide = enemyOf(side);
  const enemyChosen = game.battle?.cards?.[enemySide];
  const enemyCards = enemyChosen ? [enemyChosen] : (game.hands[enemySide].length ? game.hands[enemySide] : COMBAT_DECKS[enemySide]);
  const totals = {
    fKill: 0,
    sKill: 0,
    mutual: 0,
    fRetreat: 0,
    sRetreat: 0,
    fSurvive: 0,
    sSurvive: 0,
    utility: 0
  };
  const count = enemyCards.length || 1;
  for (const enemyCard of enemyCards) {
    const fCard = side === SIDES.FELLOWSHIP ? card : enemyCard;
    const sCard = side === SIDES.SAURON ? card : enemyCard;
    const outcome = resolveGameTheoryInitialPair(game, own, enemy, fCard, sCard);
    totals.fKill += outcome.fKill;
    totals.sKill += outcome.sKill;
    totals.mutual += outcome.code === "mutual" ? 1 : 0;
    totals.fRetreat += outcome.code === "fRetreat" ? 1 : 0;
    totals.sRetreat += outcome.code === "sRetreat" ? 1 : 0;
    totals.fSurvive += outcome.fSurvive;
    totals.sSurvive += outcome.sSurvive;
    totals.utility += outcome.utility;
  }
  return Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, value / count]));
}

function resolveGameTheoryInitialPair(game, own, enemy, fInitial, sInitial) {
  const fOptions = gameTheoryEffectiveCards(game, SIDES.FELLOWSHIP, fInitial);
  const sOptions = gameTheoryEffectiveCards(game, SIDES.SAURON, sInitial);
  if (fInitial.id === "fmagic" && sInitial.id === "smagic") {
    let bestForSauron = null;
    for (const sCard of sOptions) {
      const bestFellowshipResponse = fOptions
        .map((fCard) => resolveGameTheoryEffectivePair(game, own, enemy, fCard, sCard))
        .sort((a, b) => b.utility - a.utility)[0];
      if (!bestForSauron || bestFellowshipResponse.utility < bestForSauron.utility) bestForSauron = bestFellowshipResponse;
    }
    return bestForSauron || resolveGameTheoryEffectivePair(game, own, enemy, fInitial, sInitial);
  }
  if (sInitial.id === "smagic") {
    return sOptions
      .map((sCard) => resolveGameTheoryEffectivePair(game, own, enemy, fInitial, sCard))
      .sort((a, b) => a.utility - b.utility)[0];
  }
  if (fInitial.id === "fmagic") {
    return fOptions
      .map((fCard) => resolveGameTheoryEffectivePair(game, own, enemy, fCard, sInitial))
      .sort((a, b) => b.utility - a.utility)[0];
  }
  return resolveGameTheoryEffectivePair(game, own, enemy, fInitial, sInitial);
}

function gameTheoryEffectiveCards(game, side, card) {
  if (card.id !== "fmagic" && card.id !== "smagic") return [card];
  return game.discards[side].length ? game.discards[side] : [card];
}

function resolveGameTheoryEffectivePair(game, own, enemy, fCard, sCard) {
  const fPiece = own.side === SIDES.FELLOWSHIP ? own : enemy;
  const sPiece = own.side === SIDES.SAURON ? own : enemy;
  if (sCard.id === "sretreat" && cardRetreatOptions(game, sPiece, "sretreat").length) return gameTheoryOutcome("sRetreat");
  const eyeBlocks = sCard.id === "seye" && fCard.kind === "text";
  if (eyeBlocks) return gameTheoryRawCompare(fPiece.strength, sPiece.strength);
  if (fCard.id === "fsacrifice") return gameTheoryOutcome("mutual");
  if (fCard.id === "fretreat" && cardRetreatOptions(game, fPiece, "fretreat").length) return gameTheoryOutcome("fRetreat");
  const fValue = fCard.kind === "number" ? fCard.value : 0;
  const sValue = fCard.id === "fcloak" && sCard.kind === "number" ? 0 : (sCard.kind === "number" ? sCard.value : 0);
  return gameTheoryRawCompare(fPiece.strength + fValue, sPiece.strength + sValue);
}

function gameTheoryRawCompare(fScore, sScore) {
  if (fScore > sScore) return gameTheoryOutcome("fKill");
  if (sScore > fScore) return gameTheoryOutcome("sKill");
  return gameTheoryOutcome("mutual");
}

function gameTheoryOutcome(code) {
  const outcomes = {
    fKill: { fKill: 1, sKill: 0, fSurvive: 1, sSurvive: 0, utility: 1 },
    sKill: { fKill: 0, sKill: 1, fSurvive: 0, sSurvive: 1, utility: -1 },
    mutual: { fKill: 0, sKill: 0, fSurvive: 0, sSurvive: 0, utility: 0 },
    fRetreat: { fKill: 0, sKill: 0, fSurvive: 1, sSurvive: 1, utility: -0.25 },
    sRetreat: { fKill: 0, sKill: 0, fSurvive: 1, sSurvive: 1, utility: 0.25 }
  };
  return { code, ...outcomes[code] };
}

function scoreIgnoredCaveTrollCard(card) {
  if (card.kind === "number") return -card.value;
  if (card.id.endsWith("magic")) return -80;
  return -(CARD_VALUES[card.id] || 4) - 18;
}

function handStateCardAdjustment(game, side, card, own, enemy, model) {
  const handState = buildHandState(game, side);
  let score = 0;
  const enemyEyeChance = model.cards
    .filter((item) => item.card.id === "seye")
    .reduce((sum, item) => sum + item.weight, 0);
  if (side === SIDES.FELLOWSHIP && card.kind === "text" && enemyEyeChance > 0) {
    score -= enemyEyeChance * (own.id === "frodo" ? 70 : 34);
  }
  if (side === SIDES.FELLOWSHIP && card.id === "fretreat" && handState.enemyHas.eye) {
    score -= own.id === "frodo" ? 35 : 16;
  }
  if (side === SIDES.FELLOWSHIP && card.id === "fcloak" && handState.enemyHas.eye) {
    score -= own.id === "frodo" ? 24 : 12;
  }
  if (side === SIDES.SAURON && card.id === "seye") {
    score += handState.enemyHas.retreat || handState.enemyHas.cloak || handState.enemyHas.sacrifice ? 22 : 0;
  }
  return score;
}

function gandalfCardPressureAdjustment(own, enemy, card) {
  if (enemy.id !== "gandalf") return 0;
  if (own.id === "warg" && card.id === "seye") return -120;
  if (card.id === "sretreat" && ["balrog", "shelob", "witchking"].includes(own.id)) return -45;
  if (card.id === "smagic" && own.strength >= enemy.strength) return -24;
  if (card.kind === "number" && own.strength >= enemy.strength) return card.value * 7;
  if (own.id === "warg" && card.kind === "number") return card.value * 8;
  return 0;
}

function scoreFrodoSurvivalCard(game, card, frodo, enemy, knowledge) {
  const handState = buildHandState(game, SIDES.FELLOWSHIP);
  const model = buildCombatCardModel(game, SIDES.FELLOWSHIP, card);
  const eyeChance = model.cards
    .filter((item) => item.card.id === "seye")
    .reduce((sum, item) => sum + item.weight, 0);
  const numberChance = model.cards
    .filter((item) => item.card.kind === "number")
    .reduce((sum, item) => sum + item.weight, 0);
  const finalApproach = FRODO_FINAL_APPROACHES.has(frodo.location);
  const noCleanRetreat = !cardRetreatOptions(game, frodo, "fretreat").length;
  let score = 0;

  if (finalApproach) score += 24;
  if (card.id === "fretreat") {
    score += cardRetreatOptions(game, frodo, "fretreat").length ? 46 : -40;
    score -= eyeChance * 95;
    if (finalApproach) score -= 30;
  }
  if (card.id === "fcloak") {
    score += numberChance * 72;
    score -= eyeChance * 70;
  }
  if (card.id === "fsacrifice") {
    score -= 35;
    if (enemy.id !== "frodo" && (PIECE_VALUES[enemy.id] || 0) >= 12) score += 20;
  }
  if (card.id === "fmagic") {
    const best = bestMagicReplacementGain(game, SIDES.FELLOWSHIP, frodo, enemy);
    score += best;
    if (!handState.ownDiscards.length) score -= 25;
  }
  if (card.kind === "number") {
    const allIn = finalApproach || noCleanRetreat || handState.enemyHas.eye;
    score += allIn ? card.value * 10 : card.value * 3;
    if (card.value >= 5 && finalApproach) score += 30;
  }
  if (enemy.id === "warg" && card.kind === "text") score -= 18;
  if (knowledge && !pieceKnownTo(SIDES.FELLOWSHIP, enemy, knowledge)) score -= card.kind === "number" ? 0 : 4;
  return score;
}

function evaluateBattleCardPair(game, side, own, enemy, ownCard, enemyCard, knowledge) {
  const fPiece = own.side === SIDES.FELLOWSHIP ? own : enemy;
  const sPiece = own.side === SIDES.SAURON ? own : enemy;
  const fCard = side === SIDES.FELLOWSHIP ? ownCard : enemyCard;
  const sCard = side === SIDES.SAURON ? ownCard : enemyCard;
  const ownValue = pieceValue(own, knowledge);
  const enemyValue = expectedEnemyValue(enemy, side, knowledge);
  const sauronCardIgnored = sPiece.id === "cavetroll";

  if (!sauronCardIgnored && sCard.id === "sretreat" && cardRetreatOptions(game, sPiece, "sretreat").length) {
    return side === SIDES.SAURON ? retreatUtility(own, enemy) : -retreatUtility(enemy, own);
  }

  const eyeBlocksText = !sauronCardIgnored && sCard.id === "seye" && fCard.kind === "text";
  if (!eyeBlocksText && fCard.id === "fsacrifice") return enemyValue - ownValue;
  if (!eyeBlocksText && fCard.id === "fretreat" && cardRetreatOptions(game, fPiece, "fretreat").length) {
    return side === SIDES.FELLOWSHIP ? retreatUtility(own, enemy) : -retreatUtility(enemy, own);
  }

  let fCardValue = fCard.kind === "number" ? fCard.value : 0;
  let sCardValue = !sauronCardIgnored && sCard.kind === "number" ? sCard.value : 0;
  if (!eyeBlocksText && fCard.id === "fcloak" && sCard.kind === "number") sCardValue = 0;
  if (sPiece.id === "warg" && fCard.kind === "text") fCardValue = 0;

  const fScore = fPiece.strength + fCardValue;
  const sScore = sPiece.strength + sCardValue;
  const ownWins = side === SIDES.FELLOWSHIP ? fScore > sScore : sScore > fScore;
  const enemyWins = side === SIDES.FELLOWSHIP ? sScore > fScore : fScore > sScore;
  if (ownWins) return enemyValue * 3 + (enemy.id === "frodo" ? 160 : 0);
  if (enemyWins) return -ownValue * 3 - (own.id === "frodo" ? 160 : 0);
  return enemyValue - ownValue;
}

function cardSpecificSwing(game, side, card, own, enemy, model) {
  if (own.id === "cavetroll" && side === SIDES.SAURON) return card.kind === "number" ? -card.value * 3 : -(CARD_VALUES[card.id] || 4) * 4;
  if (card.id === "seye" && own.id === "warg") return wargEyeSwing(own, enemy, model);
  if (card.id === "seye") return model.cards.filter((item) => item.card.kind === "text").reduce((sum, item) => sum + item.weight, 0) * 42 - 8;
  if (card.id === "fcloak") return model.cards.filter((item) => item.card.kind === "number").reduce((sum, item) => sum + item.weight, 0) * 26;
  if (card.id === "fsacrifice") return (PIECE_VALUES[enemy.id] || 0) > (PIECE_VALUES[own.id] || 0) ? 32 : -18;
  if (card.id === "fretreat" || card.id === "sretreat") {
    return cardRetreatOptions(game, own, card.id).length ? Math.min(18, retreatUtility(own, enemy) * 0.35) : -30;
  }
  if (card.id.endsWith("magic")) return bestMagicReplacementGain(game, side, own, enemy);
  if (card.kind === "number") {
    const gandalfRevealCost = side === SIDES.SAURON && enemy.id === "gandalf" && !game.battle?.cards?.[SIDES.FELLOWSHIP]
      ? card.value * 3
      : 0;
    return -Math.max(0, card.value - minimumUsefulNumber(game, side, own, enemy)) * 4 - gandalfRevealCost;
  }
  return 0;
}

function wargEyeSwing(own, enemy, model) {
  const textChance = model.cards.filter((item) => item.card.kind === "text").reduce((sum, item) => sum + item.weight, 0);
  const eyeCanWinOnStrength = own.strength > enemy.strength;
  if (eyeCanWinOnStrength) {
    return textChance * (enemy.id === "frodo" ? 260 : 34) + (enemy.id === "frodo" ? 140 : 0);
  }
  return textChance * 10 - 26;
}

function retreatUtility(own, enemy) {
  const ownValue = PIECE_VALUES[own.id] || own.strength;
  const enemyValue = PIECE_VALUES[enemy.id] || enemy.strength;
  let score = -18;
  if (ownValue > enemyValue) score += 18;
  if (own.strength <= enemy.strength) score += 16;
  if (own.id === "frodo") score += 42;
  if (enemy.id === "frodo") score -= 36;
  return score;
}

function cardRetreatOptions(game, piece, cardId) {
  if (cardId === "fretreat") return backwardDestinations(piece).filter((region) => canCardRetreatTo(game, piece, region, true));
  if (cardId === "sretreat") return sidewaysDestinations(piece).filter((region) => canCardRetreatTo(game, piece, region, false));
  return [];
}

function backwardDestinations(piece) {
  return Object.entries(MOVEMENT_EDGES[piece.side] || {})
    .filter(([, destinations]) => destinations.includes(piece.location))
    .map(([from]) => from);
}

function sidewaysDestinations(piece) {
  const region = REGIONS[piece.location];
  if (!region || region.mountain) return [];
  return Object.values(REGIONS)
    .filter((candidate) => candidate.row === region.row && Math.abs(candidate.col - region.col) === 2 && !candidate.mountain)
    .map((candidate) => candidate.id);
}

function canCardRetreatTo(game, piece, regionId, blockReverseSpecial) {
  if (!REGIONS[regionId]) return false;
  if (piecesAt(game, regionId, enemyOf(piece.side)).length) return false;
  if (piecesAt(game, regionId, piece.side).length >= REGIONS[regionId].capacity) return false;
  if (blockReverseSpecial && piece.side === SIDES.FELLOWSHIP && FELLOWSHIP_SPECIAL_BACKWARD_BLOCKS.has(`${piece.location}->${regionId}`)) return false;
  return true;
}

function bestMagicReplacementGain(game, side, own, enemy) {
  if (!game.discards[side].length) return -12;
  return Math.max(...game.discards[side].map((card) => {
    if (card.kind === "number") return card.value * 4;
    if (card.id === "seye" || card.id === "fcloak") return 22;
    if (card.id === "fsacrifice" && (PIECE_VALUES[enemy.id] || 0) > (PIECE_VALUES[own.id] || 0)) return 28;
    if (card.id === "fretreat" || card.id === "sretreat") {
      return cardRetreatOptions(game, own, card.id).length ? retreatUtility(own, enemy) : -12;
    }
    return CARD_VALUES[card.id] || 4;
  })) - 6;
}

function minimumUsefulNumber(game, side, own, enemy) {
  const model = buildCombatCardModel(game, side);
  const expectedEnemy = model.cards.reduce((sum, item) => sum + (item.card.kind === "number" ? item.card.value : 0) * item.weight, 0);
  return Math.max(1, Math.ceil(enemy.strength + expectedEnemy - own.strength + 1));
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] || 0;
}

function sauronFrodoHuntMoveScore(game, piece, action, knowledge) {
  const candidates = likelyFrodoLocations(game, knowledge);
  if (!candidates.length || !piece.location) return 0;

  let score = 0;
  for (const candidate of candidates) {
    const before = boardDistance(piece.location, candidate.regionId);
    const after = boardDistance(action.to, candidate.regionId);
    score += (before - after) * candidate.weight * 16;
    if (action.to === candidate.regionId) score += candidate.weight * (candidate.known ? 80 : 34);
    if (FRODO_CHOKEPOINTS.has(action.to) && after <= 1.5) score += candidate.weight * 8;
  }
  score += shadowfaxBlockScore(game, action.to, candidates);
  if (piece.id === "flyingnazgul") score += flyingNazgulHuntBonus(game, action, knowledge);
  if (piece.id === "blackrider") score += blackRiderHuntBonus(game, action, knowledge);
  return score;
}

function knownFrodoDefenseStateScore(game, knowledge) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location) return 0;
  const exits = frodoThreatExitRegions(game, frodo);
  if (!exits.length) return 0;
  const controlled = exits.filter((regionId) => piecesAt(game, regionId, SIDES.SAURON).length > 0).length;
  const attackers = game.pieces.filter((piece) =>
    piece.side === SIDES.SAURON &&
    piece.alive &&
    (legalMoves(game, SIDES.SAURON)[piece.id] || []).includes(frodo.location)
  ).length;
  let score = controlled * 55;
  if (FRODO_FINAL_APPROACHES.has(frodo.location)) score += attackers * 120;
  if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) score += controlled * 35;
  return score;
}

function knownFrodoDefenseMoveScore(game, piece, action, knowledge) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location) return 0;
  let score = 0;
  if (action.to === frodo.location) {
    score += FRODO_FINAL_APPROACHES.has(frodo.location) ? 320 : 150;
    if (piece.id === "warg") score += 35;
    if (piece.id === "orcs") score += 45;
  }

  const exits = frodoThreatExitRegions(game, frodo);
  if (exits.includes(action.to)) {
    const alreadyControlled = piecesAt(game, action.to, SIDES.SAURON).length > 0;
    score += alreadyControlled ? 25 : 360;
    if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) score += 220;
    if (frodo.location === "fangorn" && exits.length === 2) score += 35;
  }

  if (FRODO_FINAL_APPROACHES.has(frodo.location) && action.to !== frodo.location) {
    score -= 90;
  }
  if (frodoCanShadowfaxToMordor(game, frodo) && !exits.includes(action.to) && action.to !== frodo.location) {
    score -= 65;
  }
  return score;
}

function frodoThreatExitRegions(game, frodo) {
  if (!frodo?.alive || !frodo.location) return [];
  if (FRODO_FINAL_APPROACHES.has(frodo.location)) return [frodo.location];
  if (!hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) return [];
  return FRODO_SHADOWFAX_LAUNCHES[frodo.location] || [];
}

function frodoCanShadowfaxToMordor(game, frodo) {
  return frodoThreatExitRegions(game, frodo).some((regionId) =>
    !piecesAt(game, regionId, SIDES.SAURON).length &&
    piecesAt(game, regionId, SIDES.FELLOWSHIP).length < REGIONS[regionId].capacity
  );
}

function sauronPlanMoveScore(game, piece, action, knowledge, plan) {
  const weights = planWeights(plan);
  let score = 0;
  if (FRODO_CHOKEPOINTS.has(action.to)) score += 12 * weights.block;
  if (["dagorlad", "gondor"].includes(action.to)) score += 18 * weights.block;
  if (action.to === "shire") score += (24 + piecesAt(game, "shire", SIDES.SAURON).length * 18) * weights.shire;
  const targetEnemies = piecesAt(game, action.to, SIDES.FELLOWSHIP);
  const blindFrontRaid = targetEnemies.length &&
    targetEnemies.every((enemy) => !pieceKnownTo(SIDES.SAURON, enemy, knowledge)) &&
    ["blackrider", "flyingnazgul"].includes(piece.id) &&
    ["eregion", "rhudaur", "enedwaith"].includes(action.to);
  if (blindFrontRaid) score -= piece.id === "blackrider" ? 190 : 150;
  if (plan?.mode === "trap") {
    if (piece.id === "balrog" && action.to === "caradhras") score += 24;
    if (piece.id === "shelob" && ["gondor", "rohan", "fangorn"].includes(action.to)) score += 12;
    if (piece.id === "warg" && ["fangorn", "gondor", "dagorlad"].includes(action.to)) score += 10;
    if (targetEnemies.length && !pieceKnownByRules(piece)) score -= 7 * (1 - weights.risk);
  }
  if (piece.id === "warg" && targetEnemies.some((enemy) => {
    if (!pieceKnownTo(SIDES.SAURON, enemy, knowledge)) return true;
    return fellowshipTextThreat(enemy.id);
  })) score += 18;
  if (piece.id === "orcs" && targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "gimli")) {
    score -= 110;
  }
  if (piece.id === "witchking" && targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "merry")) {
    score -= 140;
  }
  if (piece.id === "flyingnazgul" && targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "legolas")) {
    score -= 125;
  }
  if (targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "gandalf")) {
    const gandalfPenalty = {
      flyingnazgul: 125,
      blackrider: 115,
      saruman: 120,
      warg: 110,
      cavetroll: 85,
      witchking: 30,
      shelob: 25,
      balrog: 20,
      orcs: 0
    }[piece.id] ?? 55;
    score -= gandalfPenalty;
  }
  return score;
}

function palantirActionableScore(game, regionId, knowledge) {
  const targets = piecesAt(game, regionId, SIDES.FELLOWSHIP);
  if (!targets.length) return 0;
  const chasers = game.pieces.filter((piece) => piece.side === SIDES.SAURON && piece.alive && piece.location);
  const immediateAttackers = chasers.filter((piece) => (legalMoves(game, SIDES.SAURON)[piece.id] || []).includes(regionId));
  const suspicion = frodoSuspicionAt(game, regionId, knowledge);
  return immediateAttackers.length * 0.7 + suspicion * 1.2 + (FRODO_CHOKEPOINTS.has(regionId) ? 0.5 : 0);
}

function darkMordorTempoScore(game, piece, action, knowledge, plan) {
  const weights = planWeights(plan);
  let score = 0;
  if (FRODO_CHOKEPOINTS.has(action.to)) score += 14 * weights.block;
  if (action.to === "shire") score += 28 * weights.shire;
  const suspicion = frodoSuspicionAt(game, action.to, knowledge);
  score += suspicion * 22 * weights.hunt;
  const remainingMovers = game.pieces.filter((candidate) =>
    candidate.side === SIDES.SAURON &&
    candidate.alive &&
    candidate.id !== piece.id &&
    (legalMoves(game, SIDES.SAURON)[candidate.id] || []).length
  ).length;
  if (!remainingMovers) score -= 35;
  if (piecesAt(game, "shire", SIDES.SAURON).length >= 1) score += 8 * weights.shire;
  return score;
}

function sauronPlanCardScore(game, card, own, enemy, plan) {
  const weights = planWeights(plan);
  let score = 0;
  const highValueFight = ["frodo", "gandalf", "aragorn", "sam"].includes(enemy.id);
  if (highValueFight) score += 12 * weights.hunt;
  if (!highValueFight && card.kind === "number" && card.value >= 5) score -= 10 * (plan?.style?.conserveCards || 1);
  if (card.id === "seye" && ["boromir", "aragorn", "gandalf", "frodo"].includes(enemy.id)) score += 8;
  if (card.id === "sretreat" && ["balrog", "witchking", "shelob", "saruman"].includes(own.id)) score += 6 * (plan?.style?.conserveCards || 1);
  if (enemy.id === "gandalf" && own.id !== "warg" && card.id === "smagic") score -= 42;
  return score;
}

function flyingNazgulHuntBonus(game, action, knowledge) {
  const suspicion = frodoSuspicionAt(game, action.to, knowledge);
  const singleTarget = piecesAt(game, action.to, SIDES.FELLOWSHIP).length === 1;
  return singleTarget ? suspicion * 42 : 0;
}

function blackRiderHuntBonus(game, action, knowledge) {
  return frodoSuspicionAt(game, action.to, knowledge) * 24;
}

function frodoSuspicionAt(game, regionId, knowledge) {
  return likelyFrodoLocations(game, knowledge)
    .filter((candidate) => candidate.regionId === regionId)
    .reduce((sum, candidate) => sum + candidate.weight, 0);
}

function sauronChokepointControl(game, candidates) {
  return game.pieces
    .filter((piece) => piece.side === SIDES.SAURON && piece.alive && FRODO_CHOKEPOINTS.has(piece.location))
    .reduce((sum, piece) => sum + candidates.reduce((inner, candidate) => {
      return inner + Math.max(0, 3 - boardDistance(piece.location, candidate.regionId)) * candidate.weight;
    }, 0), 0);
}

function shadowfaxBlockScore(game, destination, candidates) {
  if (!hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) return 0;
  return candidates.reduce((sum, candidate) => {
    const danger = shadowfaxDangerScore(game, candidate.regionId);
    const block = FRODO_CHOKEPOINTS.has(destination) ? Math.max(0, 3 - boardDistance(destination, candidate.regionId)) : 0;
    return sum + block * candidate.weight * (danger / 10);
  }, 0);
}

function shadowfaxDangerScore(game, regionId) {
  if (!hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) return 0;
  return SHADOWFAX_DANGER[regionId] || 0;
}

function hasAvailableSpecial(game, side, cardId) {
  return game.specials?.[side]?.available?.includes(cardId) || game.setup?.[side]?.specialSelection?.includes(cardId);
}

function matchupBonus(piece, enemies, knowledge) {
  if (piece.id === "merry" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "witchking"))) return 45;
  if (piece.id === "legolas" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "flyingnazgul"))) return 45;
  if (piece.id === "gimli" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "orcs"))) return 45;
  if (piece.id === "orcs") return 14;
  if (piece.id === "flyingnazgul") return 8;
  if (piece.id === "blackrider") return 7;
  return 0;
}

function visibleOrKnown(piece, viewer, knowledge, id) {
  return piece.id === id && pieceKnownTo(viewer, piece, knowledge);
}

function progressScore(side, regionId) {
  const region = REGIONS[regionId];
  if (!region) return 0;
  return side === SIDES.FELLOWSHIP ? 6 - region.row : region.row;
}

function routeImportance(regionId, side) {
  return side === SIDES.FELLOWSHIP ? progressScore(side, regionId) : 6 - progressScore(SIDES.SAURON, regionId);
}

function boardDistance(a, b) {
  const from = REGIONS[a];
  const to = REGIONS[b];
  if (!from || !to) return 99;
  return Math.abs(from.row - to.row) + Math.abs(from.col - to.col) / 2;
}

function likelyEnemyCardValue(game, side) {
  const numbers = game.hands[side].filter((card) => card.kind === "number").map((card) => card.value);
  if (!numbers.length) return 0;
  numbers.sort((a, b) => a - b);
  return numbers[Math.floor(numbers.length / 2)];
}

function likelyTextCard(game, side) {
  return game.hands[side].some((card) => card.kind === "text");
}

function bestDiscardValue(game, side) {
  return game.discards[side].reduce((best, card) => Math.max(best, card.kind === "number" ? card.value : CARD_VALUES[card.id] || 0), 0);
}

function setupOrder(side) {
  return side === SIDES.FELLOWSHIP
    ? ["frodo", "sam", "gandalf", "aragorn", "pippin", "merry", "legolas", "gimli", "boromir"]
    : ["balrog", "witchking", "blackrider", "warg", "shelob", "flyingnazgul", "saruman", "orcs", "cavetroll"];
}

function scoreSetupFallback(side, action) {
  if (action.type === "setSpecialSelection") {
    const preferred = RECOMMENDED_SPECIALS[side] || [];
    return 10 + action.cards.filter((id) => preferred.includes(id)).length * 5;
  }
  if (action.type === "readySetup") return 100;
  if (action.type === "placeSetupPiece") return 5;
  if (action.type === "randomizeSetupPieces") return 1;
  return 0;
}

function battlePiece(game, side) {
  if (!game.battle) return null;
  const attacker = getPiece(game, game.battle.attacker);
  const defender = getPiece(game, game.battle.defender);
  return attacker?.side === side ? attacker : defender?.side === side ? defender : null;
}

function piecesAt(game, regionId, side) {
  return game.pieces.filter((piece) => piece.alive && piece.location === regionId && piece.side === side);
}

function getPiece(game, id) {
  return game.pieces.find((piece) => piece.id === id);
}

function enemyOf(side) {
  return side === SIDES.FELLOWSHIP ? SIDES.SAURON : SIDES.FELLOWSHIP;
}

function bestScored(items, score) {
  return items
    .map((item, index) => ({ item, score: score(item) + index * 0.0001 + Math.random() * 0.001 }))
    .sort((a, b) => b.score - a.score)[0].item;
}

function flexibleBestScored(game, side, items, score) {
  const scored = items
    .map((item, index) => ({ item, raw: score(item), index }))
    .sort((a, b) => b.raw - a.raw || a.index - b.index);
  if (!scored.length) return null;
  const best = scored[0];
  if (best.raw >= WIN_SCORE / 2 || isCriticalAction(game, side, best.item)) return best.item;
  const plan = strategyContext(game, side);
  const variance = side === SIDES.SAURON ? plan.style.variance : 0.8;
  const cutoff = best.raw - Math.max(3, variance * 2.5);
  const candidates = scored.filter((entry) => entry.raw >= cutoff && !isClearlyRiskierThanBest(game, side, best.item, entry.item));
  return candidates
    .map((entry) => ({
      item: entry.item,
      score: entry.raw + entry.index * 0.0001 + Math.random() * variance
    }))
    .sort((a, b) => b.score - a.score)[0].item;
}

function isCriticalAction(game, side, action) {
  if (action.type !== "move") return false;
  if (side === SIDES.FELLOWSHIP && action.pieceId === "frodo" && action.to === "mordor") return true;
  if (side === SIDES.SAURON && action.to === "shire" && piecesAt(game, "shire", side).length >= 2) return true;
  const enemies = piecesAt(game, action.to, enemyOf(side));
  return enemies.some((piece) => piece.id === "frodo" && pieceKnownByRules(piece));
}

function isClearlyRiskierThanBest(game, side, best, candidate) {
  if (side !== SIDES.SAURON || best.type !== "move" || candidate.type !== "move") return false;
  if (isCriticalAction(game, side, best) && !isCriticalAction(game, side, candidate)) return true;
  const bestEnemies = piecesAt(game, best.to, SIDES.FELLOWSHIP);
  const candidateEnemies = piecesAt(game, candidate.to, SIDES.FELLOWSHIP);
  return bestEnemies.some((piece) => piece.id === "frodo" && pieceKnownByRules(piece)) &&
    !candidateEnemies.some((piece) => piece.id === "frodo" && pieceKnownByRules(piece));
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}
