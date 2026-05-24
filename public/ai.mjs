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

const FELLOWSHIP_PLAN_WEIGHTS = {
  protectFrodo: { frodo: 1.25, sam: 1.55, skirmish: 0.68, resource: 1.35, risk: 1.45 },
  mordorRun: { frodo: 1.65, sam: 1.25, skirmish: 0.8, resource: 1.2, risk: 1.2 },
  skirmish: { frodo: 1, sam: 1, skirmish: 1.15, resource: 1, risk: 1 },
  stable: { frodo: 1.1, sam: 1.15, skirmish: 1, resource: 1.1, risk: 1.1 }
};

const FRODO_CHOKEPOINTS = new Set(["dagorlad", "gondor", "mirkwood", "fangorn", "rohan"]);
const FRODO_FINAL_APPROACHES = new Set(["dagorlad", "gondor"]);
const FRODO_SHADOWFAX_LAUNCHES = {
  mirkwood: ["dagorlad"],
  fangorn: ["dagorlad", "gondor"],
  rohan: ["gondor"]
};
const FRODO_OBSERVATION_STAGING = new Set(["arthedain", "cardolan", "eregion", "enedwaith"]);
const FRODO_MORIA_SPRINT_ROUTE = new Set(["cardolan", "eregion", "fangorn", "dagorlad", "gondor"]);
const FRODO_HOME_HALF = new Set(["shire", "arthedain", "cardolan", "rhudaur", "eregion", "enedwaith"]);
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

const SEARCH_CONFIGS = {
  normal: { depth: 2, beam: 4, samples: 0, riskWeight: 0, maxThinkMs: 800 },
  hard: { depth: 3, beam: 6, samples: 8, riskWeight: 0.08, maxThinkMs: 1500 },
  expert: { depth: 4, beam: 8, samples: 16, riskWeight: 0.12, maxThinkMs: 1500 }
};

export function chooseAiAction(game, side, options = {}) {
  const difficulty = options.difficulty || "normal";
  const resolvedOptions = { ...options, difficulty };
  const actions = legalActions(game, side);
  if (options.debug) return chooseAiActionDebug(game, side, actions, resolvedOptions);
  if (!actions.length) return null;
  if (difficulty === "easy" && Math.random() < 0.45) return randomItem(actions);
  if (game.status === "setup") return chooseSetupAction(game, side, actions);
  if (game.battle) return chooseBattleAction(game, side, actions, resolvedOptions);
  return chooseStrategicAction(game, side, actions, resolvedOptions);
}

function chooseAiActionDebug(game, side, actions, options) {
  if (!actions.length) return {
    action: null,
    phase: aiPhase(game),
    difficulty: options.difficulty,
    candidates: []
  };
  if (game.status === "setup") {
    const action = chooseSetupAction(game, side, actions);
    return debugChoice(action, aiPhase(game), options.difficulty, debugSetupCandidates(game, side, actions));
  }
  if (game.battle) {
    const action = chooseBattleAction(game, side, actions, options);
    return debugChoice(action, aiPhase(game), options.difficulty, debugBattleCandidates(game, side, actions));
  }
  const action = chooseStrategicAction(game, side, actions, options);
  return debugChoice(action, aiPhase(game), options.difficulty, debugStrategicCandidates(game, side, actions, options));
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
  const search = searchConfig(options);
  if (search) return chooseBeamStrategicAction(game, side, actions, options, search);
  const knowledge = knowledgeFrom(game, side);
  const enemy = enemyOf(side);
  const depth = options.difficulty === "hard" ? 2 : 1;
  const plan = { ...strategyContext(game, side), difficulty: options.difficulty };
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

function chooseBeamStrategicAction(game, side, actions, options, search) {
  const knowledge = knowledgeFrom(game, side);
  const candidates = disciplinedStrategicActions(game, side, cautiousStrategicActions(game, side, actions, knowledge), knowledge, options);
  const priority = immediateTacticalPriorityAction(game, side, candidates, knowledge);
  if (priority) return priority;
  const scored = [];
  for (let index = 0; index < candidates.length; index += 1) {
    const action = candidates[index];
    const raw = searchExpired(search)
      ? actionScoreForPerspective(game, side, side, action, search)
      : beamActionScore(game, side, side, action, search.depth, search);
    scored.push({ item: action, raw, index });
  }
  scored.sort((a, b) => b.raw - a.raw || a.index - b.index);
  if (!scored.length) return null;
  const best = scored[0];
  if (best.raw >= WIN_SCORE / 2 || isCriticalAction(game, side, best.item)) return best.item;
  if (options.deterministic || options.difficulty === "expert") return best.item;
  const plan = { ...strategyContext(game, side), difficulty: options.difficulty };
  const variance = side === SIDES.SAURON ? plan.style.variance : 0.8;
  const cutoff = best.raw - Math.max(3, variance * 2.5);
  const flexible = scored.filter((entry) => entry.raw >= cutoff && !isClearlyRiskierThanBest(game, side, best.item, entry.item));
  return flexible
    .map((entry) => ({
      item: entry.item,
      score: entry.raw + entry.index * 0.0001 + Math.random() * variance
    }))
    .sort((a, b) => b.score - a.score)[0].item;
}

function disciplinedStrategicActions(game, side, actions, knowledge, options) {
  if (side !== SIDES.FELLOWSHIP || !["hard", "expert"].includes(options.difficulty)) return actions;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodoStrictObservationActive(game, frodo, knowledge, options)) return actions;
  const noEarlyShadowfax = actions.filter((action) =>
    !(action.type === "useSpecial" && action.cardId === "shadowfax" && ["frodo", "sam"].includes(action.pieceId))
  );
  const filtered = noEarlyShadowfax.filter((action) => {
    if (action.type === "useSpecial" && action.cardId === "shadowfax" && ["frodo", "sam"].includes(action.pieceId)) return false;
    if (action.type !== "move") return true;
    if (action.pieceId === "frodo" && FRODO_OBSERVATION_STAGING.has(action.to)) return false;
    if (action.pieceId === "sam" && action.to !== "shire") return false;
    return true;
  });
  const noSamScout = noEarlyShadowfax.filter((action) =>
    !(action.type === "move" && action.pieceId === "sam" && action.to !== "shire")
  );
  return filtered.length ? filtered : noSamScout.length ? noSamScout : noEarlyShadowfax.length ? noEarlyShadowfax : actions;
}

function immediateTacticalPriorityAction(game, side, actions, knowledge) {
  const scored = actions
    .map((action, index) => ({
      action,
      score: immediateTacticalPriorityScore(game, side, action, knowledge),
      index
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
  return scored[0]?.action || null;
}

function immediateTacticalPriorityScore(game, side, action, knowledge) {
  if (action.type === "useSpecial" && ["palantir", "crebain"].includes(action.cardId) && actionWouldRevealHiddenEnemy(game, side, action, knowledge)) {
    const plan = strategyContext(game, side);
    const score = tacticalSpecialScore(game, side, action, knowledge, plan);
    return score >= 45 ? 820 + score : 0;
  }
  if (side === SIDES.SAURON && action.type === "useSpecial" && action.cardId === "darkmordor") {
    const piece = getPiece(game, action.pieceId);
    const plan = strategyContext(game, side);
    const score = piece ? darkMordorFrodoTrapScore(game, piece, action, knowledge, plan) : 0;
    return score >= 180 && darkMordorSealsKnownFrodoTrap(game, action, knowledge) ? 9300 + score : 0;
  }
  if (action.type !== "move") return 0;
  const piece = getPiece(game, action.pieceId);
  if (!piece?.location) return 0;
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo" && action.to === "mordor") return WIN_SCORE;
  if (side === SIDES.SAURON && action.to === "shire" && piecesAt(game, "shire", side).length >= 2) return WIN_SCORE;
  const enemies = piecesAt(game, action.to, enemyOf(side));
  if (!enemies.length) return 0;
  if (enemies.some((enemy) => enemy.id === "frodo" && pieceKnownTo(side, enemy, knowledge))) return 9000;
  if (side === SIDES.FELLOWSHIP) {
    if (piece.id === "merry" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "witchking"))) return 1000;
    if (piece.id === "legolas" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "flyingnazgul"))) return 980;
    if (piece.id === "gimli" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, knowledge, "orcs"))) return 960;
  }
  if (side === SIDES.SAURON && piece.id === "orcs" && game.turn === SIDES.SAURON) {
    const target = enemies.find((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge));
    if (target?.id === "gandalf") return 1220;
    if (target && !["gimli", "sam"].includes(target.id)) return 760 + (PIECE_VALUES[target.id] || 0);
  }
  return 0;
}

function beamActionScore(game, rootSide, actorSide, action, depth, search) {
  const simulated = simulateAction(game, actorSide, action);
  if (!simulated.ok) return actorSide === rootSide ? -WIN_SCORE : WIN_SCORE;
  const immediate = actionScoreForPerspective(game, rootSide, actorSide, action, search);
  const stateScore = evaluateForRoot(simulated.game, rootSide, search);
  if (depth <= 1 || simulated.game.status === "game_over" || searchExpired(search)) return stateScore + immediate;
  const nextSide = nextSearchSide(simulated.game, rootSide);
  if (!nextSide) return stateScore + immediate;
  const nextActions = legalActions(simulated.game, nextSide);
  if (!nextActions.length) return stateScore + immediate;
  const ordered = nextActions
    .map((candidate, index) => ({
      action: candidate,
      score: actionScoreForPerspective(simulated.game, rootSide, nextSide, candidate, search),
      index
    }))
    .sort((a, b) => nextSide === rootSide ? b.score - a.score || a.index - b.index : a.score - b.score || a.index - b.index)
    .slice(0, search.beam);
  const replies = ordered.map((entry) => beamActionScore(simulated.game, rootSide, nextSide, entry.action, depth - 1, search));
  if (!replies.length) return stateScore + immediate;
  const continuation = nextSide === rootSide ? Math.max(...replies) : Math.min(...replies);
  return immediate + continuation * 0.92;
}

function actionScoreForPerspective(game, rootSide, actorSide, action, search = null) {
  const knowledge = knowledgeFrom(game, actorSide);
  const plan = { ...strategyContext(game, actorSide), difficulty: search?.difficulty };
  const tactical = game.battle
    ? tacticalBattleScore(game, actorSide, action, knowledge, plan) + cardConservationScore(game, actorSide, action, plan)
    : tacticalActionScore(game, actorSide, action, knowledge, plan);
  return actorSide === rootSide ? tactical : -tactical * 0.85;
}

function evaluateForRoot(game, rootSide, search = null) {
  if (search?.samples) return sampledEvaluateForRoot(game, rootSide, search);
  const rootKnowledge = knowledgeFrom(game, rootSide);
  const enemy = enemyOf(rootSide);
  const enemyKnowledge = knowledgeFrom(game, enemy);
  const rootPlan = { ...strategyContext(game, rootSide), difficulty: search?.difficulty };
  const enemyPlan = { ...strategyContext(game, enemy), difficulty: search?.difficulty };
  return evaluateState(game, rootSide, rootKnowledge, rootPlan) - evaluateState(game, enemy, enemyKnowledge, enemyPlan) * 0.35;
}

