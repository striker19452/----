# 魔戒对决规则整理

本文档整理自当前代码实现，主要依据 `public/game.mjs`。若实体桌游规则与代码不同，以当前项目代码为准。

## 阵营与胜利

游戏双方为远征队 `fellowship` 与索伦方 `sauron`。

远征队胜利条件：

- Frodo 进入 Mordor，立即获胜。
- 索伦方在自己的回合开始后没有合法移动时，远征队获胜。

索伦方胜利条件：

- Frodo 被击败，立即获胜。
- 3 个索伦角色到达 Shire，立即获胜。
- 远征队在自己的回合开始后没有合法移动时，索伦方获胜。

## 地图与容量

地图区域按从 Mordor 到 Shire 的路线排列。每个区域有容量限制，同阵营棋子不能超过容量。

| 区域 | 容量 | 特性 |
| --- | ---: | --- |
| Mordor | 4 | 终点区域 |
| Dagorlad | 2 | 普通区域 |
| Gondor | 2 | 普通区域 |
| Mirkwood | 2 | 普通区域 |
| Fangorn | 2 | 普通区域 |
| Rohan | 2 | 普通区域 |
| High Pass | 1 | 山地 |
| Misty Mountains | 1 | 山地 |
| Caradhras | 1 | 山地 |
| Gap of Rohan | 1 | 山地 |
| Rhudaur | 2 | 普通区域 |
| Eregion | 2 | 普通区域 |
| Enedwaith | 2 | 普通区域 |
| Arthedain | 2 | 普通区域 |
| Cardolan | 2 | 普通区域 |
| Shire | 4 | 索伦终点区域 |

## 普通路线

远征队方向：

- Shire -> Arthedain, Cardolan
- Arthedain -> Rhudaur, Eregion
- Cardolan -> Eregion, Enedwaith
- Rhudaur -> High Pass, Misty Mountains
- Eregion -> Misty Mountains, Caradhras, Fangorn
- Enedwaith -> Caradhras, Gap of Rohan
- High Pass -> Mirkwood
- Misty Mountains -> Mirkwood, Fangorn
- Caradhras -> Fangorn, Rohan
- Gap of Rohan -> Rohan
- Mirkwood -> Dagorlad
- Fangorn -> Dagorlad, Gondor
- Rohan -> Gondor
- Dagorlad -> Mordor
- Gondor -> Mordor

索伦方向：

- Mordor -> Dagorlad, Gondor
- Dagorlad -> Mirkwood, Fangorn
- Gondor -> Fangorn, Rohan
- Mirkwood -> Misty Mountains, High Pass
- Fangorn -> Misty Mountains, Caradhras
- Rohan -> Caradhras, Gap of Rohan
- High Pass -> Rhudaur
- Misty Mountains -> Rhudaur, Eregion
- Caradhras -> Eregion, Enedwaith
- Gap of Rohan -> Enedwaith
- Rhudaur -> Arthedain
- Eregion -> Arthedain, Cardolan
- Enedwaith -> Cardolan
- Arthedain -> Shire
- Cardolan -> Shire

## 特殊路线

远征队有 3 条特殊路线：

- Eregion -> Fangorn，Moria 隧道。
- Mirkwood -> Fangorn，Anduin。
- Fangorn -> Rohan，Anduin。

这些路线属于远征队的可移动路线。影疾也允许远征队使用这些特殊路线。

## 开局设置

每方选择 2 张特殊卡，并放置全部 9 个角色。

远征队可放置起始槽：

- Shire x4
- Arthedain x1
- Cardolan x1
- Rhudaur x1
- Eregion x1
- Enedwaith x1

索伦方可放置起始槽：

- Mordor x4
- Gondor x1
- Dagorlad x1
- Fangorn x1
- Mirkwood x1
- Rohan x1

双方都 ready 后开始游戏，索伦方先手。

## 移动与战斗

一般规则：

- 轮到一方时，选择一个己方存活角色移动。
- 如果移动到有敌方角色的区域，触发战斗。
- 如果目标区域已有己方角色达到容量，不能进入。
- 如果一个区域已经同时有双方角色，视为战斗混合状态，不能再正常进入。

隐藏与揭示：

- 移动、战斗开始、特殊牌和战斗效果可能揭示角色。
- 战斗开始时，攻击者和防守者都会揭示。
- 临时揭示会在相应时机清除，永久揭示会保留。

多目标区域：

- 攻击进入有多个敌方角色的区域时，可能进入目标选择阶段。
- 可选择已揭示敌人，或从隐藏敌人中随机选择。

## 战斗流程

战斗大致流程：

1. 攻击者进入敌方区域，选择或随机确定防守者。
2. 攻击者与防守者揭示。
3. 若远征队有风王关赫且对手不是 Warg，先进入风王选择阶段。
4. 处理 Sam 替 Frodo、Sam 揭示 Frodo、Frodo/Pippin 战斗开始撤退等。
5. 处理开战即生效的人物能力。
6. 若 Saruman 参与且战斗进入出牌阶段，索伦可选择不用战斗牌。
7. 双方选择战斗牌。
8. 如果 Magic 可替换，进入 Magic 替换阶段。
9. 处理战斗牌文字。
10. 比较角色强度 + 战斗牌数值，低者败；平局双方败。
11. 败者移出地图。若 Frodo 败，索伦立即获胜。

