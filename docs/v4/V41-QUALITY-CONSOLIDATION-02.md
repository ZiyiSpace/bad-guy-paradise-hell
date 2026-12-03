# V4.1 Alpha.6 品质收敛（第二批）

只重构三个高潮关，保持全部222 ID、全局默认物理、已确认美术体系与发布隔离。三种上下文提示使用现有画布，无新增操作按钮。

## 提交前实测
- 前30关在30/60/120Hz输入下，90/90参考路线回放通过；本批9/9。
- 三关联合位置扰动均为每频率27/27；三处分别±10、0，共243组。本轮完整累计专项脚本在隔离JS运行时通过（不是Node CI）。
- 删除关键动作/跳过决策、直接跑及周期跳跃反例纳入CI。周期跳跃若确实触发全部重力切换并解锁出口，视为合法偶然解而非绕过机制。
- 实测记录：
- 1-5-5 pilot04 windows 14/10/20
- V4.1 pilot 04: six winning replays, 18 negative probes, four tolerance scans.
- 1-1-2 joint thresholds 30:24/27 60:27/27 120:27/27
- 1-1-4 joint thresholds 30:24/27 60:27/27 120:27/27
- 1-2-3 joint thresholds 30:27/27 60:27/27 120:27/27
- 1-3-5 joint thresholds 30:3/3 60:3/3 120:3/3
- 1-4-2 joint thresholds 30:9/9 60:9/9 120:9/9
- 1-4-5 joint thresholds 30:27/27 60:27/27 120:27/27
- 1-5-2 joint thresholds 30:9/9 60:9/9 120:9/9
- 1-5-3 joint thresholds 30:3/3 60:3/3 120:3/3
- 1-5-4 joint thresholds 30:81/81 60:81/81 120:81/81
- 1-5-5 joint thresholds 30:27/27 60:27/27 120:27/27
- 1-6-3 joint thresholds 30:27/27 60:27/27 120:27/27
- 1-6-5 joint thresholds 30:27/27 60:27/27 120:27/27
- Alpha.5 joint threshold regression and release-at-wall recovery passed.
- 1-4-5 Alpha.6: 44 blind patterns, legal accidental successes []
- 1-5-5 Alpha.6: 44 blind patterns, legal accidental successes ["24/3","24/6","24/12","24/18","48/3","48/6","48/12","48/18","48/24"]
- 1-6-5 Alpha.6: 44 blind patterns, legal accidental successes []
- 已添加浏览器状态截图采样，等待实际Chromium执行。尚无真人试玩或人工截图审美验收，不以自动化代表趣味评分。
- 下批 Alpha.7：1-3-5、1-4-2、1-5-2、1-6-3表现力优化；累计12样板不增加编号。
