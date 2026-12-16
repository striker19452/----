import assert from "node:assert/strict";
import {
  createGame,
  getPrivateView,
  applyAction,
  legalActions,
  SIDES,
  REGIONS
} from "../public/game.mjs";
import { chooseAiAction } from "../public/ai.mjs";

function forceBattleGame() {
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    if (piece.side === SIDES.FELLOWSHIP) piece.location = "shire";
    if (piece.side === SIDES.SAURON) piece.location = "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  orcs.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  return game;
}

{
  const game = createGame({ skipSetup: true });
  assert.equal(game.pieces.length, 18);
  assert.equal(game.hands.fellowship.length, 9);
  assert.equal(game.hands.sauron.length, 9);
  assert.equal(game.status, "playing");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "dagorlad" }).ok, true);
  assert.deepEqual(game.lastAction, {
    id: 1,
    type: "pieceMoved",
    kind: "move",
    side: SIDES.SAURON,
    pieceId: "warg",
    from: "mordor",
    to: "dagorlad",
    path: ["mordor", "dagorlad"]
  });
  assert.deepEqual(getPrivateView(game, SIDES.FELLOWSHIP).lastAction.path, ["mordor", "dagorlad"]);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "blackrider").location = "mordor";
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "shire" }).ok, true);
  assert.equal(game.lastAction.pieceId, "blackrider");
  assert.deepEqual(game.lastAction.path, ["mordor", "dagorlad", "mirkwood", "mistyMountains", "rhudaur", "arthedain", "shire"]);
}

{
  const game = createGame();
  assert.equal(game.status, "setup");
  assert.equal(game.turn, SIDES.FELLOWSHIP);
  const view = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(view.hand.length, 0);
  assert.equal(view.setup.own.ready, false);
  assert.equal(view.pieces.find((piece) => piece.side === SIDES.SAURON).location, null);
}

{
  const game = createGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "setSpecialSelection", cards: ["shadowfax", "gwaihir"] }).ok, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).specials.fellowship.selected.some((card) => card.id === "gwaihir"), true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "randomizeSetupPieces" }).ok, true);
  const before = [...game.setup.fellowship.specialSelection];
  assert.deepEqual(before, ["shadowfax", "gwaihir"]);
  assert.equal(Object.keys(game.setup.fellowship.placements).length, 9);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "clearSetupPlacements" }).ok, true);
  assert.deepEqual(game.setup.fellowship.specialSelection, before);
  assert.equal(Object.keys(game.setup.fellowship.placements).length, 0);
}

{
  const game = createGame();
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "placeSetupPiece", pieceId: frodo.id, regionId: "mordor" }).ok, false);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "placeSetupPiece", pieceId: frodo.id, regionId: "shire" }).ok, true);
}

{
  const game = createGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "setSpecialSelection", cards: ["shadowfax", "gwaihir"] }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "setSpecialSelection", cards: ["palantir", "recall"] }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "randomizeSetupPieces" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "randomizeSetupPieces" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "readySetup" }).ok, true);
  assert.equal(game.status, "setup");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "readySetup" }).ok, true);
  assert.equal(game.status, "playing");
  assert.equal(game.turn, SIDES.SAURON);
  assert.equal(game.specials.fellowship.available.includes("gwaihir"), true);
  assert.equal(game.pieces.every((piece) => piece.location), true);
}

{
  const rows = Object.values(REGIONS)
    .sort((a, b) => a.row - b.row || a.col - b.col)
    .reduce((groups, region) => {
      groups[region.row] ||= [];
      groups[region.row].push(region.id);
      return groups;
    }, []);
  assert.deepEqual(rows, [
    ["mordor"],
    ["dagorlad", "gondor"],
    ["mirkwood", "fangorn", "rohan"],
    ["highPass", "mistyMountains", "caradhras", "gapOfRohan"],
    ["rhudaur", "eregion", "enedwaith"],
    ["arthedain", "cardolan"],
    ["shire"]
  ]);
}

{
  const game = createGame({ skipSetup: true });
  const view = getPrivateView(game, SIDES.FELLOWSHIP);
  const hiddenEnemy = view.pieces.find((piece) => piece.side === SIDES.SAURON && piece.alive);
  const visibleFriend = view.pieces.find((piece) => piece.side === SIDES.FELLOWSHIP && piece.alive);
  assert.equal(hiddenEnemy.name, "Hidden");
  assert.equal(hiddenEnemy.hiddenIndex >= 1, true);
  assert.notEqual(visibleFriend.name, "Hidden");
}

{
  const game = createGame({ skipSetup: true });
  const view = getPrivateView(game, SIDES.SAURON);
  let pieceId;
  let to;
  for (const [candidate, destinations] of Object.entries(view.legalMoves)) {
    const quiet = destinations.find((region) => !view.pieces.some((piece) => piece.side === SIDES.FELLOWSHIP && piece.location === region));
    if (quiet) {
      pieceId = candidate;
      to = quiet;
      break;
    }
  }
  const result = applyAction(game, SIDES.SAURON, { type: "move", pieceId, to });
  assert.equal(result.ok, true);
  assert.equal(game.turn, SIDES.FELLOWSHIP);
}

{
  const game = forceBattleGame();
  const result = applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" });
  assert.equal(result.ok, true);
  assert.equal(Boolean(game.battle), true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(game.battle, null);
  assert.ok(game.log.some((line) => line.includes("Revealed")));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  frodo.location = "eregion";
  orcs.location = "fangorn";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(Boolean(game.battle), true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f5" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(Boolean(game.battle), true);
  assert.equal(game.battle.attacker, "frodo");
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f5" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  assert.equal(frodo.revealed, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "gondor";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "mordor" }).ok, true);
  assert.equal(game.status, "game_over");
  assert.equal(game.winner, SIDES.FELLOWSHIP);
  assert.equal(game.battle, null);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "mirkwood";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(frodo.location, "fangorn");
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "rohan" }).ok, true);
  assert.equal(frodo.location, "rohan");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "rohan";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "eregion";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "mistyMountains" }).ok, true);
  frodo.location = "eregion";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "highPass" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  orcs.location = "fangorn";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "mistyMountains" }).ok, true);
  orcs.location = "fangorn";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "highPass" }).ok, false);
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "fsacrifice" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "seye" }).ok, true);
  assert.equal(game.pieces.find((piece) => piece.id === "orcs").alive, true);
  assert.equal(game.pieces.find((piece) => piece.id === "frodo").alive, false);
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "fsacrifice" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "sretreat" }).ok, true);
  assert.equal(game.battle.phase, "cardRetreat");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "cardRetreat", to: game.battle.retreatOptions[0] }).ok, true);
  assert.equal(game.pieces.find((piece) => piece.id === "frodo").alive, true);
  assert.equal(game.pieces.find((piece) => piece.id === "orcs").alive, true);
}

