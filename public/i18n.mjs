export const LANGUAGES = {
  zh: "中文",
  en: "English"
};

const UI = {
  en: {
    coverKicker: "Middle-earth strategy duel",
    coverTitle: "LOTR Confrontation",
    coverSubtitle: "The Fellowship and Sauron meet on a hidden battlefield.",
    newLocal: "New Local Game",
    computerFellowship: "Vs CPU: Fellowship",
    computerSauron: "Vs CPU: Sauron",
    computerMode: "Computer opponent",
    computerThinking: "Computer thinking",
    aiDifficulty: "AI Difficulty",
    difficulty_easy: "Easy",
    difficulty_normal: "Normal",
    difficulty_hard: "Hard",
    difficulty_expert: "Expert",
    chooseHumanSideButton: "Play as {side}",
    createRoom: "Create Room",
    roomPlaceholder: "Room",
    room: "Room",
    view: "{side} view",
    palantirIlluminated: "Palantir illuminated. ",
    crebainMarked: "Crebain of Dunland revealed this character permanently. ",
    join: "Join",
    specialCards: "Special Cards",
    character: "Character",
    defeated: "Defeated",
    chooseCharacter: "Click a character piece to inspect it.",
    hiddenPieceInfo: "This character is hidden in the current view.",
    characterStrength: "Strength {value}",
    cardInfo: "Card",
    chooseCardInfo: "Click a combat card to inspect it.",
    playInspectedCard: "Play this card",
    combatCards: "Combat Cards",
    battle: "Battle",
    discards: "Discards",
    log: "Log",
    localMode: "Local two-player",
    chooseSide: "Choose a side",
    setup: "Setup",
    waitingSetup: "Waiting for {side} setup",
    toMove: "{side} to move",
    waitingMove: "Waiting for {side}",
    noSide: "No side selected",
    yourSide: "Your side: {side}",
    seatedF: "F seated",
    emptyF: "F empty",
    seatedS: "S seated",
    emptyS: "S empty",
    chooseSideTitle: "Choose Side",
    chooseSideButton: "Choose {side}",
    occupiedSide: "{side} occupied",
    chooseSideBattle: "Choose a side to enter setup.",
    setupBattle: "Complete setup to start the game.",
    noBattle: "No active battle.",
    strength: "Strength {value}",
    text: "Text",
    hidden: "Hidden",
    hiddenCharacter: "Hidden character",
    selected: "Selected",
    available: "Available",
    randomize: "Randomize Pieces",
    clear: "Clear",
    ready: "Ready",
    editSetup: "Edit Setup",
    publicSpecials: "Public Special Cards",
    none: "none",
    opponent: "Opponent",
    readyState: "ready",
    notReady: "not ready",
    used: "Used: {cards}",
    use: "Use",
    yourCard: "Your card: {card}",
    chooseCombatCard: "Choose a combat card",
    opponentCard: "Opponent: {card}",
    waitingOpponent: "Waiting for opponent",
    chosen: "chosen",
    victory: "Victory",
    defeat: "Defeat",
    restartRoom: "Restart Room",
    newLocalGame: "New Local Game",
    showResult: "Show Result",
    viewBoard: "View Board",
    restart: "Restart",
    passTitle: "{side} to move",
    passText: "Pass the device to the {side} player before entering the private view.",
    enterView: "Enter {side} View",
    language: "Language"
    ,
    setupDetail: "Choose special cards and place all characters",
    yourTurnAction: "Your turn · {side}",
    waitingAction: "Waiting · {side}",
    moveDetail: "Choose a character and move",
    noActionDetail: "You cannot operate pieces or cards now",
    cardsDetail: "Choose and reveal a combat card",
    magicDetail: "Choose a Magic replacement card",
    retreatDetail: "Choose a retreat region or continue battle",
    samDetail: "Choose Sam's battle option",
    sarumanDetail: "Choose whether to skip combat cards",
    gwaihirDetail: "Choose whether to use Gwaihir",
    gandalfWaitTitle: "Waiting · Sauron reveals first",
    gandalfWaitDetail: "When Gandalf participates, Sauron chooses and reveals first",
    chooseCardTitle: "Your turn · {side} chooses a combat card",
    chooseCardBoth: "Both players may choose their combat cards",
    chooseCardAfterOpponent: "Opponent has revealed; choose your combat card",
    waitCardTitle: "Waiting · {side} chooses a combat card",
    waitCardDetail: "You have chosen; waiting for opponent",
    cardsChosen: "Both combat cards have been chosen"
    ,
    useSam: "Use Sam",
    keepFrodo: "Keep Frodo",
    revealFrodo: "Reveal Frodo",
    doNotReveal: "Do not reveal",
    mustReplaceMagic: "{side} must replace Magic.",
    sarumanNoCardsPrompt: "Saruman may resolve by character strength only.",
    noCombatCards: "No combat cards",
    useCombatCards: "Use combat cards",
    gwaihirPrompt: "Fellowship may use Gwaihir.",
    doNotUse: "Do not use",
    mayRetreat: "{side} may retreat.",
    retreatTo: "Retreat to {region}",
    continueBattle: "Continue battle",
    gwaihirTo: "Gwaihir to {region}",
    samPrompt: "Fellowship may reveal Sam to replace Frodo.",
    samBoostPrompt: "Fellowship may reveal Frodo to make Sam strength 5."
    ,
    chooseBattleTarget: "Choose battle target.",
    attackRevealed: "Attack {piece}",
    attackHiddenRandom: "Random hidden target ({count})",
    eventPlaybackTitle: "Event",
    eventBattleStart: "{attacker} attacks {defender} in {region}.",
    eventReveal: "Revealed: {pieces}.",
    eventCardReveal: "Combat cards: Fellowship {fellowship}; Sauron {sauron}.",
    eventBattleResult: "Defeated: {defeated}.",
    eventBattleNoDefeat: "No character was defeated.",
    eventDefeat: "{piece} was defeated.",
    eventRetreat: "{piece} retreated to {region}.",
    eventWin: "{side} wins: {reason}",
    eventAbility_merry: "{source} defeats {targets}.",
    eventAbility_legolas: "{source} defeats {targets}.",
    eventAbility_gimli: "{source} defeats {targets}.",
    eventAbility_boromir: "{source} sacrifices himself; both characters are defeated.",
    eventAbility_orcs: "{source} overwhelms {targets}.",
    eventAbility_balrog: "{source} strikes in the Moria tunnel."
  },
  zh: {
    coverKicker: "中土策略对决",
    coverTitle: "LOTR Confrontation",
    coverSubtitle: "魔戒对决",
    newLocal: "本地新局",
    computerFellowship: "人机：护戒队",
    computerSauron: "人机：索伦",
    computerMode: "电脑对弈",
    computerThinking: "电脑思考中",
    aiDifficulty: "AI 难度",
    difficulty_easy: "简单",
    difficulty_normal: "普通",
    difficulty_hard: "困难",
    difficulty_expert: "专家",
    chooseHumanSideButton: "扮演{side}",
    createRoom: "创建房间",
    roomPlaceholder: "房间码",
    room: "房间",
    view: "{side}视角",
    palantirIlluminated: "被真知晶球照亮。",
    crebainMarked: "被邓兰德乌鸦永久揭示。",
    join: "加入",
    specialCards: "特殊卡",
    character: "角色",
    defeated: "战败角色",
    chooseCharacter: "点击一个人物棋子查看头像和技能。",
    hiddenPieceInfo: "当前视角下该角色仍为隐藏状态。",
    characterStrength: "力量 {value}",
    cardInfo: "卡牌",
    chooseCardInfo: "点击一张战斗卡查看牌图和介绍。",
    playInspectedCard: "打出这张牌",
    combatCards: "战斗卡",
    battle: "战斗",
    discards: "弃牌",
    log: "记录",
    localMode: "本地双人",
    chooseSide: "选择阵营",
    setup: "设置",
    waitingSetup: "等待{side}设置",
    toMove: "轮到{side}",
    waitingMove: "等待{side}",
    noSide: "未选择阵营",
    yourSide: "你的阵营：{side}",
    seatedF: "护戒队已入座",
    emptyF: "护戒队空位",
    seatedS: "索伦已入座",
    emptyS: "索伦空位",
    chooseSideTitle: "选择阵营",
    chooseSideButton: "选择{side}",
    occupiedSide: "{side}已被选择",
    chooseSideBattle: "选择阵营后进入设置。",
    setupBattle: "完成设置后开始游戏。",
    noBattle: "当前没有战斗。",
    strength: "力量 {value}",
    text: "文本",
    hidden: "隐藏",
    hiddenCharacter: "隐藏角色",
    selected: "已选择",
    available: "可选择",
    randomize: "随机摆放",
    clear: "清空",
    ready: "准备",
    editSetup: "修改设置",
    publicSpecials: "公开特殊卡",
    none: "无",
    opponent: "对手",
    readyState: "已准备",
    notReady: "未准备",
    used: "已用：{cards}",
    use: "使用",
    yourCard: "你的牌：{card}",
    chooseCombatCard: "选择一张战斗卡",
    opponentCard: "对手：{card}",
    waitingOpponent: "等待对手",
    chosen: "已选择",
    victory: "胜利",
    defeat: "失败",
    restartRoom: "房间重开",
    newLocalGame: "本地新局",
    showResult: "显示结算",
    viewBoard: "查看棋盘",
    restart: "重开",
    passTitle: "轮到{side}",
    passText: "请交给{side}玩家，再进入该方私密视角。",
    enterView: "进入{side}视角",
    language: "语言"
    ,
    setupDetail: "选择特殊卡并摆放所有棋子",
    yourTurnAction: "你的回合 · {side} 操作",
    waitingAction: "等待对方 · {side} 操作中",
    moveDetail: "选择一个棋子并移动",
    noActionDetail: "当前不能操作棋子或卡牌",
    cardsDetail: "选择并展示战斗牌",
    magicDetail: "选择 Magic 替换牌",
    retreatDetail: "选择撤退地点或继续战斗",
    samDetail: "决定山姆的战斗选项",
    sarumanDetail: "决定是否跳过战斗牌",
    gwaihirDetail: "决定是否使用 Gwaihir",
    gandalfWaitTitle: "等待对方 · 索伦先展示战斗牌",
    gandalfWaitDetail: "Gandalf 参战时，索伦必须先选择并展示",
    chooseCardTitle: "你的回合 · {side} 选择战斗牌",
    chooseCardBoth: "双方都可以先选择自己的战斗牌",
    chooseCardAfterOpponent: "对方已展示，现在选择你的战斗牌",
    waitCardTitle: "等待对方 · {side} 选择战斗牌",
    waitCardDetail: "你已选择战斗牌，等待对方完成选择",
    cardsChosen: "双方战斗牌已选择"
    ,
    useSam: "使用山姆",
    keepFrodo: "保留佛罗多",
    revealFrodo: "展示佛罗多",
    doNotReveal: "不展示",
    mustReplaceMagic: "{side}必须替换 Magic。",
    sarumanNoCardsPrompt: "萨鲁曼可选择只比较角色力量。",
    noCombatCards: "不使用战斗牌",
    useCombatCards: "使用战斗牌",
    gwaihirPrompt: "护戒队可以使用风王关赫。",
    doNotUse: "不使用",
    mayRetreat: "{side}可以撤退。",
    retreatTo: "撤退到{region}",
    continueBattle: "继续战斗",
    gwaihirTo: "关赫到{region}",
    samPrompt: "护戒队可以揭示山姆来替换佛罗多。",
    samBoostPrompt: "护戒队可以展示佛罗多，使山姆力量变为 5。"
    ,
    chooseBattleTarget: "选择战斗目标。",
    attackRevealed: "攻击{piece}",
    attackHiddenRandom: "随机未展示角色（{count}）",
    eventPlaybackTitle: "事件",
    eventBattleStart: "{attacker}在{region}攻击{defender}。",
    eventReveal: "揭示：{pieces}。",
    eventCardReveal: "战斗牌：护戒队 {fellowship}；索伦 {sauron}。",
    eventBattleResult: "被击败：{defeated}。",
    eventBattleNoDefeat: "没有角色被击败。",
    eventDefeat: "{piece}被击败。",
    eventRetreat: "{piece}撤退到{region}。",
    eventWin: "{side}获胜：{reason}",
    eventAbility_merry: "{source}击败{targets}。",
    eventAbility_legolas: "{source}击败{targets}。",
    eventAbility_gimli: "{source}击败{targets}。",
    eventAbility_boromir: "{source}牺牲自己，双方角色同时被击败。",
    eventAbility_orcs: "{source}压倒{targets}。",
    eventAbility_balrog: "{source}在摩瑞亚坑道中发动攻击。"
  }
};