function sampledEvaluateForRoot(game, rootSide, search) {
  const samples = hiddenIdentitySamples(game, rootSide, search.samples);
  if (!samples.length) return evaluateForRoot(game, rootSide, null);
  const scores = samples.map((sample) => {
    const rootKnowledge = sampledKnowledgeFrom(sample, rootSide);
    const enemy = enemyOf(rootSide);
    const enemyKnowledge = knowledgeFrom(sample, enemy);
    const rootPlan = { ...strategyContext(sample, rootSide), difficulty: search?.difficulty };
    const enemyPlan = { ...strategyContext(sample, enemy), difficulty: search?.difficulty };
    return evaluateState(sample, rootSide, rootKnowledge, rootPlan) - evaluateState(sample, enemy, enemyKnowledge, enemyPlan) * 0.35;
  });
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const variance = scores.reduce((sum, score) => sum + (score - average) ** 2, 0) / scores.length;
  return average - Math.sqrt(variance) * (search.riskWeight || 0);
}

function nextSearchSide(game, rootSide) {
  if (game.status !== "playing") return null;
  if (game.battle) {
    const rootActions = legalActions(game, rootSide);
    if (rootActions.length) return rootSide;
    const enemy = enemyOf(rootSide);
    return legalActions(game, enemy).length ? enemy : null;
  }
  return game.turn;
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
  if (!piece || !["blackrider", "flyingnazgul", "saruman", "warg", "cavetroll"].includes(piece.id)) return false;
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

function debugChoice(action, phase, difficulty, candidates) {
  return {
    action,
    phase,
    difficulty,
    candidates: candidates
      .map((candidate) => ({
        ...candidate,
        selected: actionEquals(candidate.action, action)
      }))
      .sort((a, b) => b.score - a.score)
  };
}

function debugSetupCandidates(game, side, actions) {
  const setup = game.setup[side];
  const preferred = preferredSpecials(game, side);
  const plan = setupPlanFor(game, side);
  const nextPiece = setupOrder(side).find((piece) => !setup.placements[piece]);
  return actions.map((action) => {
    const notes = [];
    let score = scoreSetupFallback(side, action);
    if (action.type === "setSpecialSelection") {
      const preferredCount = action.cards.filter((id) => preferred.includes(id)).length;
      score = 40 + preferredCount * 20;
      notes.push(preferredCount === preferred.length ? "preferred special package" : "alternate special package");
    }
    if (action.type === "placeSetupPiece") {
      score = 20;
      if (action.pieceId === nextPiece) {
        score += 30;
        notes.push("next setup piece");
      }
      if (plan[action.pieceId] === action.regionId) {
        score += 35;
        notes.push("planned placement");
      }
    }
    if (action.type === "readySetup") notes.push("finish setup");
    if (action.type === "randomizeSetupPieces") notes.push("fallback setup fill");
    return debugCandidate(action, { score, tactical: score, state: 0, conservation: 0, notes });
  });
}

function debugStrategicCandidates(game, side, actions, options) {
  const knowledge = knowledgeFrom(game, side);
  const plan = strategyContext(game, side);
  const allowed = new Set(cautiousStrategicActions(game, side, actions, knowledge).map(actionKey));
  const search = searchConfig(options);
  return actions.map((action) => {
    const breakdown = strategicScoreBreakdown(game, side, action, knowledge, plan, options);
    if (search && allowed.has(actionKey(action))) {
      breakdown.score = beamActionScore(game, side, side, action, search.depth, search);
      breakdown.notes.push(`beam depth ${search.depth}`);
      if (search.samples) breakdown.notes.push(`hidden samples ${search.samples}`);
    }
    if (!allowed.has(actionKey(action))) {
      breakdown.score -= 75;
      breakdown.notes.push("filtered by caution");
    }
    return debugCandidate(action, breakdown);
  });
}

function strategicScoreBreakdown(game, side, action, knowledge, plan, options) {
  const enemy = enemyOf(side);
  const depth = options.difficulty === "hard" ? 2 : 1;
  const tactical = tacticalActionScore(game, side, action, knowledge, plan);
  const notes = strategicNotes(game, side, action, knowledge);
  if (actionWouldRevealHiddenEnemy(game, side, action, knowledge)) {
    const state = evaluateState(game, side, knowledge, plan);
    notes.push("reveals hidden enemy");
    return { score: state + tactical, tactical, state, conservation: 0, reply: 0, notes };
  }
  const simulated = simulateAction(game, side, action);
  if (!simulated.ok) return { score: -WIN_SCORE, tactical, state: -WIN_SCORE, conservation: 0, reply: 0, notes: [...notes, simulated.error || "illegal simulation"] };
  const state = evaluateState(simulated.game, side, knowledge, plan);
  let reply = 0;
  let score = state + tactical;
  if (depth > 1 && simulated.game.status === "playing") {
    const enemyActions = legalActions(simulated.game, enemy);
    if (enemyActions.length) {
      const enemyKnowledge = knowledgeFrom(simulated.game, enemy);
      const replies = enemyActions
        .map((candidate) => simulateAction(simulated.game, enemy, candidate))
        .filter((result) => result.ok)
        .map((result) => evaluateState(result.game, side, knowledge, plan) - evaluateState(result.game, enemy, enemyKnowledge) * 0.25);
      if (replies.length) {
        const worst = Math.min(...replies);
        reply = worst - score;
        score = worst;
        notes.push("checks opponent reply");
      }
    }
  }
  return { score, tactical, state, conservation: 0, reply, notes };
}

function debugBattleCandidates(game, side, actions) {
  const knowledge = knowledgeFrom(game, side);
  const plan = strategyContext(game, side);
  return actions.map((action) => {
    const tactical = tacticalBattleScore(game, side, action, knowledge, plan);
    const conservation = cardConservationScore(game, side, action, plan);
    const equity = battleActionEquity(game, side, action, knowledge);
    const simulated = simulateAction(game, side, action);
    if (!simulated.ok) {
      return debugCandidate(action, {
        score: -WIN_SCORE,
        tactical,
        state: -WIN_SCORE,
        conservation,
        equity,
        notes: [simulated.error || "illegal simulation"]
      });
    }
    const state = evaluateState(simulated.game, side, knowledge, plan) * 0.35;
    return debugCandidate(action, {
      score: tactical + state + conservation,
      tactical,
      state,
      conservation,
      equity,
      notes: battleNotes(game, side, action)
    });
  });
}

function debugCandidate(action, details) {
  return {
    action,
    score: roundScore(details.score),
    tactical: roundScore(details.tactical || 0),
    state: roundScore(details.state || 0),
    conservation: roundScore(details.conservation || 0),
    ...(details.equity ? { equity: roundScore(details.equity.expectedScore || 0), deathRisk: roundScore(details.equity.deathRisk || 0) } : {}),
    ...(details.reply ? { reply: roundScore(details.reply) } : {}),
    notes: [...new Set(details.notes || [])]
  };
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
  const heatmap = goalHeatmap(game, side, knowledge, plan);
  if (side === SIDES.FELLOWSHIP) {
    const frodo = getKnownPiece(game, "frodo", knowledge);
    const routeControl = heatmapControlScore(game, side, heatmap, knowledge) * 0.08;
    if (frodo?.alive && frodo.location) {
      return progressScore(side, frodo.location) * 15 + safeRouteBonus(game, frodo.location, side) + routeControl;
    }
    const candidates = likelyFrodoLocations(game, knowledge);
    if (!candidates.length) return -WIN_SCORE / 2;
    return candidates.reduce((sum, candidate) => {
      const route = progressScore(side, candidate.regionId) * 15 + safeRouteBonus(game, candidate.regionId, side);
      return sum + route * candidate.weight;
    }, 0) / candidates.reduce((sum, candidate) => sum + candidate.weight, 0) + routeControl;
  }
  const shireCount = piecesAt(game, "shire", SIDES.SAURON).length;
  const weights = planWeights(plan);
  let score = shireCount * 45 * weights.shire + heatmapControlScore(game, side, heatmap, knowledge) * 0.09 * weights.block;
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
    if (frodo?.alive && frodo.location) {
      score -= frodoSamSeparationStatePenalty(game, frodo, sam, plan);
    }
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

function frodoSamSeparationStatePenalty(game, frodo, sam, plan = null) {
  if (!frodo?.alive || !frodo.location) return 0;
  if (!sam?.alive || !sam.location) return 46;
  const distance = boardDistance(frodo.location, sam.location);
  let penalty = Math.max(0, distance - 0.5) * 18;
  if (frodo.location !== "shire" && sam.location === "shire") penalty += 36;
  if (["arthedain", "cardolan"].includes(frodo.location) && sam.location === "shire") penalty += 42;
  if (REGIONS[frodo.location]?.mountain && sam.location !== frodo.location) penalty += 54;
  if (piecesAt(game, frodo.location, SIDES.SAURON).length) penalty += 80;
  return penalty * frodoRiskWeight(plan);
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
  score += goalHeatmapMoveScore(game, side, piece, action, knowledge, plan);
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo" && action.to === "mordor") score += WIN_SCORE;
  if (side === SIDES.SAURON && action.to === "shire" && piecesAt(game, "shire", side).length >= 2) score += WIN_SCORE;
  if (enemies.length) {
    score += estimateAttackScore(game, side, piece, enemies, knowledge);
    if (piece.id === "frodo") score -= 45;
    if (side === SIDES.FELLOWSHIP && piece.id !== "boromir" && enemies.some((enemy) => pieceKnownTo(SIDES.FELLOWSHIP, enemy, knowledge) && enemy.id === "cavetroll")) score -= 180;
  }
  if (side === SIDES.FELLOWSHIP && piece.id === "frodo") {
    score += fellowshipFrodoTempoScore(game, piece, action.to, knowledge, plan);
    score -= frodoMountainDanger(game, piece, action.to, knowledge);
    score -= frodoExposureDanger(game, piece, action.to, knowledge) * frodoRiskWeight(plan);
    score -= frodoPincerEscapeRisk(game, piece, action.to, knowledge, plan);
    if ((plan?.difficulty === "hard" || plan?.difficulty === "expert") &&
      piece.location === "shire" &&
      FRODO_OBSERVATION_STAGING.has(action.to) &&
      frodoStrictObservationActive(game, piece, knowledge, plan)) {
      score -= 2400;
    }
  } else if (side === SIDES.FELLOWSHIP) {
    score += fellowshipSupportTempoScore(game, piece, action.to, knowledge, plan);
    const frodo = getKnownPiece(game, "frodo", knowledge);
    if (piece.id === "sam" &&
      (plan?.difficulty === "hard" || plan?.difficulty === "expert") &&
      piece.location === "shire" &&
      frodo?.location === "shire" &&
      action.to !== "shire" &&
      frodoStrictObservationActive(game, frodo, knowledge, plan)) {
      score -= 2200;
    }
  }
  if (side === SIDES.SAURON) {
    score += sauronFrodoHuntMoveScore(game, piece, action, knowledge) * weights.hunt;
    score += sauronPlanMoveScore(game, piece, action, knowledge, plan);
    score += knownFrodoDefenseMoveScore(game, piece, action, knowledge) * weights.block;
    score += knownFrodoPincerMoveScore(game, piece, action, knowledge) * weights.block;
  }
  return score;
}

function tacticalBattleScore(game, side, action, knowledge, plan) {
  if (action.type === "playCard") return scoreCombatCard(game, side, action, knowledge, plan);
  if (action.type === "chooseMagic") return scoreMagic(game, side, action);
  if (action.type === "chooseBattleTarget") return scoreBattleTarget(game, side, action, knowledge);
  if (action.type === "sarumanNoCards") return scoreSarumanNoCards(game);
  if (action.type === "sarumanUseCards") return scoreSarumanUseCards(game, knowledge);
  if (action.type === "replaceWithSam" || action.type === "revealFrodoForSam" || action.type === "declineSam" || action.type === "declineSamBoost") return scoreSamProtectionChoice(game, action);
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
  if (!gandalfControlsSauronCardEquity(game, side, own, enemy)) {
    const equity = battleEquity(game, side, own, enemy, { card, knowledge });
    score += equity.expectedScore * 0.35 - equity.resourceCost * 0.2 - equity.keyPieceRisk * 0.45;
  }
  if (side === SIDES.FELLOWSHIP && own.id === "frodo") {
    score += scoreFrodoSurvivalCard(game, card, own, enemy, knowledge);
  }
  if (side === SIDES.SAURON) {
    score += sauronPlanCardScore(game, card, own, enemy, plan);
  }
  return score;
}

function gandalfControlsSauronCardEquity(game, side, own, enemy) {
  return side === SIDES.SAURON &&
    own.id !== "warg" &&
    enemy.id === "gandalf" &&
    pieceKnownByRules(enemy) &&
    !game.battle?.cards?.[SIDES.FELLOWSHIP];
}

function battleActionEquity(game, side, action, knowledge) {
  if (action.type !== "playCard") return null;
  const card = game.hands[side].find((item) => item.id === action.cardId);
  const own = battlePiece(game, side);
  const enemy = battlePiece(game, enemyOf(side));
  if (!card || !own || !enemy) return null;
  return battleEquity(game, side, own, enemy, { card, knowledge });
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

function scoreSamProtectionChoice(game, action) {
  const battle = game.battle;
  if (!battle) return 0;
  const sam = getPiece(game, "sam");
  const frodo = getPiece(game, "frodo");
  const sPiece = battlePiece(game, SIDES.SAURON);
  if (!sam?.alive || !frodo?.alive || !sPiece) return 0;
  const protect = action.type === "replaceWithSam" || action.type === "revealFrodoForSam";
  const utility = samProtectionUtility(game, sam, frodo, sPiece);
  return protect ? utility : -utility * 0.45 + 4;
}

function samProtectionUtility(game, sam, frodo, sPiece) {
  const frodoUrgency = FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo) ? 160 : 92;
  const enemyThreat = frodoHunterThreat(sPiece.id);
  const samOutcome = samBattleSurvivalEstimate(game, sPiece);
  const frodoCanDeclineRetreat = game.battle?.phase === "samReplace" && frodoRetreatAvailableAfterDecline(game);
  const orcsCanSpendFirstKillOnRetreatingFrodo = sPiece.id === "orcs" && frodoCanDeclineRetreat;
  let score = frodoUrgency + enemyThreat * 0.35;
  score += samOutcome.killChance * (PIECE_VALUES[sPiece.id] || sPiece.strength || 8) * 3.2;
  score += samOutcome.surviveChance * 62;
  score -= samOutcome.deathChance * 155;
  if (samOutcome.deathChance > 0.75 && samOutcome.killChance < 0.25) score -= 105;
  if (["balrog", "shelob", "witchking", "saruman"].includes(sPiece.id) && samOutcome.killChance < 0.35) score -= 55;
  if (frodoCanDeclineRetreat && !FRODO_FINAL_APPROACHES.has(frodo.location)) {
    score -= 135;
    if (["balrog", "shelob", "witchking", "saruman"].includes(sPiece.id)) score -= 210;
  }
  if (orcsCanSpendFirstKillOnRetreatingFrodo) score -= 320;
  else if (sPiece.id === "orcs") score += 42;
  if (sPiece.id === "blackrider") score += 28;
  if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "gwaihir")) score -= 18;
  if ((game.hands[SIDES.FELLOWSHIP] || []).some((card) => card.id === "fretreat") && !FRODO_FINAL_APPROACHES.has(frodo.location)) score -= 18;
  return score;
}