## 战斗开始撤退

Frodo：

- 被攻击时可以横向撤退。
- 主动攻击时不能用该能力。
- 山地区域不能横向撤退。
- 若被 Witch King 横向攻击，且 Witch King 原位置可进入，Frodo 还可以退到 Witch King 的原位置。

Pippin：

- 主动攻击时，可以在战斗开始后向后撤退。

Warg：

- 若索伦角色是 Warg，远征队人物文字无效，因此 Frodo/Pippin 的这些战斗开始能力也不能用。

## 远征队人物

| 角色 | 强度 | 能力 |
| --- | ---: | --- |
| Frodo | 1 | 被攻击时可在战斗开始横向撤退；主动攻击时不能撤退；在山地不能横向撤退；进入 Mordor 立即获胜。 |
| Sam | 2 | 若与 Frodo 同区域且 Frodo 先被攻击，可替 Frodo 参战。与 Frodo 同区域参战时强度为 5。被 Warg 攻击时文字无效。 |
| Pippin | 1 | 主动攻击时，可在战斗开始后向后撤退。 |
| Merry | 2 | 战斗开始立即击败 Witch King。 |
| Gandalf | 5 | 若进入出牌阶段，索伦先选择并揭示战斗牌，然后远征队再选择。 |
| Aragorn | 4 | 可攻击任意相邻区域，包括横向和后退；但不能在山地横向攻击；特殊移动必须是攻击。 |
| Legolas | 3 | 战斗开始立即击败 Flying Nazgul。 |
| Gimli | 3 | 战斗开始立即击败 Orcs。 |
| Boromir | 0 | 战斗开始双方立即同归于尽；对 Warg 或 Moria 隧道中的 Balrog 例外。 |

## 索伦人物

| 角色 | 强度 | 能力 |
| --- | ---: | --- |
| Balrog | 5 | 若在 Caradhras，远征队从 Eregion 走 Moria 到 Fangorn 时，Balrog 可揭示并在战斗前击败该远征队角色。 |
| Shelob | 5 | 若 Shelob 在 Gondor 外击败远征队角色，则返回 Gondor；若 Gondor 被远征队占据或索伦方已满，则 Shelob 被击败。 |
| Witch King | 5 | 可横向攻击；不能在山地横向；若横向攻击 Frodo，Frodo 可退到 Witch King 原位置。 |
| Flying Nazgul | 3 | 可飞到任意“正好有 1 个远征队角色、且无己方角色”的区域攻击；否则按普通路线移动。 |
| Black Rider | 3 | 可沿索伦前进方向移动任意多格去攻击；路径不能穿过敌人或已满的索伦区域。 |
| Saruman | 4 | 若战斗进入出牌阶段，索伦可选择不出战斗牌，只比较人物强度。 |
| Orcs | 2 | 每个索伦回合第一次由 Orcs 主动攻击时，立即击败被攻击的远征队角色，除非远征队文字先阻止。 |
| Warg | 2 | 战斗中远征队人物文字无效。 |
| Cave Troll | 9 | 出牌时索伦战斗牌被忽略，但仍会打出并弃置。 |

## 开战即生效能力顺序

代码中的开战能力处理顺序为：

1. 若不是 Warg，使远征队开战文字生效：
   - Merry 击败 Witch King。
   - Legolas 击败 Flying Nazgul。
   - Gimli 击败 Orcs。
   - Boromir 与对手同归于尽。
2. 再处理索伦开战文字：
   - Orcs 第一次主动攻击立即击败目标。

## 战斗牌

双方各有 9 张战斗牌。战斗牌打出后进入弃牌堆；若手牌为空，会回收弃牌堆。

### 远征队战斗牌

| 卡牌 | 类型 | 数值 | 效果 |
| --- | --- | ---: | --- |
| 1 | 数字 | 1 | 加到远征队角色强度。 |
| 2 | 数字 | 2 | 加到远征队角色强度。 |
| 3 | 数字 | 3 | 加到远征队角色强度。 |
| 4 | 数字 | 4 | 加到远征队角色强度。 |
| 5 | 数字 | 5 | 加到远征队角色强度。 |
| Magic | 文字 | 0 | 可从己方弃牌堆选择一张牌替换 Magic 作为有效牌。若弃牌堆为空则不能替换。 |
| Noble Sacrifice | 文字 | 0 | 若未被索伦之眼取消，双方角色都被击败。 |
| Elven Cloak | 文字 | 0 | 若索伦打出数字牌，索伦数字强度视为 0。 |
| Retreat | 文字 | 0 | 若有合法后退位置，远征队角色后退并结束战斗。 |

### 索伦战斗牌

