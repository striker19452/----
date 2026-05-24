# AI 智能升级规划

本文记录《魔戒对决》电脑玩家的后续升级路线。当前 AI 位于 `public/ai.mjs`，已经具备合法行动选择、启发式评分、浅层模拟、隐藏信息知识模型和战斗牌评分。后续开发目标是在保留现有架构的基础上，逐步提升搜索深度、隐藏信息处理和调试可观测性。

## 实施状态

- 已完成：阶段 1，`chooseAiAction(game, side, { debug: true })` 可返回候选行动分数、分解项和说明标签。
- 已完成：阶段 2，`normal / hard / expert` 均已接入战略 beam search；配置分别为 depth 2 / beam 4、depth 3 / beam 6、depth 4 / beam 8。
- 已完成：难度配置入口，封面和游戏内顶部都可以选择 `easy / normal / hard / expert`，电脑局会沿用当前选择。
- 已完成：阶段 3，`hard` 使用 8 个、`expert` 使用 16 个确定性隐藏身份样本做平均评估，并对高方差样本进行风险惩罚；采样不改变真实局面。
- 已初步完成：阶段 4，新增 `battleEquity` 统一评估层，输出预期分、击杀率、同归率、死亡风险、关键角色风险和资源成本，并接入攻击估算、战斗牌评分和 debug 输出。
- 已初步完成：阶段 5，新增目标热力图层，护戒队会围绕佛罗多路线和护卫位置评分，索伦会围绕佛罗多嫌疑、Shadowfax 出口、堵点和夏尔压力评分；热力图已接入状态评估、移动评分和 debug 输出。
- 已完成：阶段 6，难度分层集中到搜索配置，`easy` 保留高随机低成本，`normal / hard / expert` 逐级增加搜索深度、beam 宽度、隐藏样本和风险敏感度；搜索带软时间预算，超时后用当前启发式补完候选。
- 已初步完成：阶段 7，新增 `test/ai-selfplay.mjs` 和 `npm run selfplay`，可按固定 seed 跑 AI 自我对弈并统计胜率、平均行动数、决策耗时、胜利原因、佛罗多死亡/进魔多、夏尔胜利、Sam 死亡、Frodo 首次离开夏尔时机、Frodo 死亡位置、特殊牌和战斗牌使用；支持 `--suite=normal,hard,expert` 横向比较难度曲线。
- 已初步完成：护戒队资源保留调参，Frodo 存活时会降低非 Frodo/Sam 使用 Shadowfax 的优先级，避免高级 AI 过早消耗关键逃生/冲刺资源。
- 已初步完成：Frodo/Sam 协同调参，局面评估会惩罚 Frodo 与 Sam 脱节、Frodo 孤身进山地和低压力下过早离开夏尔；hard/expert 会更重视这些风险。AI 也会避免在 Frodo 仍在夏尔时用 Shadowfax 把 Sam 送到前线。
- 已初步完成：护戒队策略模式分流，Fellowship 现在会在 `protectFrodo / stable / mordorRun / skirmish` 之间切换，用不同权重评估 Frodo 推进、Sam 护卫、外围换子和资源保留。
- 已初步完成：hard 生存调参，显著惩罚 Frodo 还在夏尔时用 Shadowfax 把 Sam 送离护卫位置，也惩罚 Sam 离开 Frodo 去主动撞强敌；短样本 hard 已能出现护戒队进魔多胜局。
- 已初步完成：Frodo 撤退质量调参，Frodo 无 Sam 支援时会避免用 Retreat/Gwaihir 退入非终点山地，尤其是附近有 Balrog、Warg、Saruman、Black Rider、Flying Nazgul 或 Sauron 仍有 Eye 时。
- 已初步完成：Frodo 战斗牌生存调参，`fretreat` 出牌评分会提前计算可撤退落点质量；危险山地、附近猎手和 `Eye of Sauron` 概率都会降低 Retreat 价值，`fmagic` 从弃牌堆拿回 Retreat 时也复用同一套撤退质量评分。
- 已完成：自我对弈脚本参数解析增强，`--suite normal,hard --games 3` 和 `--suite=normal,hard --games=3` 两种写法都可用，避免调参时误跑默认配置。
- 已完成：自我对弈脚本评估增强，新增 `--max-ms` 墙钟预算，避免长样本被外部命令超时直接杀掉；输出新增 p95 决策耗时和 skipped 统计，便于区分整体变慢和少数极慢步。
- 已完成：电脑 AI 思考移入 Web Worker。客户端主线程不再用 `chooseAiAction` 判断电脑是否可行动，只用 `legalActions` 做轻量检查；真正搜索在 `public/ai-worker.mjs` 中异步执行，避免 hard/expert 搜索阻塞 UI。
- 已初步完成：Shadowfax 高回报门槛调参。评分会模拟 Shadowfax 后的正常移动，优先识别 Frodo 直冲 Mordor、Merry 击杀 Witch-king、Aragorn/Gandalf 等强角色追杀 Warg；Frodo 无胜机时不会轻易从夏尔消耗 Shadowfax。
- 已初步完成：Warg 战略保存调参。Sauron 会提高 Warg 对已知/疑似 Frodo 的追猎价值，并降低 Warg 撞已知非 Frodo 目标的收益，避免把 Warg 当普通攻击子消耗。
- 已初步完成：Frodo 观察窗口调参。Frodo 在 Warg 远离、半场落点安全、Sam 能支援且 Shadowfax 路线未被卡死时，会正常离开夏尔进入 Cardolan / Arthedain 等 staging square；若 Warg 已知且能卡住两侧出口，则优先等待或让 Sam 先动。
- 已初步完成：中盘 Moria/Fangorn 连续冲刺调参。Frodo 在 Cardolan / Eregion / Fangorn 路线上会更重视 Shadowfax 保留和连续推进；若 Balrog 卡住 Caradhras，则会避免把 Shadowfax 浪费在低回报移动上。
- 已初步完成：队友处理 Warg 协同调参。Sam 会更重视回到 Frodo 身边，Aragorn/Gandalf/Boromir 等强角色会更愿意利用普通移动或高回报 Shadowfax 线路威胁 Warg。
- 已初步完成：Sam 挡刀质量调参。`replaceWithSam` / `revealFrodoForSam` 不再是固定偏好，而会估算 Sam 对当前敌人的击杀率、生存率、Frodo 是否处于终局压力、以及拒绝后 Frodo 是否有干净退路；低风险敌人仍会保护 Frodo，高风险强敌且 Frodo 可撤退时会倾向保住 Sam。
- 已初步完成：魔多黑暗封退路调参。Sauron 会识别已知 Frodo 的横向撤退线，如果 Dark of Mordor 可以先堵住最后退路，并保留 Warg/其他猎手随后攻击，会把这类行动提升到即时战术优先级；普通局面仍保留“直接打已知 Frodo”的优先级。
- 已初步完成：隐藏身份概率记忆。`game.aiMemory.sauron.frodoRegions` 会记录 Sauron 对 Frodo 所在区域的概率；当已知 Frodo 混入隐藏同格后，若有隐藏护戒棋子离开，会按隐藏棋子数量把概率拆分到出发格和目标格。AI 的 Frodo 嫌疑评分会使用这层记忆，但不会直接读取真实隐藏身份。
- 已初步完成：Orcs 针对 Gandalf 调参。Sauron 会把 Gandalf 视为护戒队主要战力之一；当 Orcs 能攻击已知 Gandalf 时，移动层、即时战术层和匹配加成都给予高优先级，同时仍保留 Orcs 避免撞 Gimli 的负向规则。
- 已初步完成：Orcs 攻击 Frodo+Sam 组合调参。AI 现在区分 Orcs 首攻命中 Frodo 与命中 Sam 的不同收益：命中 Frodo 时，如果 Frodo 可干净撤退，Frodo 倾向拒绝 Sam 替换并消耗 Orcs 首攻；命中 Sam 时按 Sam 高概率死亡估值，Sauron 会更愿意选择已亮明的 Sam。
- 已初步完成：hard/expert Frodo 夏尔观察纪律。高级难度下，如果 Warg 仍隐藏或疑似近处，Frodo 会更倾向留在夏尔观察，让 Sam/队友先行动；normal 仍保留 Warg 已知且远离时从 Cardolan/Arthedain 出门的节奏。
- 已初步完成：Sam 早期护卫生存纪律。hard/expert 下，如果 Frodo 与 Sam 仍在 Shire 且 Warg 未知，Sam 不再轻易离开 Shire 当早期侦察/诱饵；Sam 被 Orcs 打中且 Orcs 首攻仍在时，会识别为必死战斗，避免为低收益战斗暴露 Frodo。
- 已初步完成：hard/expert 观察耐心调平。Frodo 在 Shire 的严格观察窗口只覆盖早期行动；若 Warg 仍未现身但行动序列已经进入中盘，hard/expert 会允许 Frodo 进入 Cardolan / Arthedain 等安全中转点，避免无限等待。观察期内如果没有其他队友可动，也会优先禁止 Sam 早期离队和 Frodo/Sam 低收益 Shadowfax，而不是退回随机乱冲。
- 已初步完成：白袍甘道夫安全网调参。战斗 equity 会把可用 `Gandalf the White` 视为 Gandalf 的“第二条命”，降低 Gandalf 阵亡的永久损失估值，但仍保留节奏成本；hard debug 测试确认有白袍时 Gandalf 清理 Warg 的候选分显著高于无白袍时。
- 已初步完成：Sam 撤退空间调参。Sam 的移动评分不再只看贴近 Frodo 或主动换子，也会识别 Frodo 的后撤、横向撤退和 Shadowfax 冲刺出口；当 Sam 站到 Fangorn -> Gondor / Dagorlad 等关键出口时，会被视为给 Frodo 留出撤退/冲刺空间，离开已守住的关键出口也会被惩罚。
- 已初步完成：Sam 早期诱饵风险调参。Sam 走到 Frodo 同格时，如果该格在早期路线且 Warg/Orcs/黑骑士等猎手能立即攻击，AI 会把这种“贴身护卫变成诱饵”的风险前移到战术评分；Sam 使用 Shadowfax 贴到同一危险格时也复用同一风险惩罚。
- 最近验证：`npm test` 通过；`node --check public/ai.mjs` 和 `node --check test/game.test.mjs` 通过；`node test/ai-selfplay.mjs --suite=normal,hard --games=5 --max-actions=650 --max-ms=300000` 中 normal 为 Fellowship 2/5、Sauron 3/5，hard 为 Fellowship 1/5、Sauron 4/5；hard Frodo 首次离开夏尔约 34，Sam 死亡 3/5，出现 1 局 Mordor 胜利。Sam 仍死 3/5，但 hard 的死亡地点不再集中在 Cardolan/Arthedain，转为 Fangorn/Shire/Eregion，说明早期同格诱饵风险有所缓解但中后段护卫战斗仍需继续调。
- 后续调参：hard/expert 仍偏索伦，normal 小样本会受 Sam 纪律影响产生波动；已按难度拆分 Sam/Shadowfax 惩罚，并加入白袍甘道夫安全网、Sam 撤退空间评分和 Sam 早期诱饵风险，但还需要继续调试战斗牌选择、Frodo 暴露时机、Sam 在 Shire 的早死、中后段 Sam 护卫战斗存活、以及 Expert 极端步耗时。