function frodoRetreatAvailableAfterDecline(game) {
  const declined = simulateAction(game, SIDES.FELLOWSHIP, { type: "declineSam" });
  if (!declined.ok) return false;
  return legalActions(declined.game, SIDES.FELLOWSHIP).some((action) =>
    (action.type === "retreat" || action.type === "useSpecial" && action.cardId === "gwaihir") &&
    action.to &&
    !REGIONS[action.to]?.mountain
  );
}

function samBattleSurvivalEstimate(game, enemy) {
  if (enemy?.id === "orcs" && !game.orcsFirstAttackUsed) {
    return { killChance: 0, deathChance: 1, surviveChance: 0 };
  }
  const boostedSam = { ...getPiece(game, "sam"), strength: 5 };
  const cards = game.hands[SIDES.FELLOWSHIP].length ? game.hands[SIDES.FELLOWSHIP] : COMBAT_DECKS[SIDES.FELLOWSHIP];
  let best = { killChance: 0, deathChance: 1, surviveChance: 0 };
  for (const card of cards) {
    const stats = gameTheoryCardStats(game, SIDES.FELLOWSHIP, card, boostedSam, enemy);
    const score = stats.fKill * 3 + stats.fSurvive - stats.sKill * 2.5;
    const bestScore = best.killChance * 3 + best.surviveChance - best.deathChance * 2.5;
    if (score > bestScore) {
      best = {
        killChance: stats.fKill,
        deathChance: stats.sKill,
        surviveChance: stats.fSurvive
      };
    }
  }
  return best;
}

function tacticalSpecialScore(game, side, action, knowledge, plan = strategyContext(game, side)) {
  const weights = planWeights(plan);
  if (action.cardId === "palantir") {
    if (!actionWouldRevealHiddenEnemy(game, side, action, knowledge)) return -specialResourceCost(game, side, "palantir") - 20;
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
  if (action.cardId === "shadowfax") return scoreShadowfax(game, action, knowledge, plan);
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
  const knowledge = knowledgeFrom(game, piece.side);
  const frodoRisk = piece.id === "frodo" ? frodoExposureDanger(game, piece, to, knowledge) * 0.75 : 0;
  const mountainRisk = piece.id === "frodo" && REGIONS[to]?.mountain && to !== "mordor" ? frodoRetreatMountainRisk(game, to) : 0;
  return progressScore(piece.side, to) * 5 - dangerAt(game, to, piece.side) + (piece.id === "frodo" ? 25 : 8) - frodoRisk - mountainRisk;
}

function frodoRetreatMountainRisk(game, to) {
  const sam = getPiece(game, "sam");
  let risk = sam?.alive && sam.location === to ? 60 : 190;
  const frodo = getPiece(game, "frodo");
  const attackers = projectedSauronAttackers(game, frodo, to);
  if (attackers.some((piece) => ["balrog", "warg", "saruman", "blackrider", "flyingnazgul"].includes(piece.id))) risk += 95;
  if ((game.hands[SIDES.SAURON] || []).some((card) => card.id === "seye")) risk += 50;
  return risk;
}

function frodoCardRetreatProfile(game, frodo) {
  const options = cardRetreatOptions(game, frodo, "fretreat");
  if (!options.length) {
    return { options, best: -120, worst: -120, unsafeShare: 1 };
  }
  const scores = options.map((to) => scoreRetreat(game, SIDES.FELLOWSHIP, { type: "cardRetreat", to }));
  const best = Math.max(...scores);
  const worst = Math.min(...scores);
  const unsafeShare = scores.filter((score) => score < -35).length / scores.length;
  return { options, best, worst, unsafeShare };
}

function adjustedRetreatCardUtility(game, own, enemy, cardId) {
  if (!cardRetreatOptions(game, own, cardId).length) return -12;
  let score = retreatUtility(own, enemy);
  if (own.id === "frodo" && cardId === "fretreat") {
    const profile = frodoCardRetreatProfile(game, own);
    score += clamp(profile.best, -140, 60) * 0.45;
    score -= profile.unsafeShare * 28;
  }
  return score;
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
    if (frodoHasCleanRetreatAfterDecliningGwaihir(game)) score -= 360;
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
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  if (fPiece?.id === "frodo" && frodoHasCleanRetreatAfterDecliningGwaihir(game)) return 150;
  return 2 + declineGwaihirTacticalValue(game, knowledge);
}

function frodoHasCleanRetreatAfterDecliningGwaihir(game) {
  const fPiece = battlePiece(game, SIDES.FELLOWSHIP);
  if (fPiece?.id !== "frodo" || game.battle?.phase !== "gwaihir") return false;
  const declined = simulateAction(game, SIDES.FELLOWSHIP, { type: "declineGwaihir" });
  if (!declined.ok) return false;
  return legalActions(declined.game, SIDES.FELLOWSHIP).some((action) =>
    action.type === "retreat" &&
    action.to &&
    !REGIONS[action.to]?.mountain &&
    !piecesAt(declined.game, action.to, SIDES.SAURON).length
  );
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

function scoreShadowfax(game, action, knowledge, plan = strategyContext(game, SIDES.FELLOWSHIP)) {
  const piece = getPiece(game, action.pieceId);
  if (!piece || piece.side !== SIDES.FELLOWSHIP) return -40;
  const weights = planWeights(plan);
  const followup = shadowfaxFollowupScore(game, action, knowledge, plan);
  let score = progressScore(SIDES.FELLOWSHIP, action.to) * 16 - dangerAt(game, action.to, SIDES.FELLOWSHIP);
  score += followup;
  if (piece.id === "frodo") {
    if (action.to === "mordor" && (legalMoves(game, SIDES.FELLOWSHIP)[piece.id] || []).includes("mordor")) return WIN_SCORE / 2;
    score += 90 + shadowfaxDangerScore(game, action.to);
    if (FRODO_FINAL_APPROACHES.has(action.to)) score += 180;
    if (action.to === "mordor") score += WIN_SCORE;
    score -= frodoMountainDanger(game, piece, action.to, knowledge, { viaShadowfax: true });
    score -= frodoExposureDanger(game, piece, action.to, knowledge) * 0.7 * frodoRiskWeight(plan);
    score -= frodoSeparationRisk(game, piece, action.to) * frodoRiskWeight(plan);
    score -= frodoPincerEscapeRisk(game, piece, action.to, knowledge, plan) * 0.8;
    if (followup < WIN_SCORE / 4 && !FRODO_FINAL_APPROACHES.has(action.to) && action.to !== "mordor") {
      score -= 640 * weights.resource;
    }
    if (piece.location === "shire" && followup < WIN_SCORE / 4) {
      score -= (shirePressureScore(game) >= 4 ? 520 : 960) * weights.resource;
    }
  } else {
    const highValueFollowup = shadowfaxHighValueFollowupScore(game, action, knowledge, plan);
    score += (PIECE_VALUES[piece.id] || 0) * 1.6;
    score += highValueFollowup;
    if (["gandalf", "aragorn", "sam"].includes(piece.id)) score += 18;
    const frodo = getKnownPiece(game, "frodo", knowledge);
    if (frodo?.alive && piece.id !== "sam") {
      score -= 260 * weights.resource;
      if (frodo.location === "shire") score -= 120 * weights.resource;
    }
    if (frodo?.alive && piece.id === "sam") {
      const before = boardDistance(piece.location, frodo.location);
      const after = boardDistance(action.to, frodo.location);
      score += (before - after) * 28 * weights.sam;
      if (frodo.location === "shire") score -= earlySamShadowfaxPenalty(plan) * weights.resource;
      score -= samSameSquareBaitRisk(game, piece, action.to, frodo, knowledge, plan) * 1.2;
      if (!FRODO_FINAL_APPROACHES.has(frodo.location) && !frodoCanShadowfaxToMordor(game, frodo) && followup < 260) {
        score -= 360 * weights.resource;
      }
    }
    if (followup < 140) score -= (piece.id === "sam" ? 520 : 260) * weights.resource;
    if (highValueFollowup < 220 && followup < 260) score -= 180 * weights.resource;
  }
  const enemies = piecesAt(game, action.to, SIDES.SAURON);
  if (enemies.length) score -= 80;
  return score - specialResourceCost(game, SIDES.FELLOWSHIP, "shadowfax");
}

function shadowfaxFollowupScore(game, action, knowledge, plan) {
  const piece = getPiece(game, action.pieceId);
  if (!piece || action.cardId !== "shadowfax") return 0;
  const simulated = simulateAction(game, SIDES.FELLOWSHIP, action);
  if (!simulated.ok) return -120;
  if (simulated.game.status === "game_over" && simulated.game.winner === SIDES.FELLOWSHIP) return WIN_SCORE / 2;
  const movedPiece = getPiece(simulated.game, action.pieceId);
  if (!movedPiece?.alive) return -180;
  const moves = legalActions(simulated.game, SIDES.FELLOWSHIP)
    .filter((candidate) => candidate.type === "move" && candidate.pieceId === piece.id);
  if (piece.id === "frodo" && moves.some((candidate) => candidate.to === "mordor")) return WIN_SCORE / 2;
  let best = 0;
  const followupKnowledge = knowledgeFrom(simulated.game, SIDES.FELLOWSHIP);
  for (const move of moves) {
    const enemies = piecesAt(simulated.game, move.to, SIDES.SAURON);
    if (!enemies.length) continue;
    let score = estimateAttackScore(simulated.game, SIDES.FELLOWSHIP, movedPiece, enemies, followupKnowledge);
    if (piece.id === "merry" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "witchking"))) score += 360;
    if (piece.id === "gimli" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "orcs"))) score += 300;
    if (enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "warg"))) {
      score += wargKillFollowupBonus(piece, plan);
    }
    best = Math.max(best, score);
  }
  return best;
}

