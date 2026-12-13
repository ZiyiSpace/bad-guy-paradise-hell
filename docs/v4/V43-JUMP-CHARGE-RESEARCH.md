# 第十二门研究：跳跃资源叛变
基线 92237c612c005c22bedc08161fb9dc19abbbe80d（Alpha.5，55原创关已上线，CI 49063833077、Pages 49063847571成功）。只提交独立研究脚本和数据；不改正式LEVELS、引擎或预览发布。参考 Charge Kid https://eldskald.itch.io/charge-kid（跳跃资源）；Jump N Drop https://katielg.itch.io/jump-n-drop（跳跃留下资源与逆向回程）；I Wanna Maker Jump Refresher https://readonly.wiki/w/I%20Wanna%20Maker（空中二段跳刷新），公开资料阅读，不是完整实机拆解。
已有jumpBudget和airJumps；原型通过独立模块内存补丁新增 opt-in jumpCharge 动作，限定有jumpChargeMax且预算不为null才生效；支持增减、上限/下限、可选刷新空中跳跃。一次性传感器，重置恢复，不改变普通跳跃或旧关。
56 仅1次跳跃预算，跨第一缺口后获得补给才能跨第二缺口。57 地面假补给扣除资源、空中真补给恢复资源，需在正确起跳弧线上取得。58 400单位缺口，需要两次原有跳跃和一次空中补给刷新之后的第三跳；无补给或仅补预算而不刷新空中次数均无法完成参考路线。三频率参考与重试状态通过；位置±10联合扫描、周期盲跳及反例见JSON。仅为机制原型，未完成正式五关，尤其前56与此前1-2-2预算机制仍需差异化；59候选借用Jump N Drop，主动留下资源再回收，须先研究真实落点与唯一回收；60组合预算、空中补给、回程规则反转。没有人工试玩、图形、真机、音效或完整222回归。下一阶段先解决联合扰动失败与盲策略捷径，再开发59/60，最后合入。
```sh
node scripts/research-v43-jump-charge.cjs
```
