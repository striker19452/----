import { applyAction, createGame, legalActions, SIDES } from "../public/game.mjs";
import { chooseAiAction } from "../public/ai.mjs";

const DEFAULTS = {
  games: 12,
  difficulty: "normal",
  maxActions: 650,
  seed: "ai-selfplay",
  maxMs: 0
};

const options = parseArgs(process.argv.slice(2));
if (options.maxMs) options.deadlineMs = nowMs() + options.maxMs;
const summary = options.suite ? runSelfPlaySuite(options) : runSelfPlay(options);

if (options.json) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  printSummary(summary);
}

function runSelfPlay(options) {
  const totals = {
    games: options.games,
    difficulty: options.difficulty,
    seed: options.seed,
    maxActions: options.maxActions,
    completed: 0,
    unfinished: 0,
    wins: { [SIDES.FELLOWSHIP]: 0, [SIDES.SAURON]: 0 },
    reasons: {},
    actionCount: 0,
    playingActionCount: 0,
    decisionMs: 0,
    decisionTimes: [],
    maxDecisionMs: 0,
    skipped: 0,
    specialUses: {},
    combatCards: { [SIDES.FELLOWSHIP]: 0, [SIDES.SAURON]: 0 },
    frodoDeaths: 0,
    frodoMordorWins: 0,
    shireWins: 0,
    samDeaths: 0,
    samDeathLocations: {},
    frodoDeathLocations: {},
    frodoFirstExitActions: [],
    failures: []
  };

  for (let i = 0; i < options.games; i += 1) {
    if (timeLimitReached(options)) {
      totals.skipped = options.games - i;
      totals.failures.push({ game: i, reason: "time limit reached", skipped: totals.skipped });
      break;
    }
    const result = withSeed(`${options.seed}:${i}`, () => playGame(i, options));
    totals.actionCount += result.actions;
    totals.playingActionCount += result.playingActions;
    totals.decisionMs += result.decisionMs;
    totals.decisionTimes.push(...result.decisionTimes);
    totals.maxDecisionMs = Math.max(totals.maxDecisionMs, result.maxDecisionMs);
    mergeCounts(totals.specialUses, result.specialUses);
    mergeCounts(totals.combatCards, result.combatCards);

    if (result.failure) {
      totals.unfinished += 1;
      totals.failures.push(result.failure);
      continue;
    }

    totals.completed += 1;
    totals.wins[result.winner] += 1;
    totals.reasons[result.reason] = (totals.reasons[result.reason] || 0) + 1;
    if (result.reason === "Frodo reached Mordor.") totals.frodoMordorWins += 1;
    if (result.reason === "Three Sauron characters reached the Shire.") totals.shireWins += 1;
    if (result.frodoDead) totals.frodoDeaths += 1;
    if (result.samDead) totals.samDeaths += 1;
    if (result.samDeathLocation) totals.samDeathLocations[result.samDeathLocation] = (totals.samDeathLocations[result.samDeathLocation] || 0) + 1;
    if (result.frodoDeathLocation) totals.frodoDeathLocations[result.frodoDeathLocation] = (totals.frodoDeathLocations[result.frodoDeathLocation] || 0) + 1;
    if (result.frodoFirstExitAction) totals.frodoFirstExitActions.push(result.frodoFirstExitAction);
  }

  const attempted = Math.max(1, totals.completed + totals.unfinished);
  totals.averageActions = round(totals.actionCount / attempted);
  totals.averagePlayingActions = round(totals.playingActionCount / attempted);
  totals.averageDecisionMs = round(totals.decisionMs / Math.max(1, totals.actionCount));
  totals.maxDecisionMs = round(totals.maxDecisionMs);
  totals.p95DecisionMs = round(percentile(totals.decisionTimes, 0.95));
  totals.averageFrodoExitAction = totals.frodoFirstExitActions.length
    ? round(totals.frodoFirstExitActions.reduce((sum, action) => sum + action, 0) / totals.frodoFirstExitActions.length)
    : null;
  return totals;
}

function runSelfPlaySuite(options) {
  const difficulties = options.suite.split(",").map((item) => item.trim()).filter(Boolean);
  const summaries = difficulties.map((difficulty) => runSelfPlay({ ...options, difficulty, suite: "" }));
  return {
    suite: difficulties,
    gamesPerDifficulty: options.games,
    seed: options.seed,
    maxActions: options.maxActions,
    maxMs: options.maxMs,
    summaries
  };
}