function shadowfaxHighValueFollowupScore(game, action, knowledge, plan) {
  const piece = getPiece(game, action.pieceId);
  if (!piece || action.cardId !== "shadowfax" || piece.id === "frodo") return 0;
  const simulated = simulateAction(game, SIDES.FELLOWSHIP, action);
  if (!simulated.ok) return 0;
  const movedPiece = getPiece(simulated.game, action.pieceId);
  if (!movedPiece?.alive) return 0;
  const followupKnowledge = knowledgeFrom(simulated.game, SIDES.FELLOWSHIP);
  let best = 0;
  for (const move of legalActions(simulated.game, SIDES.FELLOWSHIP)) {
    if (move.type !== "move" || move.pieceId !== piece.id) continue;
    const enemies = piecesAt(simulated.game, move.to, SIDES.SAURON);
    if (!enemies.length) continue;
    if (piece.id === "merry" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "witchking"))) best = Math.max(best, 520);
    if (piece.id === "gimli" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "orcs"))) best = Math.max(best, 450);
    if (enemies.some((enemy) => visibleOrKnown(enemy, SIDES.FELLOWSHIP, followupKnowledge, "warg"))) {
      best = Math.max(best, wargKillFollowupBonus(piece, plan) + 120);
    }
  }
  return best;
}

function wargKillFollowupBonus(piece, plan) {
  const base = {
    gandalf: 470,
    aragorn: 450,
    boromir: 260,
    sam: 70,
    legolas: 165,
    gimli: 165,
    merry: 135,
    pippin: 120
  }[piece.id] || 80;
  return base * planWeights(plan).resource;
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
    knownEnemyIds,
    frodoRegions: rememberedFrodoRegions(game, side)
  };
}

function sampledKnowledgeFrom(game, side) {
  return {
    side,
    knownEnemyIds: new Set(game.pieces
      .filter((piece) => piece.side !== side && piece.alive)
      .map((piece) => piece.id)),
    frodoRegions: {}
  };
}

function rememberedFrodoRegions(game, side) {
  if (side !== SIDES.SAURON) return {};
  return { ...(game.aiMemory?.[side]?.frodoRegions || {}) };
}

function hiddenIdentitySamples(game, side, count) {
  const enemy = enemyOf(side);
  const knowledge = knowledgeFrom(game, side);
  const hiddenSlots = game.pieces
    .map((piece, slotIndex) => ({ ...piece, slotIndex }))
    .filter((piece) => piece.side === enemy && piece.alive && piece.location && !pieceKnownTo(side, piece, knowledge))
    .sort((a, b) => a.location.localeCompare(b.location) || a.id.localeCompare(b.id));
  if (hiddenSlots.length < 2) return [];
  const identities = [...hiddenSlots]
    .sort((a, b) => a.id.localeCompare(b.id));
  const samples = [];
  const sampleCount = Math.max(1, count || 1);
  for (let index = 0; index < sampleCount; index += 1) {
    samples.push(applyHiddenIdentitySample(game, side, hiddenSlots, identities, index));
  }
  return samples;
}

function applyHiddenIdentitySample(game, side, hiddenSlots, identities, sampleIndex) {
  const sample = structuredClone(game);
  const assignments = hiddenIdentityAssignment(game, side, hiddenSlots, identities, sampleIndex);
  for (const slot of hiddenSlots) {
    const target = sample.pieces[slot.slotIndex];
    const identity = assignments.get(slot.id);
    if (!target || !identity) continue;
    const source = identities.find((piece) => piece.id === identity.id);
    target.id = source.id;
    target.name = source.name;
    target.strength = source.strength;
    target.text = source.text;
    target.side = slot.side;
    target.location = slot.location;
    target.alive = slot.alive;
    target.revealed = false;
    target.permanentReveal = false;
    target.tempRevealed = false;
    target.revealedUntilTurnEnd = null;
  }
  return sample;
}

function hiddenIdentityAssignment(game, side, hiddenSlots, identities, sampleIndex) {
  const remaining = new Set(identities.map((piece) => piece.id));
  const assignment = new Map();
  for (const slot of hiddenSlots) {
    const ranked = identities
      .filter((candidate) => remaining.has(candidate.id))
      .map((candidate) => ({
        candidate,
        score: hiddenPieceCandidateWeight(candidate.id, slot.location, side, game) + deterministicSampleNoise(game, slot, candidate, sampleIndex)
      }))
      .sort((a, b) => b.score - a.score || a.candidate.id.localeCompare(b.candidate.id));
    const chosen = ranked[0]?.candidate;
    if (!chosen) continue;
    assignment.set(slot.id, chosen);
    remaining.delete(chosen.id);
  }
  return assignment;
}

function deterministicSampleNoise(game, slot, candidate, sampleIndex) {
  const hash = stableHash(`${game.id || ""}:${sampleIndex}:${slot.location}:${candidate.id}`);
  return (hash % 997) / 997;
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
  if (side !== SIDES.SAURON) return {
    mode: chooseFellowshipPlan(game),
    style: { variance: 0.8, conserveCards: 1 }
  };
  const style = SAURON_STYLE_PROFILES[stableHash(`${game.id || ""}:style`) % SAURON_STYLE_PROFILES.length];
  return {
    mode: chooseSauronPlan(game, style.opening),
    style
  };
}

function chooseFellowshipPlan(game) {
  const frodo = getPiece(game, "frodo");
  const sam = getPiece(game, "sam");
  if (!frodo?.alive) return "skirmish";
  if (frodo.location === "mordor") return "mordorRun";
  if (FRODO_FINAL_APPROACHES.has(frodo.location)) return "mordorRun";
  if (frodoCanShadowfaxToMordor(game, frodo)) return "mordorRun";
  if (frodo.location === "shire" && frodoObservationWindow(game, frodo, "cardolan", knowledgeFrom(game, SIDES.FELLOWSHIP)) > 0) return "stable";
  if (frodo.location === "shire") return "protectFrodo";
  if (!sam?.alive || boardDistance(frodo.location, sam.location) > 1.5) return "protectFrodo";
  if (REGIONS[frodo.location]?.mountain) return "protectFrodo";
  if (FRODO_MORIA_SPRINT_ROUTE.has(frodo.location) && hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) return "mordorRun";
  return "stable";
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
  return SAURON_PLAN_WEIGHTS[plan?.mode] ||
    FELLOWSHIP_PLAN_WEIGHTS[plan?.mode] ||
    { hunt: 1, block: 1, shire: 1, trap: 1, info: 1, risk: 1, frodo: 1, sam: 1, skirmish: 1, resource: 1 };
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
  const hiddenRegions = new Set(candidates.map((candidate) => candidate.regionId));
  for (const [regionId, confidence] of Object.entries(knowledge?.frodoRegions || {})) {
    if (!hiddenRegions.has(regionId)) continue;
    grouped.set(regionId, (grouped.get(regionId) || 0) + confidence * 6);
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

function frodoExposureDanger(game, frodo, regionId, knowledge) {
  if (!frodo?.alive || !regionId || regionId === "mordor") return 0;
  const projectedFrodo = { ...frodo, location: regionId };
  const attackers = projectedSauronAttackers(game, frodo, regionId);
  if (!attackers.length) return 0;

  const sam = getPiece(game, "sam");
  const samCover = sam?.alive && sam.location === regionId;
  const fellowshipSupport = game.pieces.filter((piece) =>
    piece.side === SIDES.FELLOWSHIP &&
    piece.id !== "frodo" &&
    piece.alive &&
    piece.location === regionId
  ).length;
  const region = REGIONS[regionId];
  let risk = attackers.reduce((sum, attacker) => {
    const known = pieceKnownTo(SIDES.FELLOWSHIP, attacker, knowledge);
    const threat = known ? frodoHunterThreat(attacker.id) : UNKNOWN_VALUES[SIDES.SAURON] * 5;
    const mobility = ["flyingnazgul", "blackrider", "warg", "saruman"].includes(attacker.id) ? 1.25 : 1;
    return sum + threat * mobility;
  }, 0) * 0.55;

  if (attackers.some((attacker) => attacker.id === "flyingnazgul")) risk += 48;
  if (attackers.some((attacker) => attacker.id === "blackrider")) risk += 38;
  if (attackers.some((attacker) => attacker.id === "warg")) risk += 36;
  if (region?.mountain) risk += 58;
  if (FRODO_FINAL_APPROACHES.has(regionId)) risk -= 34;
  if (samCover) risk -= 70;
  risk -= fellowshipSupport * 18;
  if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "gwaihir")) risk -= 26;
  if ((game.hands[SIDES.FELLOWSHIP] || []).some((card) => card.id === "fretreat")) risk -= region?.mountain ? 0 : 20;

  return Math.max(0, risk + (projectedFrodo.location === regionId ? 0 : 0));
}

