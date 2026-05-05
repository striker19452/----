import assert from "node:assert/strict";
import {
  createGame,
  getPrivateView,
  applyAction,
  SIDES,
  REGIONS
} from "../public/game.mjs";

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

console.log("game tests passed");