## 下一轮开发计划

目标：在现有 AI 架构上继续提高 `hard / expert` 的智能水平，同时避免普通难度变慢或变得过于严苛。下一轮不重写规则引擎，只围绕 `public/ai.mjs`、`test/game.test.mjs` 和 `test/ai-selfplay.mjs` 迭代评分、搜索和回归测试。

### 优先级 A：Frodo 生存与战斗牌选择

问题背景：

- 自我对弈中护戒队仍偏弱，常见失败路径是 Frodo 离开夏尔后被追猎，或在山地撤退后被连续攻击。
- 当前战斗牌评分已经能识别 Eye、Retreat、Cloak、Magic 等牌型，但还需要更精细地区分“能撤退”和“撤退后是否安全”。

开发项：

1. 在 Frodo 战斗牌评分中加入撤退落点质量。
2. 让 `fretreat / fcloak / fmagic / fsacrifice / number card` 的选择同时考虑对方 `Eye of Sauron` 概率、当前敌人身份、Frodo 是否有 Sam 支援、撤退后是否进入高危山地。
3. 增加回归测试：Sauron 明显可能打 Eye 时，Frodo 不应盲目依赖 Retreat；撤退落点安全时仍应保留 Retreat 的价值。
4. 用自我对弈观察 Frodo 死亡位置分布是否从 Misty Mountains / Fangorn 等高危点下降。