| 卡牌 | 类型 | 数值 | 效果 |
| --- | --- | ---: | --- |
| 1 | 数字 | 1 | 加到索伦角色强度。 |
| 2 | 数字 | 2 | 加到索伦角色强度。 |
| 3 | 数字 | 3 | 加到索伦角色强度。 |
| 4 | 数字 | 4 | 加到索伦角色强度。 |
| 5 | 数字 | 5 | 加到索伦角色强度。 |
| 6 | 数字 | 6 | 加到索伦角色强度。 |
| Magic | 文字 | 0 | 可从己方弃牌堆选择一张牌替换 Magic 作为有效牌。若弃牌堆为空则不能替换。 |
| Eye of Sauron | 文字 | 0 | 若远征队打出文字牌，则取消远征队文字牌效果。 |
| Retreat | 文字 | 0 | 若有合法横向位置，索伦角色横向撤退并结束战斗。 |

### 战斗牌细节

- Magic 替换顺序按 `magicPending` 队列处理，索伦 Magic 在远征队 Magic 前。
- Gandalf 参与且战斗进入出牌阶段时，索伦先选牌并揭示，然后远征队选牌。
- Cave Troll 参战时，索伦战斗牌的数值和文字不生效，但仍被打出并弃置。
- Warg 参战时，如果远征队打出文字牌，远征队牌值视为 0。
- Eye of Sauron 会在远征队文字牌生效前取消其文字。
- 若 Retreat 进入撤退阶段，撤退成功后弃置双方已打出的战斗牌并结束战斗。

## 特殊卡

每方开局从自己的 4 张特殊卡中选择 2 张。特殊卡使用后进入 used，不会再回到 available。

### 远征队特殊卡

#### Shadowfax

时机：远征队自己回合、战斗外、正常移动前。

效果：

- 选择一个远征队角色，向前移动一格。
- 允许使用远征队特殊路线。
- 之后同一个角色必须进行一次正常移动。
- 若 Frodo 用 Shadowfax 进入 Mordor，立即获胜，不再要求后续正常移动。
- 不能进入有敌人的区域；不能超过己方容量。
- 若 Shadowfax 经 Moria 从 Eregion 到 Fangorn，且 Balrog 在 Caradhras，Balrog 可在战斗前击败该角色。

#### Gandalf the White

时机：远征队自己回合、战斗外、正常移动前；使用后跳过本回合。

条件与效果：

- Gandalf 必须已被击败。
- Fangorn 不能有索伦角色，且远征队在 Fangorn 未满。
- 将 Gandalf 复活到 Fangorn，并隐藏。

#### A King Revealed

时机：远征队自己回合、战斗外、正常移动前；使用后跳过本回合。

条件与效果：

- Aragorn 必须存活。
- 揭示 Aragorn。
- 选择一个存活的索伦角色，强制索伦下回合必须移动该角色。

#### Gwaihir the Windlord

时机：战斗开始时，若远征队拥有该卡且索伦角色不是 Warg。

效果：

- 远征队可用 Gwaihir 让参战远征队角色立即撤退。
- 撤退位置包括合法后退位置和合法横向位置。
- 使用后战斗结束。
- 若拒绝使用 Gwaihir，则继续处理 Frodo/Pippin 撤退、开战能力、出牌等后续流程。

### 索伦特殊卡

#### Palantir

时机：索伦自己回合、战斗外。

效果：

- 选择一个非 Shire 区域。
- 该区域必须有远征队角色。
- 揭示该区域所有远征队角色，直到索伦本回合结束。

#### Recall to Mordor

时机：索伦自己回合、战斗外、正常移动前；使用后跳过本回合。

条件与效果：

- 不能处于 A King Revealed 的强制移动状态。
- Mordor 不能有远征队角色。
- Mordor 中索伦角色数量必须小于 4。
- 选择一个索伦角色，将其放回 Mordor。

#### The Dark of Mordor

时机：索伦自己回合、战斗外、正常移动前。

效果：

- 选择一个索伦角色，沿普通索伦前进路线移动一格。
- 该特殊移动不能进入有敌人的区域，不能超过己方容量。
- 之后必须由另一个索伦角色进行正常移动。

#### Crebain of Dunland

时机：索伦自己回合、战斗外、正常移动前；使用后跳过本回合。

条件与效果：

- 不能处于 A King Revealed 的强制移动状态。
- 选择一个存活的远征队角色。
- 该角色永久揭示。

## 回合结束与临时揭示

回合结束时：

- 清除本回合移动状态。
- 清除 pending normal move。
- Orcs 的“本回合第一次攻击”状态重置。
- 临时揭示按规则清理。
- 若下一方没有合法移动，对方获胜。

## 当前实现中的注意点

- 本文档描述的是项目内的实现规则，不保证完全等同于实体桌游原版。
- 有些能力的判定顺序由代码实现决定，例如风王关赫先于 Frodo/Pippin 战斗开始撤退。
- 特殊卡选择和隐藏信息展示由 UI 与 private view 进一步处理，规则核心在 `public/game.mjs`。