{
  const game = forceBattleGame();
  const s6Index = game.hands.sauron.findIndex((card) => card.id === "s6");
  game.discards.sauron.push(game.hands.sauron.splice(s6Index, 1)[0]);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "smagic" }).ok, true);
  assert.equal(game.battle.phase, "magic");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseMagic", cardId: "s6" }).ok, true);
  assert.equal(game.pieces.find((piece) => piece.id === "frodo").alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) {
    piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  }
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  aragorn.location = "eregion";
  orcs.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "fcloak" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s6" }).ok, true);
  assert.equal(aragorn.alive, true);
  assert.equal(orcs.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  const boromir = game.pieces.find((piece) => piece.id === "boromir");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  boromir.location = "eregion";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "boromir", to: "fangorn" }).ok, true);
  assert.equal(boromir.alive, true);
  assert.equal(warg.alive, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  const gimli = game.pieces.find((piece) => piece.id === "gimli");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  gimli.location = "eregion";
  orcs.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gimli", to: "fangorn" }).ok, true);
  assert.equal(gimli.alive, true);
  assert.equal(orcs.alive, false);
  assert.deepEqual(game.lastEvents.map((event) => event.type), ["move", "battleStart", "reveal", "ability", "defeat"]);
  assert.equal(game.lastEvents.find((event) => event.type === "reveal").pieces.some((piece) => piece.id === "orcs"), true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  const legolas = game.pieces.find((piece) => piece.id === "legolas");
  const flyingNazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  legolas.location = "eregion";
  flyingNazgul.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "legolas", to: "fangorn" }).ok, true);
  assert.equal(legolas.alive, true);
  assert.equal(flyingNazgul.alive, false);
  assert.deepEqual(game.lastEvents.map((event) => event.type), ["move", "battleStart", "reveal", "ability", "defeat"]);
  assert.equal(game.lastEvents.find((event) => event.type === "reveal").pieces.some((piece) => piece.id === "flyingnazgul"), true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  frodo.location = "eregion";
  balrog.location = "caradhras";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(frodo.alive, false);
  assert.equal(balrog.alive, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = piece.side === SIDES.FELLOWSHIP ? "shire" : "mordor";
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  gandalf.location = "eregion";
  shelob.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s6" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(shelob.alive, true);
  assert.equal(shelob.location, "gondor");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  frodo.location = "arthedain";
  nazgul.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "flyingnazgul", to: "arthedain" }).ok, true);
  assert.equal(nazgul.location, "arthedain");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  frodo.location = "arthedain";
  rider.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "arthedain" }).ok, true);
  assert.equal(rider.location, "arthedain");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.ok(game.battle.retreatOptions.includes("rhudaur") || game.battle.retreatOptions.includes("enedwaith"));
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "declineRetreat" }).ok, true);
  assert.equal(frodo.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  merry.location = "eregion";
  merry.revealed = true;
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "hidden" } }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "retreat", to: game.battle.retreatOptions[0] }).ok, true);
  assert.equal(frodo.alive, true);
  assert.equal(Boolean(game.battle), true);
  assert.equal(game.battle.defender, "merry");
  assert.equal(merry.alive, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  frodo.location = "eregion";
  merry.location = "eregion";
  merry.revealed = true;
  shelob.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "shelob", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.deepEqual(game.battle.targetOptions.revealed, ["merry"]);
  assert.equal(game.battle.targetOptions.hidden, 1);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "merry" } }).ok, true);
  assert.equal(game.battle.defender, "merry");
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  frodo.location = "eregion";
  merry.location = "eregion";
  merry.revealed = true;
  shelob.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "shelob", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "hidden" } }).ok, true);
  assert.equal(game.battle.defender, "frodo");
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  frodo.location = "mistyMountains";
  warg.location = "mirkwood";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "mistyMountains" }).ok, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  frodo.location = "eregion";
  sam.location = "eregion";
  sam.revealed = true;
  warg.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "hidden" } }).ok, true);
  assert.equal(game.battle.phase, "cards");
  assert.equal(game.battle.defender, "frodo");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  sam.location = "eregion";
  sam.revealed = true;
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "hidden" } }).ok, true);
  assert.equal(game.battle.phase, "samReplace");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "replaceWithSam" }).ok, true);
  assert.equal(sam.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  sam.location = "eregion";
  sam.revealed = true;
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.deepEqual(
    chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", deterministic: true, noTimeLimit: true }),
    { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "sam" } },
    "Orcs should target revealed Sam instead of hidden Frodo when Frodo can retreat and spend the Orcs first kill"
  );
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  frodo.revealed = true;
  sam.location = "eregion";
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion", target: { type: "revealed", pieceId: "frodo" } }).ok, true);
  assert.equal(game.battle.phase, "samReplace");
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "declineSam" },
    "Frodo should decline Sam replacement against Orcs when he can retreat and spend the Orcs first kill"
  );
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "declineSam" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "retreat", to: game.battle.retreatOptions[0] }).ok, true);
  assert.equal(frodo.alive, true);
  assert.equal(sam.alive, true);
  assert.equal(game.orcsFirstAttackUsed, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "eregion";
  sam.location = "eregion";
  sam.revealed = true;
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion", target: { type: "revealed", pieceId: "sam" } }).ok, true);
  assert.equal(game.battle.phase, "samBoost");
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "declineSamBoost" },
    "Sam should not reveal Frodo for a doomed Orcs first-strike battle"
  );
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  frodo.location = "eregion";
  frodo.revealed = true;
  sam.location = "eregion";
  balrog.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "frodo" } }).ok, true);
  assert.equal(game.battle.phase, "samReplace");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "replaceWithSam" }).ok, true);
  assert.equal(sam.strength, 5);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "sam").strength, 5);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f5" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s4" }).ok, true);
  assert.equal(sam.alive, true);
  assert.equal(balrog.alive, false);
  assert.equal(sam.strength, 2);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  frodo.location = "eregion";
  frodo.revealed = true;
  sam.location = "eregion";
  balrog.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "frodo" } }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "replaceWithSam" }).ok, true);
  assert.equal(sam.strength, 5);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, false);
  assert.equal(balrog.alive, false);
  assert.equal(sam.strength, 2);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const pippin = game.pieces.find((piece) => piece.id === "pippin");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  pippin.location = "eregion";
  warg.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  gandalf.location = "eregion";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  gandalf.location = "eregion";
  shelob.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s6" }).ok, true);
  const fellowshipView = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(fellowshipView.battle.cards.sauron.id, "s6");
  assert.equal(fellowshipView.battle.cards.fellowship, null);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  gandalf.location = "eregion";
  shelob.location = "fangorn";
  const s6Index = game.hands.sauron.findIndex((card) => card.id === "s6");
  game.discards.sauron.push(game.hands.sauron.splice(s6Index, 1)[0]);
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "smagic" }).ok, true);
  assert.equal(game.battle.phase, "magic");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseMagic", cardId: "s6" }).ok, true);
  assert.equal(game.battle.phase, "cards");
  const fellowshipView = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(fellowshipView.battle.cards.sauron.id, "s6");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  sam.location = "eregion";
  frodo.location = "eregion";
  frodo.revealed = true;
  warg.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "hidden" } }).ok, true);
  assert.equal(game.battle.defender, "sam");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, false);
  assert.equal(warg.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  sam.location = "eregion";
  sam.revealed = true;
  frodo.location = "eregion";
  balrog.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "sam" } }).ok, true);
  assert.equal(game.battle.phase, "samBoost");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "revealFrodoForSam" }).ok, true);
  assert.equal(sam.strength, 5);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "sam").strength, 5);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, false);
  assert.equal(balrog.alive, false);
  assert.equal(sam.strength, 2);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  sam.location = "eregion";
  sam.revealed = true;
  frodo.location = "eregion";
  nazgul.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "flyingnazgul", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "targetChoice");
  assert.deepEqual(game.battle.targetOptions.revealed, ["sam"]);
  assert.equal(game.battle.targetOptions.hidden, 1);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "sam" } }).ok, true);
  assert.equal(game.battle.phase, "samBoost");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "revealFrodoForSam" }).ok, true);
  assert.equal(game.battle.samBoosted, true);
  assert.equal(frodo.revealed, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "sam").strength, 5);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, true);
  assert.equal(nazgul.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  sam.location = "eregion";
  sam.revealed = true;
  merry.location = "eregion";
  frodo.location = "shire";
  nazgul.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "flyingnazgul", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "sam" } }).ok, true);
  assert.equal(game.battle.phase, "samBoost");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "revealFrodoForSam" }).ok, false);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "declineSamBoost" }).ok, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "sam").strength, 2);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, false);
  assert.equal(nazgul.alive, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  sam.location = "eregion";
  sam.revealed = true;
  frodo.location = "eregion";
  warg.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "chooseBattleTarget", target: { type: "revealed", pieceId: "sam" } }).ok, true);
  assert.equal(game.battle.phase, "cards");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(sam.alive, false);
  assert.equal(warg.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  frodo.location = "fangorn";
  witchking.location = "mirkwood";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "witchking", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.ok(game.battle.retreatOptions.includes("mirkwood"));
  assert.ok(game.battle.retreatOptions.includes("rohan"));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  frodo.location = "fangorn";
  witchking.location = "mirkwood";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "witchking", to: "fangorn" }).ok, true);
  const retreatActions = legalActions(game, SIDES.FELLOWSHIP).filter((action) => action.type === "retreat");
  assert.ok(retreatActions.length > 0);
  for (const action of retreatActions) {
    const copy = structuredClone(game);
    assert.equal(applyAction(copy, SIDES.FELLOWSHIP, action).ok, true);
  }
}