function fellowshipFrodoTempoScore(game, frodo, destination, knowledge, plan = strategyContext(game, SIDES.FELLOWSHIP)) {
  if (!frodo?.alive || !destination) return 0;
  const weights = planWeights(plan);
  const pressure = shirePressureScore(game);
  let score = progressScore(SIDES.FELLOWSHIP, destination) * 10;
  const window = frodoObservationWindow(game, frodo, destination, knowledge, plan);
  if (frodo.location === "shire") {
    score += pressure * 14;
    if (destination !== "shire") {
      score += pressure >= 4 ? 72 + pressure * 12 : -72 + pressure * 18;
      if (plan?.mode === "protectFrodo" && pressure < 4) score -= 85 * weights.risk;
      if (frodoStrictObservationActive(game, frodo, knowledge, plan) && FRODO_OBSERVATION_STAGING.has(destination)) {
        score -= 420 * weights.risk;
      }
      if (frodoObservationPatienceSpent(game, frodo, knowledge, plan) && FRODO_OBSERVATION_STAGING.has(destination)) {
        score += 260 * weights.frodo;
      }
      score += window;
    }
  }
  if (FRODO_MORIA_SPRINT_ROUTE.has(destination)) score += window * 0.6;
  if (frodoCanShadowfaxToMordor(game, { ...frodo, location: destination })) score += 180 * weights.frodo;
  if (FRODO_FINAL_APPROACHES.has(destination)) score += 42 * weights.frodo;
  const sam = getPiece(game, "sam");
  if (sam?.alive) {
    const before = boardDistance(frodo.location, sam.location);
    const after = boardDistance(destination, sam.location);
    score += (before - after) * 16 * weights.sam;
    if (sam.location === destination) score += 42 * weights.sam;
  }
  if (REGIONS[destination]?.mountain && destination !== "mordor" && sam?.location !== destination) score -= 170 * weights.risk;
  if (!FRODO_HOME_HALF.has(destination) && !FRODO_FINAL_APPROACHES.has(destination) && !frodoCanShadowfaxToMordor(game, { ...frodo, location: destination })) {
    score -= 62 * weights.risk;
  }
  score -= frodoSeparationRisk(game, frodo, destination) * 0.8 * weights.risk;
  const support = game.pieces.filter((piece) =>
    piece.side === SIDES.FELLOWSHIP &&
    piece.id !== "frodo" &&
    piece.alive &&
    piece.location &&
    boardDistance(piece.location, destination) <= 1.5
  ).length;
  score += support * 8 * weights.sam;
  if (knowledge && frodo.location === "shire" && pressure >= 3 && destination === "shire") score -= 80;
  return score * weights.frodo;
}

function frodoPincerEscapeRisk(game, frodo, destination, knowledge, plan) {
  if (!frodo?.alive || !destination || destination === "mordor") return 0;
  const weights = planWeights(plan);
  const projectedFrodo = { ...frodo, location: destination };
  const lanes = sidewaysDestinations(projectedFrodo).filter((regionId) => REGIONS[regionId]);
  if (!lanes.length || REGIONS[destination]?.mountain) return 0;
  const blocked = lanes.filter((regionId) => piecesAt(game, regionId, SIDES.SAURON).length > 0).length;
  const attackers = projectedSauronAttackers(game, frodo, destination);
  const knownHunters = attackers.filter((piece) => pieceKnownTo(SIDES.FELLOWSHIP, piece, knowledge));
  let risk = blocked * 58;
  if (blocked >= lanes.length) risk += 170;
  if (blocked >= Math.max(1, lanes.length - 1) && attackers.length) risk += 95;
  if (knownHunters.some((piece) => piece.id === "warg")) risk += 130;
  else if (attackers.some((piece) => piece.id === "warg")) risk += 82;
  if (!FRODO_HOME_HALF.has(destination) && blocked > 0) risk += 48;
  return risk * weights.risk;
}

function frodoObservationWindow(game, frodo, destination, knowledge, plan = null) {
  if (!frodo?.alive || !destination || destination === "mordor") return 0;
  if (REGIONS[destination]?.mountain) return -160;
  const sam = getPiece(game, "sam");
  const samSupport = sam?.alive && (sam.location === frodo.location || boardDistance(sam.location, destination) <= 1.5);
  const warg = getPiece(game, "warg");
  const knownWarg = warg?.alive && pieceKnownTo(SIDES.FELLOWSHIP, warg, knowledge);
  const disciplined = plan?.difficulty === "hard" || plan?.difficulty === "expert";
  const wargDistance = knownWarg ? boardDistance(warg.location, destination) : 3.5;
  const knownWargAttack = knownWarg && (projectedSauronAttackers(game, frodo, destination).some((piece) => piece.id === "warg") || wargDistance <= 1.5);
  const attackers = projectedSauronAttackers(game, frodo, destination);
  const knownAttackers = attackers.filter((piece) => pieceKnownTo(SIDES.FELLOWSHIP, piece, knowledge));
  const sauronBlocks = frodoEscapeBlockCount(game, destination);
  let score = 0;

  if (frodo.location === "shire" && FRODO_OBSERVATION_STAGING.has(destination)) {
    score += 185;
    if (destination === "cardolan") score += 32;
    if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) score += 48;
    if (samSupport) score += 46;
    score -= sauronBlocks * 34;
    if (frodoStrictObservationActive(game, frodo, knowledge, plan)) score -= 210;
    else if (frodoObservationPatienceSpent(game, frodo, knowledge, plan)) score += 110;
    if (disciplined && knownWarg && wargDistance <= 2.5) score -= 150;
    if (disciplined && shirePressureScore(game) >= 2.5 && !knownWarg) score -= 85;
  }

  if (FRODO_MORIA_SPRINT_ROUTE.has(frodo.location) && FRODO_MORIA_SPRINT_ROUTE.has(destination)) {
    score += 80;
    if (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) score += 72;
    if (destination === "fangorn" && moriaRouteOpen(game)) score += 110;
  }

  if (knownWargAttack) score -= 260;
  else if (knownWarg) score += Math.min(90, Math.max(0, wargDistance - 2) * 38);

  score -= knownAttackers.length * 80;
  score -= Math.max(0, attackers.length - knownAttackers.length) * 34;
  score -= frodoEscapeBlockCount(game, destination) * 22;
  if (piecesAt(game, destination, SIDES.SAURON).length) score -= 180;
  if (!samSupport && frodo.location === "shire") score -= 120;
  return score;
}

function knownWargVisibleToFellowship(game, knowledge) {
  const warg = getPiece(game, "warg");
  return Boolean(warg?.alive && warg.location && pieceKnownTo(SIDES.FELLOWSHIP, warg, knowledge));
}

function frodoStrictObservationActive(game, frodo, knowledge, planOrOptions) {
  if (!(planOrOptions?.difficulty === "hard" || planOrOptions?.difficulty === "expert")) return false;
  if (!frodo?.alive || frodo.location !== "shire") return false;
  if (knownWargVisibleToFellowship(game, knowledge)) return false;
  return (game.actionSeq || 0) < 18;
}

function frodoObservationPatienceSpent(game, frodo, knowledge, planOrOptions) {
  if (!(planOrOptions?.difficulty === "hard" || planOrOptions?.difficulty === "expert")) return false;
  if (!frodo?.alive || frodo.location !== "shire") return false;
  if (knownWargVisibleToFellowship(game, knowledge)) return false;
  return (game.actionSeq || 0) >= 18;
}

function frodoEscapeBlockCount(game, regionId) {
  return candidateThreatExitRegions(game, regionId)
    .filter((exit) => piecesAt(game, exit, SIDES.SAURON).length > 0)
    .length;
}

function moriaRouteOpen(game) {
  const balrog = getPiece(game, "balrog");
  return !(balrog?.alive && balrog.location === "caradhras");
}

function frodoSeparationRisk(game, frodo, destination) {
  const sam = getPiece(game, "sam");
  if (!frodo?.alive || !sam?.alive || !destination) return 28;
  const distance = boardDistance(destination, sam.location);
  const support = game.pieces.filter((piece) =>
    piece.side === SIDES.FELLOWSHIP &&
    piece.id !== "frodo" &&
    piece.alive &&
    piece.location &&
    boardDistance(piece.location, destination) <= 1.5
  ).length;
  let risk = Math.max(0, distance - 1) * 36;
  if (support === 0) risk += 34;
  if (REGIONS[destination]?.mountain && sam.location !== destination) risk += 70;
  return risk;
}

function fellowshipSupportTempoScore(game, piece, destination, knowledge, plan = strategyContext(game, SIDES.FELLOWSHIP)) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location || !destination) return 0;
  const weights = planWeights(plan);
  const pressure = shirePressureScore(game);
  let score = 0;
  if (piece.id === "sam") {
    const before = boardDistance(piece.location, frodo.location);
    const after = boardDistance(destination, frodo.location);
    score += (before - after) * 28 * weights.sam;
    if (destination === frodo.location) score += 56 * weights.sam;
    if (frodo.location === "shire" && destination !== "shire") score += 45 * weights.sam;
    if (piece.location === frodo.location && destination !== frodo.location) score -= 150 * weights.risk;
    if (samEarlyExposureBlocked(game, piece, destination, frodo, knowledge, plan)) score -= 520 * weights.risk;
    if (piecesAt(game, destination, SIDES.SAURON).length && destination !== frodo.location) score -= samSoloAttackPenalty(plan) * weights.risk;
    score -= samMoveExposureRisk(game, piece, destination, frodo, knowledge) * weights.risk;
    score -= samSameSquareBaitRisk(game, piece, destination, frodo, knowledge, plan);
    score += samRetreatSpaceScore(game, piece, destination, frodo, knowledge, plan);
  } else if (plan?.mode === "protectFrodo" && piecesAt(game, destination, SIDES.SAURON).length) {
    score -= 34 * (1 / weights.skirmish);
  }
  score += fellowshipWargGuardScore(game, piece, destination, knowledge, plan);
  if (frodo.location === "shire" && pressure >= 2 && piece.id !== "sam") {
    score -= 18 + pressure * 9;
  }
  return score;
}

function samEarlyExposureBlocked(game, sam, destination, frodo, knowledge, plan) {
  if (!(plan?.difficulty === "hard" || plan?.difficulty === "expert")) return false;
  if (sam.location !== "shire" || frodo.location !== "shire" || destination === "shire") return false;
  if (!frodoStrictObservationActive(game, frodo, knowledge, plan)) return false;
  if (FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo)) return false;
  const warg = getPiece(game, "warg");
  const wargKnown = warg?.alive && pieceKnownTo(SIDES.FELLOWSHIP, warg, knowledge);
  const wargSafe = wargKnown && boardDistance(warg.location, destination) > 2.5;
  const strongCover = game.pieces.some((piece) =>
    piece.side === SIDES.FELLOWSHIP &&
    piece.alive &&
    ["gandalf", "aragorn", "boromir"].includes(piece.id) &&
    boardDistance(piece.location, destination) <= 1.5
  );
  return !wargSafe && !strongCover;
}

function samMoveExposureRisk(game, sam, destination, frodo, knowledge) {
  if (!sam?.alive || !destination) return 0;
  const attackers = projectedEnemyAttackers(game, sam, destination, SIDES.SAURON);
  const knownAttackers = attackers.filter((piece) => pieceKnownTo(SIDES.FELLOWSHIP, piece, knowledge));
  let risk = knownAttackers.reduce((sum, piece) => sum + frodoHunterThreat(piece.id) * 0.45, 0);
  risk += Math.max(0, attackers.length - knownAttackers.length) * 26;
  if (attackers.some((piece) => piece.id === "warg")) risk += 120;
  if (attackers.some((piece) => ["balrog", "shelob", "witchking", "saruman"].includes(piece.id))) risk += 55;
  if (destination === frodo.location && !attackers.some((piece) => piece.id === "warg")) risk *= 0.45;
  if (FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo)) risk *= 0.6;
  if (piecesAt(game, destination, SIDES.SAURON).length) risk += 160;
  return risk;
}