验收标准：

- 现有 `fretreat` 有价值的测试仍通过。
- `Eye of Sauron` 高概率场景下，Frodo 能选择数字牌或更稳妥的保命牌。
- `npm test` 通过。
- `npm run selfplay -- --suite=normal,hard --games=5 --max-actions=650` 中 Frodo 非必要山地死亡减少。

### 优先级 B：Frodo / Sam 协同继续调平

问题背景：

- 已经加入 Sam 不应过早离开 Frodo 的纪律，但惩罚太强会让护戒队节奏变慢。
- `normal` 需要保留一定人味和容错，`hard / expert` 才应表现为更纪律化的护卫推进。

用户策略基准：

- Frodo 应该持续观察索伦棋子位置，平常待在己方半场，依赖角色技能和队友保护提高生存概率。
- Frodo 绝不轻易进入山脉；山脉只应在局势已经算清、收益足够高或接近终局冲刺时考虑。
- Warg 对 Frodo 单杀概率高，是 Frodo 战略的最大克星；当 Warg 来抓 Frodo 时，其他护戒角色要积极保护、阻挡或尝试换掉 Warg。
- Frodo 的理想胜法是等待机会，利用 Moria 矿坑路线配合 Shadowfax 做高回报冲刺，甚至直接绝杀。
- Shadowfax 绝不乱用。优先级应大致为：Frodo 必胜冲刺最高；Merry 击杀 Witch-king；己方角色移动 2 步后能大概率杀死 Warg；其他用途必须有明确高回报。
- Sauron 应围绕 Frodo 做围杀，把 Frodo 当成左右滑的“泥鳅”：必须卡住两边逃路，结合地形和索伦棋子形成包围。
- Warg 对 Sauron 具有极高战略价值，应重点保存，用来针对 Frodo，而不是随意消耗在低价值战斗中。