{
  const originalRandom = Math.random;
  Math.random = () => 0;
  try {
    const game = createGame({ skipSetup: true });
    for (const piece of game.pieces) piece.location = null;
    const frodo = game.pieces.find((piece) => piece.id === "frodo");
    const witchking = game.pieces.find((piece) => piece.id === "witchking");
    frodo.location = "fangorn";
    witchking.location = "gondor";
    game.turn = SIDES.SAURON;
    assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "witchking", to: "fangorn" }).ok, true);
    assert.equal(game.battle.phase, "retreat");
    assert.ok(game.battle.retreatOptions.includes("mirkwood"));
    assert.ok(game.battle.retreatOptions.includes("rohan"));
    assert.equal(game.battle.retreatOptions.includes("gondor"), false);
  } finally {
    Math.random = originalRandom;
  }
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  frodo.location = "fangorn";
  saruman.location = "gondor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.ok(game.battle.retreatOptions.includes("mirkwood"));
  assert.ok(game.battle.retreatOptions.includes("rohan"));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  gandalf.location = "eregion";
  saruman.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "saruman");
  assert.equal(game.hands.sauron.length, 9);
  assert.equal(game.hands.fellowship.length, 9);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "sarumanNoCards" }).ok, true);
  assert.equal(saruman.alive, false);
  assert.equal(gandalf.alive, true);
  assert.equal(game.hands.sauron.length, 9);
  assert.equal(game.hands.fellowship.length, 9);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  gandalf.location = "eregion";
  saruman.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "saruman");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "sarumanUseCards" }).ok, true);
  assert.equal(game.battle.phase, "cards");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, false);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(saruman.alive, false);
  assert.equal(gandalf.alive, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  gandalf.location = "eregion";
  shelob.location = "fangorn";
  orcs.location = "gondor";
  warg.location = "gondor";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s6" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(shelob.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  aragorn.location = "eregion";
  troll.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f5" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s6" }).ok, true);
  assert.equal(troll.alive, false);
  assert.equal(aragorn.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  aragorn.location = "eregion";
  troll.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "sretreat" }).ok, true);
  assert.notEqual(game.battle?.phase, "cardRetreat");
  assert.equal(troll.alive, true);
  assert.equal(aragorn.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  aragorn.location = "eregion";
  troll.location = "fangorn";
  game.discards.sauron.push(game.hands.sauron.find((card) => card.id === "s6"));
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "smagic" }).ok, true);
  assert.notEqual(game.battle?.phase, "magic");
  assert.equal(troll.alive, true);
  assert.equal(aragorn.alive, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  gandalf.location = "eregion";
  troll.location = "fangorn";
  game.discards.sauron.push(game.hands.sauron.find((card) => card.id === "s6"));
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "smagic" }).ok, true);
  assert.notEqual(game.battle?.phase, "magic");
  assert.equal(game.battle?.phase, "cards");
  assert.equal(game.battle.cards.sauron.id, "smagic");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const pippin = game.pieces.find((piece) => piece.id === "pippin");
  const shelob = game.pieces.find((piece) => piece.id === "shelob");
  pippin.location = "eregion";
  shelob.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "pippin", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.ok(game.battle.retreatOptions.length > 0);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  merry.location = "eregion";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "merry", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const legolas = game.pieces.find((piece) => piece.id === "legolas");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  legolas.location = "eregion";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "legolas", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "cards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  aragorn.location = "eregion";
  warg.location = "enedwaith";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "enedwaith" }).ok, true);
  assert.equal(aragorn.location, "enedwaith");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  aragorn.location = "eregion";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "enedwaith" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  aragorn.location = "fangorn";
  saruman.location = "mistyMountains";
  game.turn = SIDES.FELLOWSHIP;
  const view = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(view.legalMoves.aragorn.includes("mistyMountains"), true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "mistyMountains" }).ok, true);
  assert.equal(game.battle.attacker, "aragorn");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  witchking.location = "fangorn";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "witchking", to: "mirkwood" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  frodo.location = "gondor";
  witchking.location = "fangorn";
  game.turn = SIDES.SAURON;
  const view = getPrivateView(game, SIDES.SAURON);
  assert.equal(Boolean(view.legalMoves.witchking?.includes("gondor")), false);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "witchking", to: "gondor" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  frodo.location = "arthedain";
  sam.location = "arthedain";
  nazgul.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "flyingnazgul", to: "arthedain" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  frodo.location = "arthedain";
  sam.location = "dagorlad";
  merry.location = "gondor";
  rider.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "arthedain" }).ok, false);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  frodo.location = "shire";
  rider.location = "highPass";
  game.turn = SIDES.SAURON;
  const view = getPrivateView(game, SIDES.SAURON);
  assert.equal(view.legalMoves.blackrider.includes("shire"), true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "shire" }).ok, true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  frodo.location = "shire";
  rider.location = "gapOfRohan";
  game.turn = SIDES.SAURON;
  const view = getPrivateView(game, SIDES.SAURON);
  assert.equal(view.legalMoves.blackrider.includes("shire"), true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "shire" }).ok, true);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  aragorn.location = "shire";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "useSpecial", cardId: "shadowfax", pieceId: "aragorn", to: "arthedain" }).ok, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).specials.fellowship.used.some((card) => card.id === "shadowfax"), true);
  assert.equal(aragorn.location, "arthedain");
  assert.equal(Boolean(game.pendingNormalMove), true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "rhudaur" }).ok, true);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "gondor";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "useSpecial", cardId: "shadowfax", pieceId: "frodo", to: "mordor" }).ok, true);
  assert.equal(game.status, "game_over");
  assert.equal(game.winner, SIDES.FELLOWSHIP);
  assert.equal(game.pendingNormalMove, null);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gandalfwhite", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  gandalf.alive = false;
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "useSpecial", cardId: "gandalfwhite" }).ok, true);
  assert.equal(gandalf.alive, true);
  assert.equal(gandalf.location, "fangorn");
  assert.equal(game.turn, SIDES.SAURON);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["kingrevealed", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  aragorn.location = "shire";
  orcs.location = "mordor";
  warg.location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const view = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(view.pieces.find((piece) => piece.id === "orcs").name, "Hidden");
  assert.equal(view.specialTargets.kingrevealed.find((target) => target.pieceId === "orcs").name, undefined);
  assert.match(view.specialTargets.kingrevealed.find((target) => target.pieceId === "orcs").label, /^Mordor #[12]$/);
  assert.equal(view.specialTargets.kingrevealed.find((target) => target.pieceId === "orcs").index >= 1, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "useSpecial", cardId: "kingrevealed", pieceId: "orcs" }).ok, true);
  assert.equal(aragorn.revealed, true);
  assert.equal(aragorn.revealedUntilTurnEnd, SIDES.SAURON);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "aragorn").name, "Aragorn");
  assert.equal(game.turn, SIDES.SAURON);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "dagorlad" }).ok, false);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "dagorlad" }).ok, true);
  assert.equal(aragorn.revealed, false);
  assert.equal(aragorn.revealedUntilTurnEnd, null);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "aragorn").name, "Hidden");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["darkmordor", "palantir"] } });
  for (const piece of game.pieces) piece.location = null;
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  balrog.location = "mordor";
  orcs.location = "mordor";
  warg.location = "mordor";
  game.turn = SIDES.SAURON;
  const random = Math.random;
  Math.random = () => 0;
  try {
    assert.equal(applyAction(game, SIDES.SAURON, { type: "useSpecial", cardId: "darkmordor", pieceId: "orcs", to: "dagorlad" }).ok, true);
  } finally {
    Math.random = random;
  }
  const hiddenIndexes = getPrivateView(game, SIDES.FELLOWSHIP).pieces
    .filter((piece) => piece.location === "mordor" && piece.side === SIDES.SAURON)
    .map((piece) => piece.hiddenIndex)
    .sort((a, b) => a - b);
  assert.deepEqual(hiddenIndexes, [1, 2]);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  frodo.location = "fangorn";
  saruman.location = "gondor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "useSpecial", cardId: "gwaihir", to: "rohan" }).ok, true);
  assert.equal(frodo.location, "rohan");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  frodo.location = "fangorn";
  saruman.location = "gondor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.deepEqual(action, { type: "declineGwaihir" }, "Frodo should preserve Gwaihir when his own retreat ability gives a clean escape");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const boromir = game.pieces.find((piece) => piece.id === "boromir");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  boromir.location = "eregion";
  nazgul.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "flyingnazgul", to: "eregion" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.deepEqual(chooseAiAction(game, SIDES.FELLOWSHIP), { type: "declineGwaihir" });
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  gandalf.location = "eregion";
  balrog.location = "caradhras";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "caradhras" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.deepEqual(chooseAiAction(game, SIDES.FELLOWSHIP), { type: "declineGwaihir" });
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  frodo.location = "fangorn";
  saruman.location = "gondor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.ok(game.battle.retreatOptions.includes("mirkwood"));
  assert.ok(game.battle.retreatOptions.includes("rohan"));
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  frodo.location = "fangorn";
  saruman.location = "gondor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.equal(game.battle.retreatOptions.includes("eregion"), false);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gwaihir", "shadowfax"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const pippin = game.pieces.find((piece) => piece.id === "pippin");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  pippin.location = "eregion";
  saruman.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "pippin", to: "fangorn" }).ok, true);
  assert.equal(game.battle.phase, "gwaihir");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "declineGwaihir" }).ok, true);
  assert.equal(game.battle.phase, "retreat");
  assert.ok(game.battle.retreatOptions.length > 0);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["palantir", "recall"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  frodo.location = "fangorn";
  orcs.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "useSpecial", cardId: "palantir", regionId: "fangorn" }).ok, true);
  assert.equal(frodo.revealed, true);
  assert.equal(getPrivateView(game, SIDES.FELLOWSHIP).pieces.find((piece) => piece.id === "frodo").illuminated, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "frodo").illuminated, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "dagorlad" }).ok, true);
  assert.equal(frodo.revealed, false);
  assert.equal(getPrivateView(game, SIDES.FELLOWSHIP).pieces.find((piece) => piece.id === "frodo").illuminated, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "frodo").illuminated, false);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "frodo").name, "Hidden");
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "gondor" }).ok, true);
  assert.equal(getPrivateView(game, SIDES.FELLOWSHIP).pieces.find((piece) => piece.id === "frodo").illuminated, false);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["recall", "palantir"] } });
  for (const piece of game.pieces) piece.location = null;
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  orcs.location = "fangorn";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "useSpecial", cardId: "recall", pieceId: "orcs" }).ok, true);
  assert.equal(orcs.location, "mordor");
  assert.equal(game.turn, SIDES.FELLOWSHIP);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["darkmordor", "palantir"] } });
  for (const piece of game.pieces) piece.location = null;
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  orcs.location = "mordor";
  warg.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "useSpecial", cardId: "darkmordor", pieceId: "orcs", to: "dagorlad" }).ok, true);
  assert.equal(orcs.location, "dagorlad");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "mirkwood" }).ok, false);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "gondor" }).ok, true);
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gandalfwhite"], sauron: ["crebain", "palantir"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "shire";
  game.turn = SIDES.SAURON;
  const view = getPrivateView(game, SIDES.SAURON);
  assert.equal(view.pieces.find((piece) => piece.id === "frodo").name, "Hidden");
  assert.equal(view.specialTargets.crebain.find((target) => target.pieceId === "frodo").name, undefined);
  assert.equal(view.specialTargets.crebain.find((target) => target.pieceId === "frodo").label, "Shire #1");
  assert.equal(applyAction(game, SIDES.SAURON, { type: "useSpecial", cardId: "crebain", pieceId: "frodo" }).ok, true);
  assert.equal(frodo.permanentReveal, true);
  assert.equal(frodo.revealed, true);
  assert.equal(getPrivateView(game, SIDES.FELLOWSHIP).pieces.find((piece) => piece.id === "frodo").crebainMarked, true);
  assert.equal(getPrivateView(game, SIDES.SAURON).pieces.find((piece) => piece.id === "frodo").crebainMarked, true);
}