function playGame(index, options) {
  const game = createGame();
  game.id = `${options.seed}-${index}`;
  const result = {
    actions: 0,
    playingActions: 0,
    decisionMs: 0,
    decisionTimes: [],
    maxDecisionMs: 0,
    specialUses: {},
    combatCards: { [SIDES.FELLOWSHIP]: 0, [SIDES.SAURON]: 0 },
    frodoFirstExitAction: null,
    frodoDeathLocation: null,
    samDeathLocation: null,
    failure: null
  };

  while (game.status !== "game_over" && result.actions < options.maxActions) {
    if (timeLimitReached(options)) {
      result.failure = { game: index, reason: "time limit reached", actions: result.actions };
      break;
    }
    const side = actorSide(game);
    if (!side) {
      result.failure = { game: index, reason: "no actor", status: game.status, phase: game.battle?.phase || null };
      break;
    }

    const started = nowMs();
    const action = chooseAiAction(game, side, { difficulty: options.difficulty, deterministic: true });
    const elapsed = nowMs() - started;
    result.decisionMs += elapsed;
    result.decisionTimes.push(elapsed);
    result.maxDecisionMs = Math.max(result.maxDecisionMs, elapsed);
    if (!action) {
      result.failure = { game: index, reason: "ai returned no action", side, status: game.status, phase: game.battle?.phase || null };
      break;
    }

    const applied = applyAction(game, side, action);
    if (!applied.ok) {
      result.failure = { game: index, reason: applied.error, side, action, status: game.status, phase: game.battle?.phase || null };
      break;
    }

    result.actions += 1;
    if (game.status !== "setup") result.playingActions += 1;
    recordAction(result, side, action);
    recordPositionMilestones(result, game);
  }

  if (!result.failure && game.status !== "game_over") {
    result.failure = { game: index, reason: "max actions reached", actions: result.actions };
  }

  return {
    ...result,
    winner: game.winner || null,
    reason: game.reason || "unfinished",
    frodoDead: game.pieces.find((piece) => piece.id === "frodo")?.alive === false,
    samDead: game.pieces.find((piece) => piece.id === "sam")?.alive === false,
    samDeathLocation: result.samDeathLocation
  };
}

function actorSide(game) {
  if (game.status === "setup") {
    if (!game.setup[SIDES.FELLOWSHIP].ready) return SIDES.FELLOWSHIP;
    if (!game.setup[SIDES.SAURON].ready) return SIDES.SAURON;
    return null;
  }
  if (game.battle) {
    if (legalActions(game, SIDES.FELLOWSHIP).length) return SIDES.FELLOWSHIP;
    if (legalActions(game, SIDES.SAURON).length) return SIDES.SAURON;
    return null;
  }
  return game.turn;
}

function recordAction(result, side, action) {
  if (action.type === "useSpecial") {
    result.specialUses[action.cardId] = (result.specialUses[action.cardId] || 0) + 1;
  }
  if (action.type === "playCard") {
    result.combatCards[side] += 1;
  }
}

function recordPositionMilestones(result, game) {
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  if (frodo?.alive && frodo.location && frodo.location !== "shire" && !result.frodoFirstExitAction) {
    result.frodoFirstExitAction = result.playingActions;
  }
  if (frodo && !frodo.alive && !result.frodoDeathLocation) {
    const defeat = [...(game.lastEvents || [])].reverse().find((event) => event.type === "defeat" && event.piece?.id === "frodo");
    result.frodoDeathLocation = defeat?.locationBeforeDefeat || frodo.location || "unknown";
  }
  const sam = game.pieces.find((piece) => piece.id === "sam");
  if (sam && !sam.alive && !result.samDeathLocation) {
    const defeat = [...(game.lastEvents || [])].reverse().find((event) => event.type === "defeat" && event.piece?.id === "sam");
    result.samDeathLocation = defeat?.locationBeforeDefeat || sam.location || "unknown";
  }
}

function parseArgs(args) {
  const parsed = { ...DEFAULTS };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--json") {
      parsed.json = true;
      continue;
    }
    const pair = arg.match(/^--([^=]+)$/);
    const match = arg.match(/^--([^=]+)=(.+)$/) || (pair && args[i + 1] && !args[i + 1].startsWith("--")
      ? [arg, pair[1], args[++i]]
      : null);
    if (!match) continue;
    const [, key, value] = match;
    if (key === "games") parsed.games = Math.max(1, Number(value) || DEFAULTS.games);
    if (key === "difficulty") parsed.difficulty = value;
    if (key === "suite") parsed.suite = value;
    if (key === "max-actions") parsed.maxActions = Math.max(1, Number(value) || DEFAULTS.maxActions);
    if (key === "seed") parsed.seed = value;
    if (key === "max-ms") parsed.maxMs = Math.max(0, Number(value) || DEFAULTS.maxMs);
  }
  return parsed;
}