特殊牌策略基准：

- 所有特殊牌都有独特价值，不能当作普通 tempo 工具消耗；只有高回报、终局压力或明确战术窗口才允许使用。
- Gwaihir / 风王：Frodo 自身撤退能力可用时不要用风王；风王应保留给非 Frodo 关键角色救命，或 Frodo 无干净退路且会死的极端场景。
- Shadowfax / 影疾：主要用于 Frodo 必胜冲刺或搏命冲刺；典型打法是主动攻击打开局面，然后用风王换路，接影疾冲 Mordor。也可用于极高回报行动，例如 Merry 击杀 Witch-king，或强角色大概率处理 Warg。
- A King Revealed / 王者显现：用于强迫对手棋子前进，让出 Frodo 的前进路线或终局出口。
- Gandalf the White / 白袍甘道夫：相当于 Gandalf 有第二条命；若可复活，Gandalf 应更主动清扫 Frodo 前进路上的障碍。
- Orcs / 半兽人：Sauron 应把 Orcs 当作针对护戒队主战力的战术刀，尤其优先寻找击杀 Gandalf 的窗口；但仍需避开 Gimli 的克制。
- Orcs 攻击 Frodo+Sam 同格时要细分目标：打中 Frodo 时，Frodo 可以先用自身能力撤退并消耗 Orcs 首攻，之后 Sam 才能正常出牌反击；打中 Sam 时，Sam 基本会被 Orcs 首攻杀死，Frodo 再根据局势决定是否冒险。
- The Dark of Mordor / 魔多黑暗：用于 Sauron 冲刺占领 Shire、抢关键封锁位，或先堵住 Frodo 的横向退路再由 Warg/强猎手击杀。
- Recall to Mordor / 召回魔多：用于召回关键拦截子，重新封锁 Frodo 路线。
- Crebain / 登兰德乌鸦：用于大概率定位 Frodo，而不是随便翻低价值棋子。
- Palantir / 真知晶球：用于探测 Frodo 或高回报敌人，帮助 Sauron 降低隐藏信息不确定性。