const SIDES = {
  en: { fellowship: "Fellowship", sauron: "Sauron" },
  zh: { fellowship: "护戒队", sauron: "索伦" }
};

const REGIONS = {
  zh: {
    mordor: "魔多", dagorlad: "达戈拉德", gondor: "刚铎", mirkwood: "幽暗密林", fangorn: "法贡森林", rohan: "洛汗",
    highPass: "高隘口", mistyMountains: "迷雾山脉", caradhras: "卡兰拉斯", gapOfRohan: "洛汗豁口",
    rhudaur: "鲁道尔", eregion: "埃瑞吉安", enedwaith: "埃奈德", arthedain: "阿塞丹", cardolan: "卡多兰", shire: "夏尔"
  }
};

const PIECES = {
  zh: {
    frodo: ["佛罗多", "被攻击时，可在战斗开始横向撤退。攻击时不能使用，山脉中不能横向撤退。进入魔多立即获胜。"],
    sam: ["山姆", "若与佛罗多同区域且佛罗多先被攻击，可替换佛罗多。与佛罗多同区域时力量为 5。面对座狼时文本无效。"],
    pippin: ["皮平", "攻击时，揭示双方角色后可向后撤退。"],
    merry: ["梅里", "在出牌前立即击败巫王。"],
    gandalf: ["甘道夫", "若进入出牌阶段，索伦先选择并展示战斗牌，然后护戒队选择。"],
    aragorn: ["阿拉贡", "攻击时可进入任意相邻区域，包括横向和向后；山脉中不能横向攻击。"],
    legolas: ["莱戈拉斯", "在出牌前立即击败飞行戒灵。"],
    gimli: ["金雳", "在出牌前立即击败半兽人。"],
    boromir: ["博罗米尔", "战斗中双方立即被击败；面对座狼或摩瑞亚隧道中的炎魔例外。"],
    balrog: ["炎魔", "若位于卡兰拉斯，护戒队使用摩瑞亚隧道时，可揭示并在战斗前击败该角色。"],
    shelob: ["尸罗", "若在刚铎外击败护戒队角色，返回刚铎；若刚铎被阻塞则被击败。"],
    witchking: ["巫王", "可横向移动攻击，山脉中不能横向。横向攻击佛罗多时，佛罗多可退到巫王原区域。"],
    flyingnazgul: ["飞行戒灵", "可移动到任意只有一个护戒队角色的区域；否则按普通移动。"],
    blackrider: ["黑骑士", "攻击时可向前移动任意区域，但不能穿过敌人或已满的索伦区域。"],
    saruman: ["萨鲁曼", "若战斗进入出牌阶段，索伦可选择不出牌，仅比较角色力量。"],
    orcs: ["半兽人", "攻击时立即击败本回合第一个被攻击的护戒队角色，除非护戒队文本阻止。"],
    warg: ["座狼", "战斗中护戒队角色文本无效。"],
    cavetroll: ["洞穴巨魔", "出牌时索伦的战斗牌无效，但仍需打出并弃掉。"]
  }
};