function withSeed(seed, fn) {
  const random = Math.random;
  Math.random = seededRandom(stableHash(seed));
  try {
    return fn();
  } finally {
    Math.random = random;
  }
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6D2B79F5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stableHash(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function mergeCounts(target, source) {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] || 0) + value;
  }
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function percentile(values, ratio) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1));
  return sorted[index];
}

function nowMs() {
  return globalThis.performance?.now ? globalThis.performance.now() : Date.now();
}

function timeLimitReached(options) {
  return Boolean(options.deadlineMs && nowMs() >= options.deadlineMs);
}

function printSummary(summary) {
  if (summary.suite) {
    printSuiteSummary(summary);
    return;
  }
  console.log(`AI self-play: ${summary.games} games, ${summary.difficulty}, seed=${summary.seed}`);
  console.log(`completed: ${summary.completed}, unfinished: ${summary.unfinished}`);
  if (summary.skipped) console.log(`skipped by time limit: ${summary.skipped}`);
  console.log(`wins: Fellowship ${summary.wins[SIDES.FELLOWSHIP]}, Sauron ${summary.wins[SIDES.SAURON]}`);
  console.log(`average actions: ${summary.averageActions}, playing actions: ${summary.averagePlayingActions}`);
  console.log(`decision time: avg ${summary.averageDecisionMs}ms, p95 ${summary.p95DecisionMs}ms, max ${summary.maxDecisionMs}ms`);
  console.log(`frodo mordor wins: ${summary.frodoMordorWins}, frodo deaths: ${summary.frodoDeaths}, shire wins: ${summary.shireWins}`);
  console.log(`sam deaths: ${summary.samDeaths}, avg frodo exit action: ${summary.averageFrodoExitAction ?? "none"}, frodo death locations: ${formatCounts(summary.frodoDeathLocations)}, sam death locations: ${formatCounts(summary.samDeathLocations)}`);
  console.log(`special uses: ${formatCounts(summary.specialUses)}`);
  console.log(`combat cards: ${formatCounts(summary.combatCards)}`);
  console.log(`reasons: ${formatCounts(summary.reasons)}`);
  if (summary.failures.length) console.log(`failures: ${JSON.stringify(summary.failures, null, 2)}`);
}

function printSuiteSummary(suite) {
  console.log(`AI self-play suite: ${suite.suite.join(", ")}; games=${suite.gamesPerDifficulty}; seed=${suite.seed}${suite.maxMs ? `; maxMs=${suite.maxMs}` : ""}`);
  for (const summary of suite.summaries) {
    const total = Math.max(1, summary.completed);
    const fellowshipRate = round(summary.wins[SIDES.FELLOWSHIP] / total * 100);
    const sauronRate = round(summary.wins[SIDES.SAURON] / total * 100);
    console.log([
      `${summary.difficulty}:`,
      `Fellowship ${summary.wins[SIDES.FELLOWSHIP]}/${total} (${fellowshipRate}%)`,
      `Sauron ${summary.wins[SIDES.SAURON]}/${total} (${sauronRate}%)`,
      `avgActions ${summary.averageActions}`,
      `avgMs ${summary.averageDecisionMs}`,
      `p95Ms ${summary.p95DecisionMs}`,
      `maxMs ${summary.maxDecisionMs}`,
      `FrodoDeaths ${summary.frodoDeaths}`,
      `SamDeaths ${summary.samDeaths}`,
      `SamDeathLoc ${formatCounts(summary.samDeathLocations)}`,
      `Mordor ${summary.frodoMordorWins}`,
      `FrodoExit ${summary.averageFrodoExitAction ?? "none"}`,
      `unfinished ${summary.unfinished}`,
      `skipped ${summary.skipped}`
    ].join(" | "));
    if (summary.failures.length) {
      console.log(`  failures: ${JSON.stringify(summary.failures)}`);
    }
  }
}

function formatCounts(counts) {
  const entries = Object.entries(counts).filter(([, value]) => value);
  return entries.length ? entries.map(([key, value]) => `${key}=${value}`).join(", ") : "none";
}
