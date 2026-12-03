# Alpha.6 玩法深化与预评估

基线 ec9a1db7da0b1c3201ee651b38aae75c1efc12db；Alpha.5 CI 47105495139、预览发布 47105527926 均通过。

## 研究依据（页面研究，不宣称逐关试玩）
- Level Devil https://poki.com/en/g/level-devil ：反直觉变化与移动目标，保留三键和短回合。
- SUPERHOT https://superhotgame.com/superhot ：玩家行为影响世界状态；不是移植时间规则，而是钟种对玩家靠近/退让响应。
- VVVVVV https://store.steampowered.com/app/70300/VVVVVVv/?l=english 与 Gravisquare https://rob1221.itch.io/gravisquare ：让重力切换影响路径而非仅动画；采用两个局部跳跃翻转区，不改变其他关卡控制。
- Baba Is You https://store.steampowered.com/app/736260/Baba_Is_You ：操作改变环境规则；摆渡平台停靠后反向操作召回第二块平台。
X 搜索没有获得足够可靠的具体机制素材，不编造参考。

## 设计预评估
1-4-5：追逐奖励→发现追不到→反向退让→收集；与1-5-3松手不同，实际需要方向改变。提示在逃离后出现，避免纯盲猜。
1-5-5：天花板→孤岛→天花板→地面，需要两次主动重力切换；门解锁依赖第二次切换，末尾保留近身刺。
1-6-5：摆渡到站→发现断路→反向召回平台→跨越；反向输入不增加按钮，站稳后提示，避免误以为软锁。
三关都是章节收尾；优先机制决策而非精度，后续真人评审仍必要。
