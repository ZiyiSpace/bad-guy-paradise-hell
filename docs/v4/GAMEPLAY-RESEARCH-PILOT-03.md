# 玩法研究记录 · Pilot 03 · 2026-12-03

## 基线与发现
基线 5aa48512c0a5d35b187447c45f8eb79176ef4d96，上一轮 CI 47073173919 成功。审阅 30 个原创房间的路线和事件：27 关参考路线仅有向右方向操作（其中若干还含等待）；1-1-2、1-2-2、1-5-2、1-5-4 反复使用早跳惩罚；1-1-4、1-3-5、1-4-5 重复追击；1-1-5、1-5-5 重复逃跑门。优先替换重复的行为模式而非堆陷阱。

## 参考与提炼
- Level Devil，Poki：https://poki.com/en/g/level-devil （平台页说明规则突变、移动出口及突然陷阱；页面报告超过三百万赞）。提炼：三键不变，世界规则变。用于 1-5-2 的能力反转，不复刻原关卡。
- Level Devil 官方：https://playleveldevil.com/ （短关、反预期）。用于保持快速理解、短回合及可重试。
- Trap Adventure 2，Washington Post 2018-01-25：https://www.washingtonpost.com/news/morning-mix/wp/2018/01/25/brilliant-but-cruel-this-insanely-difficult-video-game-will-make-you-want-to-smash-your-phone/ （报道首关第三块落脚台突然出刺）。提炼：已建立的预期被后续行为推翻。用于 1-3-5 把追击物变成钥匙、1-5-4 把陷阱变成工具；不是复刻具体关卡。
- Full Motion Alchemist，itch.io：https://blovarsk.itch.io/full-motion-alchemist （通过操作改变环境/生成平台的游戏 jam 原型）。提炼：造路与跑酷融合。用于 1-5-4 撞出桥，沿用头顶砖判定，无新增按钮。
- How To Move?!，itch.io：https://itch.io/jam/acerola-jam-0/rate/2579853 （周期性改变操作规则，评论也指出适应成本）。本批采用确定的落地触发，避免任意时间切换控制。
- X 搜索未获得足够可靠的具体机制素材，本轮不声称已验证 X 热门视频，也未逐帧试玩上述所有参考。

## 预评估（设计假设，非真人评分）
1-3-5：中段高潮，预期逃跑→停下跳过追兵→敌人开启闸门；有等待压力，必须验证动态起跳窗口。
1-5-2：规则章的换气关，预期普通跳→弱跳→超跳；以跨度和反馈区别于早跳惩罚；低操作精度、较高规则新鲜度。
1-5-4：规则章后段，预期隐藏砖是坏事→主动撞砖生成桥；需观察桥出现、门解锁，避免文字过度剧透。