const CARDS = {
  zh: {
    fmagic: "魔法", smagic: "魔法", fsacrifice: "高贵牺牲", fcloak: "精灵斗篷", fretreat: "撤退",
    seye: "索伦之眼", sretreat: "撤退"
  }
};

const CARD_TEXTS = {
  en: {
    number: "Strength card. Add this value to the character's strength when comparing battle totals.",
    fmagic: "Replace Magic with one of your discarded combat cards. If you have no discarded cards, it has no effect.",
    smagic: "Replace Magic with one of your discarded combat cards. If both players use Magic, Sauron chooses first.",
    fsacrifice: "Both characters are defeated, unless Sauron played Retreat; then neither character is defeated.",
    fcloak: "If Sauron played a Strength card, ignore the strength value of that card, including a Magic replacement.",
    fretreat: "Move the Fellowship character backward to an adjacent legal region. If no legal region exists, battle continues.",
    seye: "If Fellowship played a Text card, ignore the Fellowship card text. Has no effect against a Strength card.",
    sretreat: "Move the Sauron character sideways to an adjacent legal non-mountain region. Cancels Noble Sacrifice."
  },
  zh: {
    number: "力量牌。比较战斗总力量时，将此数值加入角色力量。",
    fmagic: "用一张自己的弃牌战斗卡替换 Magic。若没有弃牌，则没有效果。",
    smagic: "用一张自己的弃牌战斗卡替换 Magic。若双方都使用 Magic，索伦先选择替换牌。",
    fsacrifice: "双方角色都被击败；若索伦打出撤退，则双方都不会被击败。",
    fcloak: "若索伦打出力量牌，忽略该力量牌数值；Magic 替换成力量牌时也会被忽略。",
    fretreat: "护戒队角色向后撤退到一个合法相邻区域。若没有合法区域，战斗继续。",
    seye: "若护戒队打出文本牌，忽略护戒队卡牌文本。若护戒队打出力量牌则无效果。",
    sretreat: "索伦角色横向撤退到一个合法的非山脉相邻区域，并使高贵牺牲无效。"
  }
};