隐藏身份记忆基准：

- 对手亮牌后，电脑 AI 应持续记住该身份。
- 洗混后不应完全遗忘，而应维护身份概率。例如 Frodo 亮明后移动到有另一个己方棋子的格子并洗混，Sauron 应记住该格子中每个隐藏 Fellowship 棋子约有 50% 是 Frodo。当前实现已覆盖区域级概率记忆和隐藏移动后的概率拆分，后续可继续扩展到单棋子级身份分布。
- 当 Frodo 概率足够高时，Sauron 可以投入 Warg 进行击杀；概率不足时应优先用 Palantir / Crebain 或卡位压缩逃路。

开发项：

1. 拆分 Sam 跟随、Sam 挡刀、Sam 主动换子的评分。
2. 降低 normal 的硬性惩罚，保留 hard / expert 的协同压力。
3. 让 Sam 在 Frodo 已暴露、或 Sauron 强威胁接近时优先回护；在 Frodo 安全、敌方关键子暴露时允许主动换子。
4. 增加测试覆盖 Sam 离开、Sam 回护、Sam 换子三个场景。

验收标准：

- normal 不会明显卡在夏尔附近。
- hard / expert 不会频繁把 Sam 用 Shadowfax 送离 Frodo。
- 自我对弈中 `Frodo first exit action` 不应过早也不应无限拖延。
- Sam 死亡率不应因为 Frodo 延迟出门而飙升；护卫目标应从“替 Frodo 死”进一步升级为“阻挡、威胁 Warg、创造撤退空间”。

### 优先级 C：Expert 时间预算与渐进加深

当前估计：

- 现有实现中 `expert` 是 depth 4 / beam 8 / 16 hidden samples / 1500ms soft budget。
- 在普通移动阶段，Expert 体感目标是 1.2-1.5 秒内给出行动。
- AI 搜索已经迁移到 Web Worker，UI 响应不再直接受搜索阻塞；但为了避免玩家等待过久，Expert 暂时仍维持 1500ms soft budget。
- 后续如果自我对弈证明 Expert 需要更深思考，可以把 Worker 中的 Expert 放宽到 2000-2500ms，并使用渐进加深返回当前最佳行动。

开发项：

1. 保留当前 1500ms soft budget，不先提高上限。
2. 在 debug / selfplay 输出中继续记录平均耗时和最大耗时。
3. 若 Expert 经常触顶，再优化候选裁剪，而不是直接加时间。
4. 后续若提高 Expert 上限，需要先确认 Worker 结果可取消、切换难度或重开游戏不会套用过期行动。

验收标准：

- `expert` 单步最大耗时大多数情况下不超过 1500ms 软预算太多。
- 超时仍返回合法行动。
- UI 不出现明显无响应。

### 优先级 D：自我对弈基线报告

开发项：

1. 每轮 AI 调参后跑固定 seed 的小样本套件。
2. 至少记录 `normal / hard`，关键版本再加入 `expert`。
3. 把观察重点放在胜率之外：Frodo 死亡地点、Sam 死亡率、Frodo 首次离开夏尔、Mordor 胜利次数、Shire 胜利次数。

建议命令：

```text
npm test
npm run selfplay -- --suite=normal,hard --games=5 --max-actions=650 --max-ms=300000
npm run selfplay -- --suite=normal,hard,expert --games=3 --max-actions=800 --max-ms=300000
```

验收标准：

- 调参前后有可比较数据。
- 若胜率变好但行为变得奇怪，需要优先修正行为。
- 不把小样本胜率当作唯一结论。

### 暂不做

- 暂不引入神经网络或外部模型。
- 暂不把 AI 写成完全独立的新引擎。
- 暂不让 Expert 读取真实隐藏身份来“作弊”。
- 暂不为了增强 AI 而改动 `public/game.mjs` 的规则语义。