{
  const game = createGame();
  const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { debug: true });
  assert.equal(debug.phase, "setup");
  assert.equal(debug.difficulty, "normal");
  assert.ok(debug.action);
  assert.ok(Array.isArray(debug.candidates));
  assert.ok(debug.candidates.length > 0);
  assert.ok(debug.candidates.some((candidate) => candidate.selected));
  assert.equal(debug.candidates.every((candidate) => candidate.action && typeof candidate.score === "number" && Array.isArray(candidate.notes)), true);
  assert.equal(legalActions(game, SIDES.FELLOWSHIP).some((candidate) => JSON.stringify(candidate) === JSON.stringify(debug.action)), true);
}

{
  const game = createGame();
  for (const side of [SIDES.FELLOWSHIP, SIDES.SAURON]) {
    for (let i = 0; i < 12 && game.status === "setup" && !game.setup[side].ready; i += 1) {
      const action = chooseAiAction(game, side);
      assert.ok(action, `${side} AI should choose a setup action`);
      assert.equal(legalActions(game, side).some((candidate) => JSON.stringify(candidate) === JSON.stringify(action)), true);
      assert.equal(applyAction(game, side, action).ok, true);
    }
  }
  assert.equal(game.status, "playing");
  assert.equal(game.turn, SIDES.SAURON);
  assert.equal(game.pieces.find((piece) => piece.id === "frodo").location, "shire");
  assert.equal(game.pieces.find((piece) => piece.id === "sam").location, "shire");
  assert.equal(game.pieces.find((piece) => piece.id === "blackrider").location, "mordor");
}

{
  const game = createGame({ skipSetup: true });
  for (let i = 0; i < 100 && game.status === "playing"; i += 1) {
    const side = legalActions(game, SIDES.SAURON).length ? SIDES.SAURON : SIDES.FELLOWSHIP;
    const action = chooseAiAction(game, side);
    assert.ok(action, `AI should not stall for ${side}`);
    const result = applyAction(game, side, action);
    assert.equal(result.ok, true, result.error);
  }
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "gondor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.deepEqual(action, { type: "move", pieceId: "frodo", to: "mordor" });
  const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { debug: true });
  assert.deepEqual(debug.action, action);
  assert.equal(debug.phase, "strategic");
  assert.ok(debug.candidates.find((candidate) => candidate.selected && candidate.notes.includes("critical objective")));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const warg = game.pieces.find((piece) => piece.id === "warg");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  const blackrider = game.pieces.find((piece) => piece.id === "blackrider");
  warg.location = "shire";
  orcs.location = "shire";
  blackrider.location = "arthedain";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.deepEqual(action, { type: "move", pieceId: "blackrider", to: "shire" });
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "shire";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "darkmordor");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
    piece.permanentReveal = false;
    piece.tempRevealed = false;
    piece.revealedUntilTurnEnd = null;
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "fangorn";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
  game.pieces.find((piece) => piece.id === "warg").location = "gondor";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.type, "move");
  assert.equal(action.to, "fangorn");
  assert.ok(["flyingnazgul", "warg"].includes(action.pieceId));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  gandalf.location = "eregion";
  orcs.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "gandalf", to: "fangorn" }).ok, true);
  const debug = chooseAiAction(game, SIDES.SAURON, { debug: true });
  assert.equal(debug.phase, "battle:cards");
  assert.ok(debug.action);
  assert.ok(debug.candidates.some((candidate) => candidate.selected));
  assert.ok(debug.candidates.every((candidate) => typeof candidate.tactical === "number" && typeof candidate.state === "number" && typeof candidate.conservation === "number"));
  assert.ok(debug.candidates.some((candidate) => typeof candidate.equity === "number" && typeof candidate.deathRisk === "number"));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "s6");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  merry.location = "eregion";
  aragorn.location = "cardolan";
  witchking.location = "fangorn";
  warg.location = "shire";
  witchking.revealed = true;
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.deepEqual(action, { type: "move", pieceId: "merry", to: "fangorn" });
  const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { debug: true });
  const selected = debug.candidates.find((candidate) => candidate.selected);
  assert.equal(selected.action.pieceId, "merry");
  assert.ok(selected.notes.includes("attacks enemy"));
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const merry = game.pieces.find((piece) => piece.id === "merry");
  const witchking = game.pieces.find((piece) => piece.id === "witchking");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  merry.location = "fangorn";
  witchking.location = "gondor";
  warg.location = "mirkwood";
  merry.revealed = true;
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notDeepEqual(action, { type: "move", pieceId: "witchking", to: "fangorn" });
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const pippin = game.pieces.find((piece) => piece.id === "pippin");
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  pippin.location = "mistyMountains";
  gandalf.location = "rohan";
  warg.location = "mirkwood";
  saruman.location = "gondor";
  pippin.revealed = true;
  gandalf.revealed = true;
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.deepEqual(action, { type: "move", pieceId: "flyingnazgul", to: "mistyMountains" });
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  aragorn.location = "eregion";
  warg.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  game.hands.fellowship = game.hands.fellowship.filter((card) => ["f1", "f2", "f5"].includes(card.id));
  game.discards.sauron.push(...game.hands.sauron.filter((card) => card.id !== "s1"));
  game.hands.sauron = game.hands.sauron.filter((card) => card.id === "s1");
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.equal(action.cardId, "f1");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  gandalf.location = "fangorn";
  rider.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "fangorn" }).ok, true);
  game.discards.fellowship.push(...game.hands.fellowship.filter((card) => card.kind === "number" || card.id === "fmagic"));
  game.hands.fellowship = game.hands.fellowship.filter((card) => ["fcloak", "fsacrifice", "fretreat"].includes(card.id));
  game.hands.sauron = game.hands.sauron.filter((card) => ["s4", "seye"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "seye");
  const debug = chooseAiAction(game, SIDES.SAURON, { debug: true });
  assert.equal(debug.action.cardId, "seye");
  const eye = debug.candidates.find((candidate) => candidate.action.cardId === "seye");
  const number = debug.candidates.find((candidate) => candidate.action.cardId === "s4");
  assert.ok(eye.score > number.score, "Gandalf-specific card logic should outrank generic number-card equity");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  aragorn.location = "eregion";
  troll.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "fangorn" }).ok, true);
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "s6", "sretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "sretreat");
  assert.notEqual(action.cardId, "s6");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  const pippin = game.pieces.find((piece) => piece.id === "pippin");
  aragorn.location = "eregion";
  troll.location = "fangorn";
  troll.revealed = true;
  pippin.location = "arthedain";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.notDeepEqual(action, { type: "move", pieceId: "aragorn", to: "fangorn" });
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  troll.location = "gondor";
  troll.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "cavetroll", to: "fangorn" }).ok, true);
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "s6", "seye", "sretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "s1");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const troll = game.pieces.find((piece) => piece.id === "cavetroll");
  aragorn.location = "fangorn";
  troll.location = "gondor";
  troll.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "cavetroll", to: "fangorn" }).ok, true);
  game.discards.sauron.push(game.hands.sauron.find((card) => card.id === "s1"));
  game.hands.sauron = game.hands.sauron.filter((card) => ["s2", "s6", "smagic"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "smagic");
  assert.equal(action.cardId, "s2");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  aragorn.location = "fangorn";
  orcs.location = "mistyMountains";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "aragorn", to: "mistyMountains" }).ok, true);
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "sretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "s1");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const aragorn = game.pieces.find((piece) => piece.id === "aragorn");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  aragorn.location = "eregion";
  orcs.location = "caradhras";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "eregion" }).ok, true);
  assert.equal(orcs.revealedUntilTurnEnd, SIDES.FELLOWSHIP);
  const fellowshipView = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(fellowshipView.pieces.find((piece) => piece.id === "orcs").name, "Orcs");
  assert.ok(fellowshipView.log.some((line) => line.includes("Orcs attacks Aragorn")));
}