function samSameSquareBaitRisk(game, sam, destination, frodo, knowledge, plan) {
  if (!sam?.alive || sam.id !== "sam" || !frodo?.alive || destination !== frodo.location) return 0;
  if (frodo.location === "shire" || FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo)) return 0;
  const attackers = projectedEnemyAttackers(game, sam, destination, SIDES.SAURON);
  if (!attackers.length) return 0;
  const weights = planWeights(plan);
  const hunterRisk = attackers.reduce((sum, attacker) => {
    const known = pieceKnownTo(SIDES.FELLOWSHIP, attacker, knowledge);
    const threat = frodoHunterThreat(attacker.id);
    return sum + (known ? threat : Math.max(36, threat * 0.75));
  }, 0);
  const wargOrOrcs = attackers.some((attacker) => ["warg", "orcs"].includes(attacker.id));
  const earlyRoute = ["arthedain", "cardolan", "eregion", "enedwaith"].includes(frodo.location);
  let risk = Math.min(240, hunterRisk * 0.42) * weights.risk;
  if (wargOrOrcs) risk += 85 * weights.risk;
  if (earlyRoute) risk += 54 * weights.risk;
  return risk;
}

function samRetreatSpaceScore(game, sam, destination, frodo, knowledge, plan) {
  if (!sam?.alive || sam.id !== "sam" || !frodo?.alive || !frodo.location || !destination) return 0;
  if (frodo.location === "shire") return 0;
  const weights = planWeights(plan);
  const retreatLanes = frodoRetreatSupportLanes(game, frodo);
  if (!retreatLanes.length) return 0;
  const currentlyCoversLane = retreatLanes.includes(sam.location);
  const coversLane = retreatLanes.includes(destination);
  const sprintLanes = frodoThreatExitRegions(game, frodo);
  const attackersOnFrodo = projectedSauronAttackers(game, frodo, frodo.location);
  const hunterPressure = attackersOnFrodo.reduce((sum, attacker) => sum + frodoHunterThreat(attacker.id), 0);
  let score = 0;

  if (coversLane) {
    score += 72 * weights.sam;
    score += Math.min(110, hunterPressure * 0.32) * weights.sam;
    if (sprintLanes.includes(destination)) score += 62 * weights.sam;
    if (destination !== frodo.location && boardDistance(destination, frodo.location) <= 1.5) score += 28 * weights.sam;
    if (!piecesAt(game, destination, SIDES.SAURON).length) score += 28 * weights.sam;
    if (REGIONS[destination]?.mountain) score -= 46 * weights.risk;
  }

  if (currentlyCoversLane && !coversLane && destination !== frodo.location) {
    score -= (86 + Math.min(70, hunterPressure * 0.22)) * weights.risk;
  }

  if (coversLane && samMoveExposureRisk(game, sam, destination, frodo, knowledge) > 150) {
    score -= 54 * weights.risk;
  }
  return score;
}

function frodoRetreatSupportLanes(game, frodo) {
  if (!frodo?.alive || !frodo.location) return [];
  const retreatLanes = [
    ...backwardDestinations(frodo),
    ...sidewaysDestinations(frodo),
    ...frodoThreatExitRegions(game, frodo)
  ].filter((regionId) =>
    regionId !== frodo.location &&
    REGIONS[regionId] &&
    piecesAt(game, regionId, SIDES.FELLOWSHIP).length < REGIONS[regionId].capacity
  );
  return [...new Set(retreatLanes)];
}

function projectedEnemyAttackers(game, piece, regionId, enemySide) {
  const originalLocation = piece.location;
  const originalTurn = game.turn;
  const originalBattle = game.battle;
  piece.location = regionId;
  game.turn = enemySide;
  game.battle = null;
  try {
    const moves = legalMoves(game, enemySide);
    return game.pieces.filter((candidate) =>
      candidate.side === enemySide &&
      candidate.alive &&
      (moves[candidate.id] || []).includes(regionId)
    );
  } finally {
    piece.location = originalLocation;
    game.turn = originalTurn;
    game.battle = originalBattle;
  }
}

function fellowshipWargGuardScore(game, piece, destination, knowledge, plan) {
  if (!piece || piece.id === "frodo" || !destination) return 0;
  const frodo = getKnownPiece(game, "frodo", knowledge);
  const warg = getPiece(game, "warg");
  if (!frodo?.alive || !frodo.location || !warg?.alive || !pieceKnownTo(SIDES.FELLOWSHIP, warg, knowledge)) return 0;
  const weights = planWeights(plan);
  const wargCanAttackFrodo = projectedSauronAttackers(game, frodo, frodo.location).some((attacker) => attacker.id === "warg");
  const beforeToFrodo = boardDistance(piece.location, frodo.location);
  const afterToFrodo = boardDistance(destination, frodo.location);
  const beforeToWarg = boardDistance(piece.location, warg.location);
  const afterToWarg = boardDistance(destination, warg.location);
  let score = 0;

  if (wargCanAttackFrodo) {
    score += (beforeToFrodo - afterToFrodo) * 54 * weights.sam;
    if (destination === frodo.location) score += (piece.id === "sam" ? 150 : 95) * weights.sam;
  }

  if (destination === warg.location) {
    score += wargCounterAttackValue(piece) * weights.skirmish;
  } else if (afterToWarg < beforeToWarg && afterToWarg <= 1.5) {
    score += (beforeToWarg - afterToWarg) * 42 * weights.skirmish;
  }

  if (FRODO_MORIA_SPRINT_ROUTE.has(frodo.location) && FRODO_MORIA_SPRINT_ROUTE.has(destination)) {
    score += 24 * weights.sam;
  }
  return score;
}

function wargCounterAttackValue(piece) {
  return {
    gandalf: 210,
    aragorn: 195,
    boromir: 145,
    sam: 120,
    legolas: 75,
    gimli: 75,
    merry: 55,
    pippin: 45
  }[piece.id] || 35;
}

function frodoRiskWeight(plan) {
  if (plan?.difficulty === "hard") return 1.25;
  if (plan?.difficulty === "expert") return 1.45;
  return 1;
}

function earlySamShadowfaxPenalty(plan) {
  if (plan?.difficulty === "hard") return 1200;
  if (plan?.difficulty === "expert") return 1500;
  return 850;
}

function samSoloAttackPenalty(plan) {
  if (plan?.difficulty === "hard") return 900;
  if (plan?.difficulty === "expert") return 1100;
  return 420;
}

function shirePressureScore(game) {
  return game.pieces
    .filter((piece) => piece.side === SIDES.SAURON && piece.alive && piece.location)
    .reduce((sum, piece) => {
      const distance = boardDistance(piece.location, "shire");
      const weight = ["blackrider", "flyingnazgul", "warg", "cavetroll"].includes(piece.id) ? 1.35 : 1;
      return sum + Math.max(0, 5 - distance) * weight;
    }, 0);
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
    const orcsCombo = orcsFrodoSamComboAdjustment(game, side, attacker, defender);
    const cardFight = expectedCardFightScore(game, side, attacker, defender);
    const cardGame = gameTheoryAttackMoveScore(game, side, attacker, defender);
    const equity = battleEquity(game, side, attacker, defender);
    const targetValue = PIECE_VALUES[defender.id] || defender.strength;
    const ownValue = PIECE_VALUES[attacker.id] || attacker.strength;
    const frodoBonus = defender.id === "frodo" ? 120 : 0;
    const survivalRisk = Math.max(0, defender.strength - attacker.strength) * ownValue * 0.35;
    const blindRaidPenalty = blindRaidRisk(game, attacker, defender, side);
    return sum + candidate.weight * (
      targetValue * 2.2 +
      frodoBonus +
      text +
      orcsCombo +
      cardFight +
      cardGame.score +
      equity.expectedScore * 0.28 -
      equity.keyPieceRisk * 0.4 -
      survivalRisk -
      blindRaidPenalty -
      cardGame.penalty -
      weakHandAttackPenalty(game, side, attacker, defender) -
      gandalfAttackPenalty(game, side, attacker, defender)
    );
  }, 0);
}

function orcsFrodoSamComboAdjustment(game, side, attacker, defender) {
  if (side !== SIDES.SAURON || attacker.id !== "orcs" || defender.side !== SIDES.FELLOWSHIP) return 0;
  const frodo = getPiece(game, "frodo");
  const sam = getPiece(game, "sam");
  if (!frodo?.alive || !sam?.alive || frodo.location !== defender.location || sam.location !== defender.location) return 0;
  if (defender.id === "sam") return 115;
  if (defender.id !== "frodo") return 0;
  const retreatOptions = cardRetreatOptions(game, frodo, "sretreat").filter((to) =>
    !REGIONS[to]?.mountain &&
    !piecesAt(game, to, SIDES.SAURON).length
  );
  return retreatOptions.length ? -260 : -95;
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
  if (attacker.id === "orcs" && defender.id === "frodo") return 130;
  if (attacker.id === "orcs" && defender.id === "gandalf") return 118;
  if (attacker.id === "orcs" && defender.id === "gimli") return -95;
  if (attacker.id === "orcs") return 34;
  if (attacker.id === "warg" && defender.side === SIDES.FELLOWSHIP && fellowshipTextThreat(defender.id)) return 46;
  if (attacker.id === "witchking" && defender.id === "merry") return -120;
  if (attacker.id === "flyingnazgul" && defender.id === "legolas") return -105;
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

function battleEquity(game, side, own, enemy, options = {}) {
  const opening = openingBattleEquityOverride(game, side, own, enemy);
  if (opening) return opening;
  const cards = options.card ? [options.card] : candidateBattleCards(game, side);
  const weighted = cards.map((card) => {
    const stats = gameTheoryCardStats(game, side, card, own, enemy);
    const score = battleEquityFromStats(game, side, own, enemy, card, stats);
    return { card, stats, score, weight: battleEquityCardWeight(card, options.card) };
  });
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0) || 1;
  const combined = weighted.reduce((result, item) => {
    const weight = item.weight / totalWeight;
    for (const [key, value] of Object.entries(item.score)) {
      result[key] = (result[key] || 0) + value * weight;
    }
    return result;
  }, {});
  return {
    expectedScore: combined.expectedScore || 0,
    winChance: combined.winChance || 0,
    tradeChance: combined.tradeChance || 0,
    deathRisk: combined.deathRisk || 0,
    keyPieceRisk: combined.keyPieceRisk || 0,
    resourceCost: combined.resourceCost || 0
  };
}

function openingBattleEquityOverride(game, side, own, enemy) {
  const enemyValue = PIECE_VALUES[enemy.id] || enemy.strength || 8;
  if (side === SIDES.FELLOWSHIP && own.id === "merry" && enemy.id === "witchking") {
    return openingWinEquity(enemyValue);
  }
  if (side === SIDES.FELLOWSHIP && own.id === "legolas" && enemy.id === "flyingnazgul") {
    return openingWinEquity(enemyValue);
  }
  if (side === SIDES.FELLOWSHIP && own.id === "gimli" && enemy.id === "orcs") {
    return openingWinEquity(enemyValue);
  }
  if (side === SIDES.SAURON && own.id === "orcs") {
    const frodo = getPiece(game, "frodo");
    const sam = getPiece(game, "sam");
    if (enemy.id === "frodo" && sam?.alive && sam.location === enemy.location && cardRetreatOptions(game, enemy, "sretreat").length) {
      return {
        expectedScore: 26,
        winChance: 0,
        tradeChance: 0,
        deathRisk: 0.15,
        keyPieceRisk: 0,
        resourceCost: 0
      };
    }
    if (enemy.id === "sam" && frodo?.alive && frodo.location === enemy.location) {
      return openingWinEquity(enemyValue + 45);
    }
    return openingWinEquity(enemy.id === "frodo" ? enemyValue + 80 : enemyValue);
  }
  if (side === SIDES.SAURON && enemy.id === "boromir" && own.id !== "warg") {
    return {
      expectedScore: (PIECE_VALUES[enemy.id] || 0) * 2 - (PIECE_VALUES[own.id] || own.strength || 8) * 2.5,
      winChance: 0,
      tradeChance: 1,
      deathRisk: 1,
      keyPieceRisk: keyPieceLossCost(own),
      resourceCost: 0
    };
  }
  return null;
}