## 当前基线

- 入口：`chooseAiAction(game, side, options)`。
- 合法行动：复用 `public/game.mjs` 的 `legalActions`，AI 不重复实现规则。
- 模拟行动：使用 `structuredClone(game)` 克隆局面，再通过 `applyAction` 试走。
- 难度：当前 UI 默认 `normal`，`easy` 有较高随机率，`normal / hard / expert` 使用集中化搜索预算。
- 设置阶段：使用预设特殊牌组合和布阵方案。
- 普通移动：通过 `evaluateState`、`tacticalActionScore`、策略权重和危险惩罚打分。
- 战斗阶段：专门评估战斗牌、Magic、Saruman、Gandalf、Gwaihir、Sam、撤退等阶段。
- 隐藏信息：使用 `knowledgeFrom`、佛罗多嫌疑位置推测和高难度确定性样本，避免完全全知。

## 设计原则

- 规则仍只由 `public/game.mjs` 决定，AI 只能在合法行动中选择。
- 每次升级都必须可测试、可回退、可解释。
- 先提升可观测性，再提升搜索复杂度。
- 不让 AI 在普通难度下明显卡顿；高级难度允许短暂思考，但不阻塞 UI 体验。
- 保持公平隐藏信息模型，专家难度也不直接读取对手私密身份来决策。

## 阶段 1：AI 调试解释

目标：让 AI 能输出每个候选行动的分数来源，方便后续调参。

建议接口：

```js
chooseAiAction(game, side, {
  difficulty: "normal",
  debug: true
});
```

可返回：

```js
{
  action,
  candidates: [
    {
      action,
      score,
      tactical,
      state,
      conservation,
      notes: ["hunt frodo", "blocks chokepoint"]
    }
  ]
}
```

验收标准：

- 默认调用仍只返回 action，不影响现有客户端。
- debug 模式能列出主要候选行动和最终选择原因。
- 测试覆盖 debug 输出结构，但不锁死全部数值细节。

## 阶段 2：Beam Search

目标：让 AI 从“看一步”升级为“能看短期计划”。

推荐配置：

```text
normal: depth 2, beam 4
hard: depth 3, beam 6
expert: depth 4, beam 8
```

实现思路：

- 每一层先用现有启发式筛出前 N 个候选。
- 对候选使用 `applyAction` 模拟。
- 轮到对手时取最不利回应，轮到自己时取最佳延续。
- 战斗阶段可以使用更小 beam，避免分支爆炸。

验收标准：

- `normal` 单步耗时通常低于 800ms。
- `hard` 单步耗时通常低于 1500ms。
- AI 能避免部分“一步看起来好、下一步明显亏”的行动。

## 阶段 3：隐藏信息采样

目标：让 AI 在隐藏棋子局面中更像人类推理，而不是只用单一猜测。

实现思路：

- 根据当前可见信息生成多个可能身份世界。
- 每个世界必须满足已揭示、永久揭示、阵营、存活、位置等约束。
- 对同一行动在多个样本中评分。
- 最终分数使用平均值，并对高方差行动增加风险惩罚。

建议配置：

```text
normal: 0-4 samples
hard: 8 samples
expert: 16-32 samples
```

评分公式可以先用：

```text
score = average(sampleScores) - riskWeight * standardDeviation(sampleScores)
```

验收标准：

- 索伦不会稳定做出依赖全知佛罗多位置的行动。
- AI 能在关键时刻合理使用 Palantir / Crebain 降低不确定性。
- 隐藏信息采样有固定随机种子或确定性排序，测试结果可重复。

## 阶段 4：战斗 Equity

目标：把战斗评估从“牌面启发式”升级为“对局收益评估”。

建议新增概念：

```js
battleEquity(game, side, ownPiece, enemyDistribution, handState)
```

输出可以包含：

```js
{
  expectedScore,
  winChance,
  tradeChance,
  deathRisk,
  keyPieceRisk,
  resourceCost
}
```

用途：