{
  function hiddenSwapGame(frodoLocation, pippinLocation) {
    const game = createGame({ skipSetup: true });
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
      piece.permanentReveal = false;
      piece.tempRevealed = false;
      piece.revealedUntilTurnEnd = null;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = frodoLocation;
    game.pieces.find((piece) => piece.id === "pippin").location = pippinLocation;
    game.pieces.find((piece) => piece.id === "blackrider").location = "mordor";
    game.turn = SIDES.SAURON;
    return game;
  }
  const random = Math.random;
  Math.random = () => 0;
  try {
    const first = chooseAiAction(hiddenSwapGame("arthedain", "cardolan"), SIDES.SAURON);
    const second = chooseAiAction(hiddenSwapGame("cardolan", "arthedain"), SIDES.SAURON);
    assert.deepEqual(first, second);
  } finally {
    Math.random = random;
  }
}

{
  function hiddenFrodoSamSwapGame(frodoLocation, samLocation) {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
      piece.permanentReveal = false;
      piece.tempRevealed = false;
      piece.revealedUntilTurnEnd = null;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = frodoLocation;
    game.pieces.find((piece) => piece.id === "sam").location = samLocation;
    const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
    const balrog = game.pieces.find((piece) => piece.id === "balrog");
    nazgul.location = "mordor";
    balrog.location = "mordor";
    nazgul.revealed = true;
    balrog.revealed = true;
    game.turn = SIDES.SAURON;
    return game;
  }
  const random = Math.random;
  Math.random = () => 0;
  try {
    const first = chooseAiAction(hiddenFrodoSamSwapGame("shire", "eregion"), SIDES.SAURON, { difficulty: "hard" });
    const second = chooseAiAction(hiddenFrodoSamSwapGame("eregion", "shire"), SIDES.SAURON, { difficulty: "hard" });
    assert.deepEqual(first, second);
    const expertFirst = chooseAiAction(hiddenFrodoSamSwapGame("shire", "eregion"), SIDES.SAURON, { difficulty: "expert" });
    const expertSecond = chooseAiAction(hiddenFrodoSamSwapGame("eregion", "shire"), SIDES.SAURON, { difficulty: "expert" });
    assert.deepEqual(expertFirst, expertSecond);
  } finally {
    Math.random = random;
  }
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
    piece.permanentReveal = false;
    piece.tempRevealed = false;
    piece.revealedUntilTurnEnd = null;
  }
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "warg").location = "eregion";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.aiMemory = { fellowship: {}, sauron: { frodoRegions: { shire: 1 } } };
  game.turn = SIDES.FELLOWSHIP;

  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "sam", to: "cardolan" }).ok, true);
  assert.equal(Math.abs(game.aiMemory.sauron.frodoRegions.shire - 0.5) < 0.001, true);
  assert.equal(Math.abs(game.aiMemory.sauron.frodoRegions.cardolan - 0.5) < 0.001, true);

  const forgotten = structuredClone(game);
  forgotten.aiMemory.sauron.frodoRegions = {};
  const rememberedDebug = chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
  const forgottenDebug = chooseAiAction(forgotten, SIDES.SAURON, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
  const rememberedWarg = rememberedDebug.candidates.find((candidate) => candidate.action.type === "move" && candidate.action.pieceId === "warg" && candidate.action.to === "cardolan");
  const forgottenWarg = forgottenDebug.candidates.find((candidate) => candidate.action.type === "move" && candidate.action.pieceId === "warg" && candidate.action.to === "cardolan");
  assert.ok(rememberedWarg && forgottenWarg);
  assert.ok(rememberedWarg.score > forgottenWarg.score + 40, "Sauron should use remembered Frodo probability after a hidden piece leaves a mixed region");
}

{
  function expertSearchGame() {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
      piece.permanentReveal = false;
      piece.tempRevealed = false;
      piece.revealedUntilTurnEnd = null;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = "fangorn";
    game.pieces.find((piece) => piece.id === "sam").location = "fangorn";
    game.pieces.find((piece) => piece.id === "warg").location = "gondor";
    game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
    game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
    game.turn = SIDES.SAURON;
    return game;
  }
  const debug = chooseAiAction(expertSearchGame(), SIDES.SAURON, { difficulty: "expert", debug: true });
  assert.equal(debug.phase, "strategic");
  assert.equal(debug.difficulty, "expert");
  assert.ok(debug.candidates.some((candidate) => candidate.notes.includes("beam depth 4")));
  assert.ok(debug.candidates.some((candidate) => candidate.notes.includes("hidden samples 16")));
  const normalDebug = chooseAiAction(expertSearchGame(), SIDES.SAURON, { difficulty: "normal", debug: true });
  assert.ok(normalDebug.candidates.some((candidate) => candidate.notes.includes("beam depth 2")));
  assert.equal(normalDebug.candidates.some((candidate) => candidate.notes.includes("hidden samples 8")), false);
  const hardDebug = chooseAiAction(expertSearchGame(), SIDES.SAURON, { difficulty: "hard", debug: true });
  assert.ok(hardDebug.candidates.some((candidate) => candidate.notes.includes("beam depth 3")));
  assert.ok(hardDebug.candidates.some((candidate) => candidate.notes.includes("hidden samples 8")));
  assert.equal(legalActions(expertSearchGame(), SIDES.SAURON).some((candidate) => JSON.stringify(candidate) === JSON.stringify(debug.action)), true);
  const random = Math.random;
  try {
    Math.random = () => 0;
    const first = chooseAiAction(expertSearchGame(), SIDES.SAURON, { difficulty: "expert" });
    Math.random = () => 0.999;
    const second = chooseAiAction(expertSearchGame(), SIDES.SAURON, { difficulty: "expert" });
    assert.deepEqual(first, second, "expert beam search should be deterministic for the same position");
  } finally {
    Math.random = random;
  }
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const sam = game.pieces.find((piece) => piece.id === "sam");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  sam.location = "fangorn";
  balrog.location = "dagorlad";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "fangorn" }).ok, true);
  game.hands.sauron = game.hands.sauron.filter((card) => ["s4", "sretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "s4");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  gandalf.location = "fangorn";
  warg.location = "gondor";
  orcs.location = "mordor";
  gandalf.revealed = true;
  warg.revealed = true;
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "seye", "sretreat"].includes(card.id));
  game.hands.fellowship = game.hands.fellowship.filter((card) => ["f1", "fmagic", "fretreat"].includes(card.id));
  game.turn = SIDES.SAURON;
  assert.notDeepEqual(chooseAiAction(game, SIDES.SAURON), { type: "move", pieceId: "warg", to: "fangorn" });
  orcs.location = null;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "seye");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  frodo.location = "fangorn";
  warg.location = "gondor";
  frodo.revealed = true;
  warg.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
  game.discards.fellowship.push(...game.hands.fellowship.filter((card) => ["f2", "f3", "f4", "f5", "fcloak", "fsacrifice"].includes(card.id)));
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "seye", "sretreat"].includes(card.id));
  game.hands.fellowship = game.hands.fellowship.filter((card) => ["f1", "fmagic", "fretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "seye");
}

{
  function frodoWargBattle(sauronCards) {
    const game = createGame({ skipSetup: true });
    for (const piece of game.pieces) piece.location = null;
    const frodo = game.pieces.find((piece) => piece.id === "frodo");
    const warg = game.pieces.find((piece) => piece.id === "warg");
    frodo.location = "eregion";
    warg.location = "caradhras";
    frodo.revealed = true;
    warg.revealed = true;
    game.turn = SIDES.SAURON;
    assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "eregion" }).ok, true);
    game.hands.fellowship = game.hands.fellowship.filter((card) => ["f5", "fretreat"].includes(card.id));
    game.hands.sauron = game.hands.sauron.filter((card) => sauronCards.includes(card.id));
    return game;
  }
  assert.equal(chooseAiAction(frodoWargBattle(["s6", "s1"]), SIDES.FELLOWSHIP).cardId, "fretreat");
  assert.equal(chooseAiAction(frodoWargBattle(["s6", "seye"]), SIDES.FELLOWSHIP).cardId, "f5");
}

{
  function frodoFangornBattle({ unsafeRetreat }) {
    const game = createGame({ skipSetup: true });
    for (const piece of game.pieces) piece.location = null;
    const frodo = game.pieces.find((piece) => piece.id === "frodo");
    const warg = game.pieces.find((piece) => piece.id === "warg");
    const balrog = game.pieces.find((piece) => piece.id === "balrog");
    frodo.location = "fangorn";
    warg.location = "gondor";
    frodo.revealed = true;
    warg.revealed = true;
    if (unsafeRetreat) {
      game.pieces.find((piece) => piece.id === "sam").location = "eregion";
      game.pieces.find((piece) => piece.id === "pippin").location = "caradhras";
      balrog.location = "mirkwood";
      balrog.revealed = true;
    }
    game.turn = SIDES.SAURON;
    assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
    game.hands.fellowship = game.hands.fellowship.filter((card) => ["f5", "fretreat"].includes(card.id));
    game.hands.sauron = game.hands.sauron.filter((card) => ["s6", "s1"].includes(card.id));
    return game;
  }
  const safe = chooseAiAction(frodoFangornBattle({ unsafeRetreat: false }), SIDES.FELLOWSHIP, { debug: true, deterministic: true });
  const unsafe = chooseAiAction(frodoFangornBattle({ unsafeRetreat: true }), SIDES.FELLOWSHIP, { debug: true, deterministic: true });
  const safeRetreat = safe.candidates.find((candidate) => candidate.action.cardId === "fretreat");
  const unsafeRetreat = unsafe.candidates.find((candidate) => candidate.action.cardId === "fretreat");
  assert.equal(safe.action.cardId, "fretreat");
  assert.equal(unsafe.action.cardId, "fretreat");
  assert.equal(unsafeRetreat.score < safeRetreat.score - 40, true, "Retreat should be scored lower when Frodo can only fall back into a hunted mountain");
}