function openingWinEquity(enemyValue) {
  return {
    expectedScore: 90 + enemyValue * 5,
    winChance: 1,
    tradeChance: 0,
    deathRisk: 0,
    keyPieceRisk: 0,
    resourceCost: 0
  };
}

function candidateBattleCards(game, side) {
  const hand = game.hands[side].length ? game.hands[side] : COMBAT_DECKS[side];
  return [...hand]
    .map((card) => ({ card, value: battleCardPriority(card) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 4)
    .map((item) => item.card);
}

function battleCardPriority(card) {
  if (card.kind === "number") return 10 + card.value;
  return 8 + (CARD_VALUES[card.id] || 0);
}

function battleEquityCardWeight(card, forcedCard) {
  if (forcedCard) return 1;
  return Math.max(1, battleCardPriority(card) / 5);
}

function battleEquityFromStats(game, side, own, enemy, card, stats) {
  const ownIsFellowship = side === SIDES.FELLOWSHIP;
  const winChance = ownIsFellowship ? stats.fKill : stats.sKill;
  const deathRisk = ownIsFellowship ? stats.sKill : stats.fKill;
  const ownRetreatChance = ownIsFellowship ? stats.fRetreat : stats.sRetreat;
  const enemyRetreatChance = ownIsFellowship ? stats.sRetreat : stats.fRetreat;
  const surviveChance = ownIsFellowship ? stats.fSurvive : stats.sSurvive;
  const tradeChance = stats.mutual;
  const ownValue = PIECE_VALUES[own.id] || own.strength || 8;
  const enemyValue = PIECE_VALUES[enemy.id] || enemy.strength || 8;
  const resourceCost = battleResourceCost(card);
  const keyLossCost = gandalfWhiteSafetyNet(game, side, own)
    ? keyPieceLossCost(own) * 0.55
    : keyPieceLossCost(own);
  const keyPieceRisk = deathRisk * keyLossCost + tradeChance * keyLossCost * 0.75;
  let expectedScore = 0;
  expectedScore += winChance * (66 + enemyValue * 4);
  expectedScore -= deathRisk * (64 + ownValue * 4);
  expectedScore += tradeChance * (enemyValue - ownValue) * 2.2;
  expectedScore += surviveChance * 12;
  expectedScore += enemyRetreatChance * Math.max(8, enemyValue * 1.3);
  expectedScore += ownRetreatChance * retreatUtility(own, enemy) * 0.35;
  expectedScore -= resourceCost;
  expectedScore -= keyPieceRisk;
  if (enemy.id === "frodo") expectedScore += winChance * 240 - enemyRetreatChance * 65;
  if (own.id === "frodo") expectedScore += surviveChance * 90 - deathRisk * 260;
  if (gandalfWhiteSafetyNet(game, side, own)) expectedScore += deathRisk * 36 + tradeChance * 24;
  return { expectedScore, winChance, tradeChance, deathRisk, keyPieceRisk, resourceCost };
}

function gandalfWhiteSafetyNet(game, side, piece) {
  return side === SIDES.FELLOWSHIP &&
    piece?.id === "gandalf" &&
    piece.alive &&
    hasAvailableSpecial(game, SIDES.FELLOWSHIP, "gandalfwhite") &&
    !piecesAt(game, "fangorn", SIDES.SAURON).length &&
    piecesAt(game, "fangorn", SIDES.FELLOWSHIP).length < 2;
}

function battleResourceCost(card) {
  if (!card) return 0;
  if (card.kind === "number") return Math.max(0, card.value - 2) * 3;
  return CARD_VALUES[card.id] || 5;
}

function keyPieceLossCost(piece) {
  if (piece.id === "frodo") return 280;
  if (["gandalf", "aragorn", "sam", "balrog", "shelob", "witchking", "saruman"].includes(piece.id)) return 44 + (PIECE_VALUES[piece.id] || 0) * 2;
  return Math.max(0, (PIECE_VALUES[piece.id] || 0) - 8) * 2;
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
  const retreatProfile = frodoCardRetreatProfile(game, frodo);
  const noCleanRetreat = !retreatProfile.options.length || retreatProfile.best < -70;
  let score = 0;

  if (finalApproach) score += 24;
  if (card.id === "fretreat") {
    if (retreatProfile.options.length) {
      score += 46;
      score += clamp(retreatProfile.best, -140, 60) * 0.45;
      score -= retreatProfile.unsafeShare * 32;
      if (retreatProfile.best < -90) score -= 42;
    } else {
      score -= 40;
    }
    score -= eyeChance * (95 + Math.max(0, -retreatProfile.best) * 0.35);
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
    return cardRetreatOptions(game, own, card.id).length ? Math.min(18, adjustedRetreatCardUtility(game, own, enemy, card.id) * 0.35) : -30;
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
      return adjustedRetreatCardUtility(game, own, enemy, card.id);
    }
    return CARD_VALUES[card.id] || 4;
  })) - 6;
}

function minimumUsefulNumber(game, side, own, enemy) {
  const model = buildCombatCardModel(game, side);
  const expectedEnemy = model.cards.reduce((sum, item) => sum + (item.card.kind === "number" ? item.card.value : 0) * item.weight, 0);
  return Math.max(1, Math.ceil(enemy.strength + expectedEnemy - own.strength + 1));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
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
    if (piece.id === "warg") {
      score += (before - after) * candidate.weight * 14;
      if (action.to === candidate.regionId) score += candidate.weight * (candidate.known ? 180 : 72);
      if (after <= 1 && candidate.known) score += 44;
    }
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

function knownFrodoPincerMoveScore(game, piece, action, knowledge) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location || !piece?.location) return 0;
  const lanes = sidewaysDestinations(frodo);
  if (!lanes.includes(action.to)) return 0;
  const before = frodoRetreatLaneState(game, frodo, null);
  const after = frodoRetreatLaneState(game, frodo, action.to);
  let score = 0;
  if (after.open < before.open) score += (before.open - after.open) * 92;
  if (before.open > 0 && after.open === 0) score += 210;
  const attackers = projectedSauronAttackers(game, frodo, frodo.location);
  if (attackers.length) {
    score += 80;
    if (attackers.some((attacker) => attacker.id === "warg")) score += 155;
  }
  if (piece.id === "warg") score += 32;
  if (FRODO_FINAL_APPROACHES.has(frodo.location) || frodoCanShadowfaxToMordor(game, frodo)) score += 70;
  return score;
}

function goalHeatmap(game, side, knowledge, plan = strategyContext(game, side)) {
  const heatmap = new Map(Object.keys(REGIONS).map((regionId) => [regionId, 0]));
  if (side === SIDES.FELLOWSHIP) {
    applyFellowshipGoalHeatmap(game, heatmap, knowledge);
  } else {
    applySauronGoalHeatmap(game, heatmap, knowledge, plan);
  }
  return heatmap;
}

function applyFellowshipGoalHeatmap(game, heatmap, knowledge) {
  const candidates = likelyFrodoLocations(game, knowledge);
  for (const regionId of heatmap.keys()) {
    let score = progressScore(SIDES.FELLOWSHIP, regionId) * 4 + safeRouteBonus(game, regionId, SIDES.FELLOWSHIP);
    for (const candidate of candidates) {
      const routeDistance = directedDistance(SIDES.FELLOWSHIP, candidate.regionId, "mordor");
      const candidateToRegion = directedDistance(SIDES.FELLOWSHIP, candidate.regionId, regionId);
      const regionToMordor = directedDistance(SIDES.FELLOWSHIP, regionId, "mordor");
      if (candidateToRegion + regionToMordor === routeDistance) {
        score += Math.max(0, 46 - candidateToRegion * 8) * candidate.weight;
      }
      score += Math.max(0, 4 - boardDistance(regionId, candidate.regionId)) * 4 * candidate.weight;
      if (FRODO_FINAL_APPROACHES.has(regionId)) score += 12 * candidate.weight;
    }
    score -= dangerAt(game, regionId, SIDES.FELLOWSHIP) * 2.5;
    heatmap.set(regionId, score);
  }
}