const SPECIALS = {
  zh: {
    shadowfax: ["影疾", "移动前，将一个护戒队角色向前移动一次，然后该角色正常移动。"],
    gandalfwhite: ["白袍甘道夫", "跳过护戒队回合，将已被击败的甘道夫放回法贡森林。"],
    kingrevealed: ["王者显现", "跳过护戒队回合；揭示阿拉贡并指定一个索伦角色下回合必须移动。"],
    gwaihir: ["风王关赫", "战斗开始时，将护戒队角色文本替换为立即横向或向后撤退。不能对座狼使用。"],
    palantir: ["真知晶球", "索伦回合中，揭示一个非夏尔区域内所有护戒队角色直到回合结束。"],
    recall: ["召回魔多", "跳过索伦回合，将一个索伦角色放回魔多。"],
    darkmordor: ["魔多黑暗", "移动前，将一个索伦角色向前移动一次，然后必须移动另一个索伦角色。"],
    crebain: ["邓兰德乌鸦", "跳过索伦回合，永久揭示一个护戒队角色。"]
  }
};

const ROUTES = {
  zh: { Moria: "摩瑞亚", Anduin: "安度因" }
};

const storage = globalThis.localStorage || {
  getItem: () => null,
  setItem: () => {}
};

let currentLanguage = storage.getItem("lotr-language") || "zh";

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(language) {
  currentLanguage = LANGUAGES[language] ? language : "zh";
  storage.setItem("lotr-language", currentLanguage);
}