- 移动前判断是否值得攻击隐藏角色。
- 战斗中选择战斗牌、Magic 替换或撤退。
- 评估黑骑士、飞行戒灵、甘道夫、莱戈拉斯、金雳、座狼等克制关系。

验收标准：

- AI 不再频繁用关键索伦角色盲撞高风险隐藏护戒角色。
- 佛罗多战斗时更重视生存，而不是只比较即时胜负。
- 战斗牌选择能体现资源保留和关键局面投入。

## 阶段 5：目标热力图

目标：让 AI 具有更稳定的战略方向。

护戒队热力图：

- 佛罗多到魔多的路线价值。
- 索伦威胁区。
- 可挡刀、开路、诱敌的己方角色位置。
- Shadowfax / Gwaihir 的突破潜力。

索伦热力图：

- 佛罗多嫌疑位置。
- 夏尔冲刺路线。
- 中线堵点控制。
- 关键克制角色的部署位置。

验收标准：

- 索伦能更主动地堵 Dagorlad / Gondor / Fangorn / Mirkwood 等关键点。
- 护戒队能更稳定地围绕佛罗多推进，而不是分散移动。
- 特殊牌使用更贴合战略目标。

## 阶段 6：难度分层

最终建议：

```text
easy:
  depth 1
  high randomness
  no hidden samples
  occasional card waste

normal:
  depth 2
  beam 4
  simple hidden inference
  stable special card use

hard:
  depth 3
  beam 6
  8 hidden samples
  stronger battle equity

expert:
  depth 4
  beam 8
  16-32 hidden samples
  risk-sensitive scoring
  stronger resource conservation
```

UI 默认仍建议使用 `normal`。`expert` 应作为可选项。

## 思考时间预算

推荐体感目标：

```text
easy: 100-300ms
normal: 300-800ms
hard: 800-1500ms
expert: 1200-2500ms
```

如果 AI 仍运行在浏览器主线程，`expert` 建议硬上限 1500ms。若迁移到 Web Worker，可放宽到 2500ms。

推荐使用时间预算，而不是固定搜完：

```js
{
  maxThinkMs: 1500,
  minDepth: 2,
  maxDepth: 4,
  beam: 8,
  samples: 16
}
```

原则：

- 先快速得到一个可用行动。
- 时间允许时逐步加深。
- 时间到达预算后返回当前最佳行动。

当前实现：

- `normal`: depth 2 / beam 4 / 0 samples / 800ms soft budget。
- `hard`: depth 3 / beam 6 / 8 samples / 1500ms soft budget。
- `expert`: depth 4 / beam 8 / 16 samples / 1500ms soft budget。
- 预算是软上限：递归搜索和顶层候选都会检查时间，超时后用当前启发式补完剩余候选，保证总能返回合法行动。

## 阶段 7：自我对弈评估

目标：用数据调 AI，而不是只靠手感。

建议增加脚本：

```text
npm run selfplay
node test/ai-selfplay.mjs --games=20 --difficulty=expert --max-actions=800
node test/ai-selfplay.mjs --suite=normal,hard,expert --games=10 --max-actions=800
```

统计指标：

- 阵营胜率。
- 平均回合数。
- 佛罗多进入魔多胜率。
- 佛罗多死亡率。
- 索伦三子入夏尔胜率。
- 特殊牌使用率。
- 战斗牌平均保留和消耗。
- 各难度平均决策时间和最大决策时间。
- Sam 死亡率、Frodo 首次离开夏尔的平均行动号、Frodo 死亡位置分布。
- 是否出现重复、无聊或明显非人类策略。

验收标准：

- 新版本 AI 对旧版本有稳定胜率提升。
- 双方胜率不会因某个启发式失衡而极端偏斜。
- 关键修复和策略优化都有对应回归测试。

## 推荐开发顺序

1. AI debug 分数解释。
2. Beam search。
3. 难度配置入口。
4. 隐藏信息采样。
5. 战斗 equity 重构。
6. 目标热力图。
7. 自我对弈脚本和调参报告。

这条路线的核心是：保留现有启发式 AI，把它逐步变成可观察、可搜索、可采样、可评估的 AI。