for (const [pieceId, from, to] of [
  ["flyingnazgul", "mordor", "fangorn"],
  ["blackrider", "mordor", "fangorn"],
  ["saruman", "gondor", "fangorn"],
  ["warg", "gondor", "fangorn"],
  ["cavetroll", "gondor", "fangorn"]
]) {
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const attacker = game.pieces.find((piece) => piece.id === pieceId);
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  gandalf.location = to;
  gandalf.revealed = true;
  attacker.location = from;
  attacker.revealed = true;
  orcs.location = "mordor";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notDeepEqual(action, { type: "move", pieceId, to }, `${pieceId} should avoid revealed Gandalf when another move is available`);
}

for (const [pieceId, from, to] of [
  ["orcs", "gondor", "fangorn"],
  ["balrog", "gondor", "fangorn"],
  ["shelob", "gondor", "fangorn"],
  ["witchking", "gondor", "fangorn"]
]) {
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const attacker = game.pieces.find((piece) => piece.id === pieceId);
  gandalf.location = to;
  gandalf.revealed = true;
  attacker.location = from;
  attacker.revealed = true;
  game.turn = SIDES.SAURON;
  assert.deepEqual(chooseAiAction(game, SIDES.SAURON), { type: "move", pieceId, to }, `${pieceId} should still pressure revealed Gandalf`);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  for (const pieceId of ["orcs", "balrog"]) {
    const piece = game.pieces.find((item) => item.id === pieceId);
    piece.location = "gondor";
    piece.revealed = true;
  }
  game.turn = SIDES.SAURON;
  assert.deepEqual(
    chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", deterministic: true, noTimeLimit: true }),
    { type: "move", pieceId: "orcs", to: "fangorn" },
    "Orcs should be the preferred Gandalf killer when they can attack him"
  );
}

{
  function gandalfWargClearScore(fellowshipSpecials) {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: fellowshipSpecials, sauron: ["palantir", "darkmordor"] } });
    game.id = "gandalf-white-safety-net";
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
    game.pieces.find((piece) => piece.id === "sam").location = "cardolan";
    game.pieces.find((piece) => piece.id === "gandalf").location = "eregion";
    const warg = game.pieces.find((piece) => piece.id === "warg");
    warg.location = "fangorn";
    warg.revealed = true;
    game.turn = SIDES.FELLOWSHIP;
    const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
    return debug.candidates.find((candidate) =>
      candidate.action.type === "move" &&
      candidate.action.pieceId === "gandalf" &&
      candidate.action.to === "fangorn"
    ).score;
  }
  const withWhite = gandalfWargClearScore(["gandalfwhite", "gwaihir"]);
  const withoutWhite = gandalfWargClearScore(["shadowfax", "gwaihir"]);
  assert.equal(withWhite > withoutWhite + 25, true, "Gandalf should be more willing to clear Warg when Gandalf the White is available");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  orcs.location = "gondor";
  orcs.revealed = true;
  game.pieces.find((piece) => piece.id === "blackrider").location = "cardolan";
  game.pieces.find((piece) => piece.id === "saruman").location = "shire";
  game.turn = SIDES.SAURON;
  assert.deepEqual(
    chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", deterministic: true, noTimeLimit: true }),
    { type: "move", pieceId: "orcs", to: "fangorn" },
    "Orcs should value killing revealed Gandalf above non-winning Shire pressure"
  );
}

for (const pieceId of ["balrog", "shelob", "witchking"]) {
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const attacker = game.pieces.find((piece) => piece.id === pieceId);
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  attacker.location = "gondor";
  attacker.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId, to: "fangorn" }).ok, true);
  game.discards.sauron.push(game.hands.sauron.find((card) => card.id === "s4"));
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "s6", "smagic", "sretreat"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "s6", `${pieceId} should pressure Gandalf with its high card`);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const saruman = game.pieces.find((piece) => piece.id === "saruman");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  saruman.location = "gondor";
  saruman.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "saruman", to: "fangorn" }).ok, true);
  assert.equal(chooseAiAction(game, SIDES.SAURON).type, "sarumanUseCards");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  warg.location = "gondor";
  warg.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "seye");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  warg.location = "gondor";
  warg.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
  assert.equal(legalActions(game, SIDES.FELLOWSHIP).some((action) => action.type === "playCard"), true);
  assert.equal(legalActions(game, SIDES.SAURON).some((action) => action.type === "playCard"), true);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const warg = game.pieces.find((piece) => piece.id === "warg");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  warg.location = "gondor";
  warg.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "fangorn" }).ok, true);
  game.hands.sauron = game.hands.sauron.filter((card) => ["s6", "seye"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.cardId, "s6");
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  for (let i = 0; i < 8 && game.battle; i += 1) {
    const side = legalActions(game, SIDES.SAURON).length ? SIDES.SAURON : SIDES.FELLOWSHIP;
    const action = chooseAiAction(game, side);
    assert.ok(action, `AI should handle battle phase ${game.battle?.phase}`);
    assert.equal(applyAction(game, side, action).ok, true);
  }
  assert.equal(game.battle, null);
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const boromir = game.pieces.find((piece) => piece.id === "boromir");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  boromir.location = "eregion";
  orcs.location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "boromir", to: "fangorn" }).ok, true);
  const types = game.lastEvents.map((event) => event.type);
  assert.deepEqual(types, ["move", "battleStart", "reveal", "ability", "defeat", "defeat", "win"]);
  assert.equal(game.lastEvents.find((event) => event.type === "ability").ability, "boromir");
  assert.deepEqual(game.lastEvents.filter((event) => event.type === "defeat").map((event) => event.locationBeforeDefeat), ["fangorn", "fangorn"]);
}

{
  const game = forceBattleGame();
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "move", pieceId: "frodo", to: "fangorn" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.ok(game.lastEvents.some((event) => event.type === "battleResult"));
  for (const side of Object.values(SIDES)) {
    const reveal = getPrivateView(game, side).lastEvents.find((event) => event.type === "cardReveal");
    assert.equal(reveal?.region, "fangorn");
  }
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "mordor";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "warg", to: "dagorlad" }).ok, true);
  const view = getPrivateView(game, SIDES.FELLOWSHIP);
  assert.equal(view.lastEvents.find((event) => event.type === "move").piece.name, "Hidden");
  assert.equal(view.log.some((line) => line.includes("Warg")), false);
  assert.ok(view.log.some((line) => line.includes("Hidden character moved to Dagorlad.")));
}

{
  const openings = ["a", "b", "c"].map((id) => {
    const game = createGame();
    game.id = id;
    return chooseAiAction(game, SIDES.SAURON);
  });
  const specialSelections = new Set(openings.map((action) => action.cards.join(",")));
  assert.equal(openings.every((action) => action.type === "setSpecialSelection"), true);
  assert.ok(specialSelections.size > 1, "Sauron setup specials should vary across stable game ids");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  gandalf.location = "fangorn";
  gandalf.revealed = true;
  balrog.location = "gondor";
  balrog.revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "fangorn" }).ok, true);
  game.discards.sauron.push(game.hands.sauron.find((card) => card.id === "s5"));
  game.hands.sauron = game.hands.sauron.filter((card) => ["s1", "s6", "smagic"].includes(card.id));
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(action.cardId, "smagic", "Sauron Magic should not be valued as hidden information against revealed Gandalf");
  assert.equal(action.cardId, "s6");
}

{
  function criticalGame() {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
      piece.permanentReveal = false;
      piece.tempRevealed = false;
      piece.revealedUntilTurnEnd = null;
    }
    const frodo = game.pieces.find((piece) => piece.id === "frodo");
    const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
    frodo.location = "fangorn";
    frodo.revealed = true;
    nazgul.location = "mordor";
    nazgul.revealed = true;
    game.pieces.find((piece) => piece.id === "warg").location = "gondor";
    game.turn = SIDES.SAURON;
    return game;
  }
  const random = Math.random;
  try {
    for (const value of [0, 0.25, 0.5, 0.75, 0.999]) {
      Math.random = () => value;
      const action = chooseAiAction(criticalGame(), SIDES.SAURON);
      assert.equal(action.type, "move", `critical Frodo attack should survive random tie noise at ${value}`);
      assert.equal(action.to, "fangorn", `critical Frodo attack should survive random tie noise at ${value}`);
      assert.ok(["flyingnazgul", "warg"].includes(action.pieceId), `critical Frodo attack should survive random tie noise at ${value}`);
    }
  } finally {
    Math.random = random;
  }
}