export function t(key, vars = {}) {
  const template = UI[currentLanguage]?.[key] || UI.en[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
}

export function sideName(side) {
  return SIDES[currentLanguage]?.[side] || SIDES.en[side] || side;
}

export function regionName(region) {
  if (!region) return "";
  return REGIONS[currentLanguage]?.[region.id] || region.name;
}

export function routeLabel(label) {
  return ROUTES[currentLanguage]?.[label] || label;
}

export function pieceName(piece) {
  if (!piece || piece.name === "Hidden") return piece?.hiddenIndex ? `${t("hidden")} #${piece.hiddenIndex}` : t("hidden");
  return PIECES[currentLanguage]?.[piece.id]?.[0] || piece.name;
}

export function pieceText(piece) {
  if (!piece || piece.name === "Hidden") return t("hiddenCharacter");
  return PIECES[currentLanguage]?.[piece.id]?.[1] || piece.text || "";
}

export function cardName(card) {
  if (!card) return "";
  return CARDS[currentLanguage]?.[card.id] || card.name;
}

export function cardText(card) {
  if (!card) return "";
  return CARD_TEXTS[currentLanguage]?.[card.id] || CARD_TEXTS[currentLanguage]?.number || CARD_TEXTS.en.number;
}

export function specialName(card) {
  return SPECIALS[currentLanguage]?.[card.id]?.[0] || card.name;
}

export function specialText(card) {
  return SPECIALS[currentLanguage]?.[card.id]?.[1] || card.text;
}