function applySauronGoalHeatmap(game, heatmap, knowledge, plan) {
  const weights = planWeights(plan);
  const candidates = likelyFrodoLocations(game, knowledge);
  for (const regionId of heatmap.keys()) {
    let score = progressScore(SIDES.SAURON, regionId) * 2.5 * weights.shire;
    if (regionId === "shire") score += (32 + piecesAt(game, "shire", SIDES.SAURON).length * 18) * weights.shire;
    if (FRODO_CHOKEPOINTS.has(regionId)) score += 18 * weights.block;
    if (FRODO_FINAL_APPROACHES.has(regionId)) score += 26 * weights.block;

    for (const candidate of candidates) {
      const distanceToCandidate = directedDistance(SIDES.SAURON, regionId, candidate.regionId);
      score += Math.max(0, 7 - distanceToCandidate) * 9 * candidate.weight * weights.hunt;
      if (regionId === candidate.regionId) score += (candidate.known ? 100 : 46) * candidate.weight * weights.hunt;
      if (candidateThreatExitRegions(game, candidate.regionId).includes(regionId)) {
        score += (hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax") ? 118 : 70) * candidate.weight * weights.block;
      }
      if (FRODO_CHOKEPOINTS.has(regionId)) {
        score += Math.max(0, 3 - boardDistance(regionId, candidate.regionId)) * 16 * candidate.weight * weights.block;
      }
    }
    heatmap.set(regionId, score);
  }
}

function candidateThreatExitRegions(game, regionId) {
  if (FRODO_FINAL_APPROACHES.has(regionId)) return [regionId];
  if (!hasAvailableSpecial(game, SIDES.FELLOWSHIP, "shadowfax")) return [];
  return FRODO_SHADOWFAX_LAUNCHES[regionId] || [];
}

function heatmapControlScore(game, side, heatmap, knowledge) {
  const hiddenFrodo = side === SIDES.SAURON && !knownFrodoLocation(game, knowledge);
  return game.pieces
    .filter((piece) => piece.side === side && piece.alive && piece.location)
    .reduce((sum, piece) => {
      let role = piece.id === "frodo" ? 1.3 : ["sam", "gandalf", "aragorn", "warg", "orcs", "blackrider", "flyingnazgul"].includes(piece.id) ? 1.1 : 1;
      if (hiddenFrodo && ["blackrider", "flyingnazgul"].includes(piece.id)) role *= 0.45;
      return sum + (heatmap.get(piece.location) || 0) * role;
    }, 0);
}

function goalHeatmapMoveScore(game, side, piece, action, knowledge, plan) {
  if (action.type !== "move" || !piece.location) return 0;
  const heatmap = goalHeatmap(game, side, knowledge, plan);
  const fromHeat = heatmap.get(piece.location) || 0;
  const toHeat = heatmap.get(action.to) || 0;
  const delta = toHeat - fromHeat * 0.35;
  if (side === SIDES.FELLOWSHIP) {
    if (piece.id === "frodo") return delta * 0.55;
    if (["sam", "gandalf", "aragorn"].includes(piece.id)) return delta * 0.24;
    return delta * 0.14;
  }
  let role = {
    warg: 0.58,
    orcs: 0.56,
    blackrider: 0.52,
    flyingnazgul: 0.5,
    witchking: 0.46,
    shelob: 0.44,
    balrog: 0.42,
    saruman: 0.38
  }[piece.id] || 0.34;
  if (!knownFrodoLocation(game, knowledge) && ["blackrider", "flyingnazgul"].includes(piece.id)) role *= 0.35;
  return delta * role;
}

function directedDistance(side, from, to) {
  if (from === to) return 0;
  if (!REGIONS[from] || !REGIONS[to]) return 99;
  const edges = MOVEMENT_EDGES[side] || {};
  const queue = [{ regionId: from, distance: 0 }];
  const seen = new Set([from]);
  for (let i = 0; i < queue.length; i += 1) {
    const current = queue[i];
    for (const next of edges[current.regionId] || []) {
      if (seen.has(next)) continue;
      if (next === to) return current.distance + 1;
      seen.add(next);
      queue.push({ regionId: next, distance: current.distance + 1 });
    }
  }
  return 99;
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
  if (piece.id === "warg") {
    score += wargStrategicConservationScore(game, action, targetEnemies, knowledge, weights);
  }
  if (piece.id === "orcs" && targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "gimli")) {
    score -= 110;
  }
  if (piece.id === "orcs" && targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && enemy.id === "gandalf")) {
    score += 175 * weights.hunt;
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

function wargStrategicConservationScore(game, action, targetEnemies, knowledge, weights) {
  const frodoCandidates = likelyFrodoLocations(game, knowledge);
  const suspicion = frodoCandidates
    .filter((candidate) => candidate.regionId === action.to)
    .reduce((sum, candidate) => sum + candidate.weight, 0);
  let score = 0;
  if (suspicion >= 0.45) score += 95 * suspicion * weights.hunt;
  const knownFrodo = targetEnemies.some((enemy) => enemy.id === "frodo" && pieceKnownTo(SIDES.SAURON, enemy, knowledge));
  if (knownFrodo) score += 220 * weights.hunt;
  if (targetEnemies.length && !knownFrodo && suspicion < 0.35) {
    score -= 120 * weights.risk;
    if (targetEnemies.some((enemy) => pieceKnownTo(SIDES.SAURON, enemy, knowledge) && ["gandalf", "aragorn", "boromir", "sam"].includes(enemy.id))) {
      score -= 80 * weights.risk;
    }
  }
  if (!targetEnemies.length && frodoCandidates.length) {
    const nearest = Math.min(...frodoCandidates.map((candidate) => boardDistance(action.to, candidate.regionId)));
    if (nearest > 2.5 && !FRODO_CHOKEPOINTS.has(action.to)) score -= 35 * weights.hunt;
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
  score += darkMordorFrodoTrapScore(game, piece, action, knowledge, plan) * 0.65;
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

function darkMordorFrodoTrapScore(game, piece, action, knowledge, plan) {
  if (!piece?.location || action.cardId !== "darkmordor") return 0;
  const weights = planWeights(plan);
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (frodo?.alive && frodo.location) {
    return knownFrodoDarkMordorTrapScore(game, action, frodo, weights);
  }

  return likelyFrodoLocations(game, knowledge).reduce((sum, candidate) => {
    const fakeFrodo = { side: SIDES.FELLOWSHIP, location: candidate.regionId };
    const sideRetreat = sidewaysDestinations(fakeFrodo).includes(action.to);
    const sprintBlock = candidateThreatExitRegions(game, candidate.regionId).includes(action.to);
    const laneScore = (sideRetreat ? 34 : 0) + (sprintBlock ? 24 : 0);
    return sum + laneScore * candidate.weight * weights.block;
  }, 0);
}

function knownFrodoDarkMordorTrapScore(game, action, frodo, weights) {
  const retreatBefore = frodoRetreatLaneState(game, frodo, null);
  const retreatAfter = frodoRetreatLaneState(game, frodo, action.to);
  const sprintLanes = frodoThreatExitRegions(game, frodo).filter((regionId) => regionId !== frodo.location);
  const blocksSideRetreat = retreatBefore.lanes.includes(action.to);
  const blocksSprint = sprintLanes.includes(action.to);
  let score = 0;

  if (blocksSideRetreat) score += 70 * weights.block;
  if (blocksSprint) score += 54 * weights.block;
  if (retreatAfter.open < retreatBefore.open) score += (retreatBefore.open - retreatAfter.open) * 58 * weights.block;
  if (retreatBefore.open > 0 && retreatAfter.open === 0) score += 135 * weights.block;

  const followupAttackers = darkMordorFollowupAttackers(game, action, frodo.location);
  if (followupAttackers.length) {
    const bestHunter = Math.max(...followupAttackers.map((attacker) => frodoHunterThreat(attacker.id)));
    score += (95 + bestHunter) * weights.hunt;
    if (followupAttackers.some((attacker) => attacker.id === "warg")) score += 80 * weights.hunt;
    if (retreatBefore.open > 0 && retreatAfter.open === 0) score += 165 * weights.hunt;
    if (blocksSideRetreat && retreatAfter.open <= 1) score += 55 * weights.block;
  } else if (!blocksSprint) {
    score *= 0.55;
  }

  return score;
}

function darkMordorSealsKnownFrodoTrap(game, action, knowledge) {
  const frodo = getKnownPiece(game, "frodo", knowledge);
  if (!frodo?.alive || !frodo.location) return false;
  const retreatBefore = frodoRetreatLaneState(game, frodo, null);
  const retreatAfter = frodoRetreatLaneState(game, frodo, action.to);
  return retreatBefore.open > 0 &&
    retreatAfter.open === 0 &&
    darkMordorFollowupAttackers(game, action, frodo.location).length > 0;
}

function frodoRetreatLaneState(game, frodo, blockedByAction) {
  const lanes = sidewaysDestinations(frodo);
  const open = lanes.filter((regionId) =>
    regionId !== blockedByAction &&
    canCardRetreatTo(game, frodo, regionId, false)
  ).length;
  return { lanes, open };
}

function darkMordorFollowupAttackers(game, action, frodoLocation) {
  const simulated = simulateAction(game, SIDES.SAURON, action);
  if (!simulated.ok) return [];
  return legalActions(simulated.game, SIDES.SAURON)
    .filter((candidate) => candidate.type === "move" && candidate.to === frodoLocation)
    .map((candidate) => getPiece(simulated.game, candidate.pieceId))
    .filter(Boolean);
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
  if (piece.id === "orcs" && enemies.some((enemy) => visibleOrKnown(enemy, SIDES.SAURON, knowledge, "gandalf"))) return 58;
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
  if (side === SIDES.FELLOWSHIP && best.type === "move" && candidate.type === "move") {
    if (candidate.pieceId === "frodo" && best.pieceId === "frodo" && REGIONS[candidate.to]?.mountain && !REGIONS[best.to]?.mountain) return true;
    return false;
  }
  if (side !== SIDES.SAURON || best.type !== "move" || candidate.type !== "move") return false;
  if (isCriticalAction(game, side, best) && !isCriticalAction(game, side, candidate)) return true;
  const bestEnemies = piecesAt(game, best.to, SIDES.FELLOWSHIP);
  const candidateEnemies = piecesAt(game, candidate.to, SIDES.FELLOWSHIP);
  return bestEnemies.some((piece) => piece.id === "frodo" && pieceKnownByRules(piece)) &&
    !candidateEnemies.some((piece) => piece.id === "frodo" && pieceKnownByRules(piece));
}

function aiPhase(game) {
  if (game.status === "setup") return "setup";
  if (game.battle) return `battle:${game.battle.phase}`;
  if (game.status === "game_over") return "game_over";
  return "strategic";
}

function strategicNotes(game, side, action, knowledge) {
  const notes = [];
  if (action.type === "move") {
    const piece = getPiece(game, action.pieceId);
    if (piece?.id === "frodo") notes.push("frodo route");
    if (side === SIDES.SAURON && frodoSuspicionAt(game, action.to, knowledge) > 0) notes.push("hunt frodo");
    if (side === SIDES.SAURON && FRODO_CHOKEPOINTS.has(action.to)) notes.push("blocks chokepoint");
    if (piece && goalHeatmapMoveScore(game, side, piece, action, knowledge, strategyContext(game, side)) > 8) notes.push("goal heatmap");
    if (action.to === "shire") notes.push("shire pressure");
    if (piecesAt(game, action.to, enemyOf(side)).length) notes.push("attacks enemy");
    if (isCriticalAction(game, side, action)) notes.push("critical objective");
  }
  if (action.type === "useSpecial") {
    notes.push(`special ${action.cardId}`);
    if (["palantir", "crebain"].includes(action.cardId)) notes.push("information gain");
    if (["shadowfax", "darkmordor"].includes(action.cardId)) notes.push("tempo move");
    if (["gandalfwhite", "recall"].includes(action.cardId)) notes.push("piece recovery");
    if (action.cardId === "kingrevealed") notes.push("force enemy move");
  }
  return notes;
}

function battleNotes(game, side, action) {
  const notes = [];
  if (action.type === "playCard") {
    const card = game.hands[side].find((item) => item.id === action.cardId);
    notes.push(card?.kind === "number" ? "number card" : "text card");
    if (card?.kind === "number" && card.value >= 5) notes.push("high card commitment");
    if (card?.id?.endsWith("magic")) notes.push("magic replacement option");
  }
  if (action.type === "chooseBattleTarget") notes.push(action.target?.type === "hidden" ? "hidden target risk" : "known target");
  if (["retreat", "cardRetreat", "useSpecial"].includes(action.type)) notes.push("retreat option");
  if (action.type === "sarumanNoCards") notes.push("saruman conserves cards");
  if (action.type === "sarumanUseCards") notes.push("saruman uses cards");
  if (action.type === "replaceWithSam" || action.type === "revealFrodoForSam") notes.push("sam protects frodo");
  if (action.type?.startsWith("decline")) notes.push("decline optional ability");
  return notes;
}

function actionEquals(a, b) {
  return actionKey(a) === actionKey(b);
}

function actionKey(action) {
  return JSON.stringify(action || null);
}

function roundScore(value) {
  if (!Number.isFinite(value)) return value;
  return Math.round(value * 100) / 100;
}

function searchConfig(options = {}) {
  const base = SEARCH_CONFIGS[options.difficulty];
  if (!base) return null;
  const maxThinkMs = options.maxThinkMs ?? base.maxThinkMs;
  const deadline = options.noTimeLimit ? Infinity : nowMs() + maxThinkMs;
  return {
    ...base,
    difficulty: options.difficulty,
    maxThinkMs,
    deadline
  };
}

function searchExpired(search) {
  return Number.isFinite(search?.deadline) && nowMs() >= search.deadline;
}

function nowMs() {
  return globalThis.performance?.now ? globalThis.performance.now() : Date.now();
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}