{
  function shireWinGame() {
    const game = createGame({ skipSetup: true });
    for (const piece of game.pieces) piece.location = null;
    game.pieces.find((piece) => piece.id === "balrog").location = "shire";
    game.pieces.find((piece) => piece.id === "shelob").location = "shire";
    game.pieces.find((piece) => piece.id === "warg").location = "arthedain";
    game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
    game.pieces.find((piece) => piece.id === "frodo").location = "gondor";
    game.turn = SIDES.SAURON;
    return game;
  }
  const random = Math.random;
  try {
    for (const value of [0, 0.333, 0.666, 0.999]) {
      Math.random = () => value;
      assert.deepEqual(
        chooseAiAction(shireWinGame(), SIDES.SAURON),
        { type: "move", pieceId: "warg", to: "shire" },
        `winning Shire move should survive random tie noise at ${value}`
      );
    }
  } finally {
    Math.random = random;
  }
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "fangorn";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.pieces.find((piece) => piece.id === "saruman").location = "shire";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.type, "move");
  assert.ok(["dagorlad", "gondor", "fangorn"].includes(action.to), "Sauron should defend Frodo's Shadowfax route");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gandalfwhite", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "gondor";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
  game.pieces.find((piece) => piece.id === "warg").location = "rohan";
  game.pieces.find((piece) => piece.id === "blackrider").location = "shire";
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.equal(action.type, "move");
  assert.equal(action.to, "gondor", "Sauron should attack known Frodo on the final approach instead of leaving the Mordor route open");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "mirkwood";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "shire";
  game.turn = SIDES.SAURON;
  assert.deepEqual(
    chooseAiAction(game, SIDES.SAURON),
    { type: "move", pieceId: "warg", to: "dagorlad" },
    "Sauron should block Dagorlad when known Frodo can Shadowfax through it to Mordor"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "fangorn";
  frodo.revealed = true;
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "dagorlad";
  warg.revealed = true;
  game.pieces.find((piece) => piece.id === "saruman").location = "mirkwood";
  game.pieces.find((piece) => piece.id === "orcs").location = "gondor";
  game.turn = SIDES.SAURON;
  assert.deepEqual(
    chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", deterministic: true, noTimeLimit: true }),
    { type: "useSpecial", cardId: "darkmordor", pieceId: "orcs", to: "rohan" },
    "Sauron should use Dark of Mordor to block Frodo's last side retreat before Warg attacks"
  );
}

for (const id of ["a", "b", "c"]) {
  const game = createGame();
  game.id = id;
  while (game.status === "setup") {
    const side = !game.setup.fellowship.ready ? SIDES.FELLOWSHIP : SIDES.SAURON;
    const action = chooseAiAction(game, side);
    assert.ok(action);
    assert.equal(applyAction(game, side, action).ok, true);
  }
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notEqual(
    action.pieceId,
    "blackrider",
    `Sauron should not open with a blind Black Rider raid for seed ${id}`
  );
  assert.notEqual(
    action.pieceId,
    "flyingnazgul",
    `Sauron should not open with a blind Flying Nazgul raid for seed ${id}`
  );
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  const rider = game.pieces.find((piece) => piece.id === "blackrider");
  const nazgul = game.pieces.find((piece) => piece.id === "flyingnazgul");
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  gandalf.location = "eregion";
  rider.location = "mordor";
  nazgul.location = "dagorlad";
  orcs.location = "mirkwood";
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "blackrider", to: "eregion" }).ok, true);
  assert.equal(applyAction(game, SIDES.SAURON, { type: "playCard", cardId: "s1" }).ok, true);
  assert.equal(applyAction(game, SIDES.FELLOWSHIP, { type: "playCard", cardId: "f1" }).ok, true);
  assert.equal(rider.alive, false);
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON);
  assert.notDeepEqual(
    action,
    { type: "move", pieceId: "flyingnazgul", to: "eregion" },
    "Sauron should remember the recent Gandalf reveal and not feed Flying Nazgul into him"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gandalfwhite", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "eregion";
  game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
  game.pieces.find((piece) => piece.id === "blackrider").location = "dagorlad";
  game.hands.fellowship = game.hands.fellowship.filter((card) => card.id !== "fretreat");
  game.hands.sauron = game.hands.sauron.filter((card) => ["s6", "seye", "smagic"].includes(card.id));
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.equal(action.pieceId, "frodo");
  assert.notEqual(action.to, "mistyMountains");
  assert.notEqual(action.to, "caradhras");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "eregion";
  game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
  game.pieces.find((piece) => piece.id === "blackrider").location = "dagorlad";
  game.hands.fellowship = game.hands.fellowship.filter((card) => card.id !== "fretreat");
  game.hands.sauron = game.hands.sauron.filter((card) => ["s6", "seye", "smagic"].includes(card.id));
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.equal(action.pieceId, "frodo");
  assert.notEqual(action.to, "mistyMountains");
  assert.notEqual(action.to, "caradhras");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "fangorn";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.pieces.find((piece) => piece.id === "saruman").location = "shire";
  game.turn = SIDES.SAURON;
  const debug = chooseAiAction(game, SIDES.SAURON, { debug: true });
  const selected = debug.candidates.find((candidate) => candidate.selected);
  assert.equal(debug.action.type, "move");
  assert.ok(["fangorn", "dagorlad", "gondor"].includes(debug.action.to), "Sauron should attack known Frodo or defend his Shadowfax route");
  assert.ok(selected.notes.includes("goal heatmap") || selected.notes.includes("critical objective"), "Sauron should use the goal heatmap or immediate Frodo pressure around the Shadowfax route");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gandalfwhite", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "eregion";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "sam").location = "cardolan";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { debug: true });
  const selected = debug.candidates.find((candidate) => candidate.selected);
  assert.deepEqual(debug.action, { type: "move", pieceId: "sam", to: "eregion" });
  assert.ok(selected.notes.includes("goal heatmap"), "Fellowship should use the goal heatmap to keep Sam on Frodo's route");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "eregion";
  game.pieces.find((piece) => piece.id === "sam").location = "eregion";
  game.pieces.find((piece) => piece.id === "shelob").location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP);
  assert.notDeepEqual(action, { type: "move", pieceId: "sam", to: "fangorn" }, "Sam should not abandon Frodo to attack a strong enemy");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "legolas").location = "rhudaur";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && !["frodo", "sam"].includes(action.pieceId), true, "Hard AI should preserve Shadowfax instead of spending it on a non-Frodo support piece while Frodo is still in the Shire");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "gimli").location = "eregion";
  game.pieces.find((piece) => piece.id === "orcs").location = "fangorn";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && !["frodo", "sam"].includes(action.pieceId), true, "Hard AI should not spend Shadowfax on a support attack while Frodo and Sam are still in the Shire");
  assert.notEqual(action.type === "move" && action.pieceId === "frodo" && ["arthedain", "cardolan"].includes(action.to), true, "Hard AI should avoid exposing Frodo from the Shire before support is ready");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "flyingnazgul").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && action.pieceId === "sam", true, "AI should not use early Shadowfax to launch Sam away from Frodo in the Shire");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "cardolan";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && action.pieceId === "frodo", true, "Frodo should not spend Shadowfax from the Shire without a winning sprint");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "mordor";
  warg.revealed = true;
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "move", pieceId: "frodo", to: "cardolan" },
    "Frodo should leave the Shire for a safe staging square when Warg is far and Shadowfax is preserved"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
    piece.permanentReveal = false;
    piece.tempRevealed = false;
    piece.revealedUntilTurnEnd = null;
  }
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "shire";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.pieceId === "frodo" && ["arthedain", "cardolan"].includes(action.to), true, "Hard Frodo should keep observing from the Shire while Warg is still hidden");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
    piece.permanentReveal = false;
    piece.tempRevealed = false;
    piece.revealedUntilTurnEnd = null;
  }
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "shire";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.actionSeq = 24;
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.equal(action.type, "move");
  assert.equal(action.pieceId, "frodo");
  assert.ok(["arthedain", "cardolan"].includes(action.to), "Hard Frodo should leave the Shire after the observation window is spent");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "eregion";
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.pieceId === "frodo" && ["arthedain", "cardolan"].includes(action.to), true, "Frodo should wait when known Warg can punish both Shire exits");
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax", true, "Fellowship should not spend Shadowfax just to react to a nearby Warg");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "fangorn";
  game.pieces.find((piece) => piece.id === "sam").location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true });
  assert.equal(action.type, "useSpecial");
  assert.equal(action.cardId, "shadowfax");
  assert.equal(action.pieceId, "frodo");
  assert.ok(["dagorlad", "gondor"].includes(action.to), "Frodo should prioritize a Shadowfax sprint that enables an immediate Mordor win");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
  game.pieces.find((piece) => piece.id === "sam").location = "cardolan";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  const balrog = game.pieces.find((piece) => piece.id === "balrog");
  balrog.location = "caradhras";
  balrog.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax", true, "Fellowship should preserve Shadowfax when Balrog blocks the Moria sprint");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "cardolan";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "caradhras";
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "useSpecial", cardId: "shadowfax", pieceId: "aragorn", to: "enedwaith" },
    "Shadowfax should be worth spending when a strong Fellowship character can immediately hunt Warg"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "merry").location = "arthedain";
  const witchKing = game.pieces.find((piece) => piece.id === "witchking");
  witchKing.location = "highPass";
  witchKing.revealed = true;
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "useSpecial", cardId: "shadowfax", pieceId: "merry", to: "rhudaur" },
    "Shadowfax should be worth spending when Merry can immediately threaten Witch King"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "gimli").location = "cardolan";
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  orcs.location = "mistyMountains";
  orcs.revealed = true;
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "useSpecial", cardId: "shadowfax", pieceId: "gimli", to: "eregion" },
    "Shadowfax should be worth spending when Gimli can immediately threaten Orcs"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "mordor";
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "move", pieceId: "sam", to: "cardolan" },
    "Sam should rejoin Frodo when Warg is far away"
  );
}

{
  function samCardolanTacticalScore(wargLocation) {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
    game.id = `sam-cardolan-bait-${wargLocation}`;
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
    game.pieces.find((piece) => piece.id === "sam").location = "shire";
    const warg = game.pieces.find((piece) => piece.id === "warg");
    warg.location = wargLocation;
    warg.revealed = true;
    game.turn = SIDES.FELLOWSHIP;
    const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
    return debug.candidates.find((candidate) =>
      candidate.action.type === "move" &&
      candidate.action.pieceId === "sam" &&
      candidate.action.to === "cardolan"
    ).tactical;
  }
  assert.equal(
    samCardolanTacticalScore("eregion") < samCardolanTacticalScore("mordor") - 80,
    true,
    "Sam should treat joining Frodo on Cardolan as bait when Warg can immediately attack that square"
  );
}

{
  function samGondorTacticalScore(frodoLocation) {
    const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["gandalfwhite", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
    game.id = `sam-retreat-space-${frodoLocation}`;
    for (const piece of game.pieces) {
      piece.location = null;
      piece.revealed = false;
    }
    game.pieces.find((piece) => piece.id === "frodo").location = frodoLocation;
    game.pieces.find((piece) => piece.id === "sam").location = "rohan";
    game.pieces.find((piece) => piece.id === "warg").location = "mordor";
    game.turn = SIDES.FELLOWSHIP;
    const debug = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
    return debug.candidates.find((candidate) =>
      candidate.action.type === "move" &&
      candidate.action.pieceId === "sam" &&
      candidate.action.to === "gondor"
    ).tactical;
  }
  assert.equal(
    samGondorTacticalScore("fangorn") > samGondorTacticalScore("rohan") + 80,
    true,
    "Sam should value occupying Gondor when it preserves Frodo's Fangorn retreat or Shadowfax lane"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "eregion";
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && action.pieceId === "sam", true, "Sam should not spend Shadowfax on a low-quality reaction to nearby Warg");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "cardolan";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "arthedain";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "eregion";
  warg.revealed = true;
  game.turn = SIDES.FELLOWSHIP;
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "useSpecial", cardId: "shadowfax", pieceId: "aragorn", to: "rhudaur" },
    "Fellowship should use a high-value Shadowfax line to let Aragorn immediately threaten Warg near Frodo"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "aragorn").location = "cardolan";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const normal = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", debug: true });
  const hard = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", debug: true, noTimeLimit: true });
  const normalSamShadowfax = normal.candidates.find((candidate) => candidate.action.type === "useSpecial" && candidate.action.cardId === "shadowfax" && candidate.action.pieceId === "sam");
  const hardSamShadowfax = hard.candidates.find((candidate) => candidate.action.type === "useSpecial" && candidate.action.cardId === "shadowfax" && candidate.action.pieceId === "sam");
  assert.ok(normalSamShadowfax && hardSamShadowfax);
  assert.ok(hardSamShadowfax.score < normalSamShadowfax.score, "Hard should punish early Sam Shadowfax more than normal");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  const gandalf = game.pieces.find((piece) => piece.id === "gandalf");
  gandalf.location = "cardolan";
  gandalf.revealed = true;
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "eregion";
  warg.revealed = true;
  game.turn = SIDES.SAURON;
  const action = chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notDeepEqual(action, { type: "move", pieceId: "warg", to: "cardolan" }, "Sauron should preserve Warg instead of spending it on a known non-Frodo target");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["recall", "crebain"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
  }
  const frodo = game.pieces.find((piece) => piece.id === "frodo");
  frodo.location = "fangorn";
  frodo.revealed = true;
  game.pieces.find((piece) => piece.id === "sam").location = "fangorn";
  const warg = game.pieces.find((piece) => piece.id === "warg");
  warg.location = "dagorlad";
  warg.revealed = true;
  const orcs = game.pieces.find((piece) => piece.id === "orcs");
  orcs.location = "gondor";
  orcs.revealed = true;
  game.turn = SIDES.SAURON;
  const debug = chooseAiAction(game, SIDES.SAURON, { difficulty: "hard", debug: true, deterministic: true, noTimeLimit: true });
  const pincer = debug.candidates.find((candidate) =>
    candidate.action.type === "move" &&
    candidate.action.pieceId === "orcs" &&
    candidate.action.to === "rohan"
  );
  assert.ok(pincer);
  assert.ok(pincer.tactical > 450, "Sauron should value blocking Frodo's side escape before the Warg attack");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "saruman").location = "fangorn";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "useSpecial" && action.cardId === "shadowfax" && action.pieceId === "sam", true, "Hard AI should keep Sam with Shire Frodo instead of using Shadowfax to launch him forward");
  assert.notDeepEqual(action, { type: "move", pieceId: "sam", to: "fangorn" }, "Hard AI should not send Sam into a solo attack while Frodo remains in the Shire");
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) {
    piece.location = null;
    piece.revealed = false;
    piece.permanentReveal = false;
    piece.tempRevealed = false;
    piece.revealedUntilTurnEnd = null;
  }
  game.pieces.find((piece) => piece.id === "frodo").location = "shire";
  game.pieces.find((piece) => piece.id === "sam").location = "shire";
  game.pieces.find((piece) => piece.id === "warg").location = "mordor";
  game.pieces.find((piece) => piece.id === "orcs").location = "mordor";
  game.turn = SIDES.FELLOWSHIP;
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "hard", deterministic: true, noTimeLimit: true });
  assert.notEqual(action.type === "move" && action.pieceId === "sam" && ["arthedain", "cardolan"].includes(action.to), true, "Hard Sam should not leave Shire as an early scout while Warg is hidden");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "fangorn";
  game.pieces.find((piece) => piece.id === "sam").location = "fangorn";
  game.pieces.find((piece) => piece.id === "balrog").location = "gondor";
  game.pieces.find((piece) => piece.id === "frodo").revealed = true;
  game.pieces.find((piece) => piece.id === "sam").revealed = true;
  game.pieces.find((piece) => piece.id === "balrog").revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "balrog", to: "fangorn", target: { type: "revealed", pieceId: "frodo" } }).ok, true);
  assert.equal(game.battle.phase, "samReplace");
  assert.deepEqual(chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }), { type: "declineSam" }, "Sam should not replace Frodo against Balrog when Frodo has a clean retreat");
}

{
  const game = createGame({ skipSetup: true });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "fangorn";
  game.pieces.find((piece) => piece.id === "sam").location = "fangorn";
  game.pieces.find((piece) => piece.id === "orcs").location = "gondor";
  game.pieces.find((piece) => piece.id === "frodo").revealed = true;
  game.pieces.find((piece) => piece.id === "sam").revealed = true;
  game.pieces.find((piece) => piece.id === "orcs").revealed = true;
  game.turn = SIDES.SAURON;
  assert.equal(applyAction(game, SIDES.SAURON, { type: "move", pieceId: "orcs", to: "fangorn", target: { type: "revealed", pieceId: "frodo" } }).ok, true);
  assert.equal(game.battle.phase, "samReplace");
  assert.deepEqual(
    chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true, noTimeLimit: true }),
    { type: "declineSam" },
    "Sam should not replace Frodo against Orcs when Frodo can retreat and spend the first strike"
  );
}

{
  const game = createGame({ skipSetup: true, specialSelection: { fellowship: ["shadowfax", "gwaihir"], sauron: ["palantir", "darkmordor"] } });
  for (const piece of game.pieces) piece.location = null;
  game.pieces.find((piece) => piece.id === "frodo").location = "fangorn";
  game.pieces.find((piece) => piece.id === "cavetroll").location = "fangorn";
  game.pieces.find((piece) => piece.id === "balrog").location = "mirkwood";
  game.hands.fellowship = game.hands.fellowship.filter((card) => card.id === "fretreat");
  game.hands.sauron = game.hands.sauron.filter((card) => card.id === "seye");
  game.battle = {
    attacker: "cavetroll",
    defender: "frodo",
    region: "fangorn",
    phase: "cardRetreat",
    cards: { fellowship: { id: "fretreat", side: SIDES.FELLOWSHIP, name: "Retreat", kind: "text", value: 0 }, sauron: { id: "seye", side: SIDES.SAURON, name: "Eye of Sauron", kind: "text", value: 0 } },
    retreatSide: SIDES.FELLOWSHIP,
    retreatPiece: "frodo",
    retreatOptions: ["mistyMountains", "eregion"]
  };
  const action = chooseAiAction(game, SIDES.FELLOWSHIP, { difficulty: "normal", deterministic: true });
  assert.notDeepEqual(action, { type: "cardRetreat", to: "mistyMountains" }, "Frodo should avoid retreating into an unsupported mountain with Sauron hunters nearby");
}

console.log("game tests passed");
