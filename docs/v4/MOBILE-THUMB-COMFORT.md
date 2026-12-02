# V4.0.1 Alpha.2 — 横屏拇指舒展布局
## 调研
Apple Game controls HIG: https://developer.apple.com/design/human-interface-guidelines/game-controls
Playdigious 的 Dead Cells 移植复盘：https://www.gamedeveloper.com/design/porting-i-dead-cells-i-to-mobile-an-in-depth-breakdown
Halfbrick 自定义 Dan the Man 操作：https://www.youtube.com/watch?v=2lYARVWjGzo
保留数字方向输入而非引入模拟摇杆；默认控制点内收、抬高，实际命中区域连续且不随按下缩放。设置可调整大小56–100 CSS px、边距2–12vw、底部抬高5–22vh/dvh。推荐72px、6vw、11dvh，短屏按高度及宽度自适应。跳跃键比方向键大14px。安全区额外留白。控制偏好保存在地狱版独立命名空间，读取旧大小偏好并保留。
## 输入
左右键无间隙，跨中线3px滞回，允许14–24px手指漂移，离开容差区释放方向；右手长按和左手同时操作，释放、暂停、重试仍采用原有逻辑。不改关卡、物理、成绩规则、PC键盘。11个纯函数输入断言通过；新增 Chromium 触控事件与尺寸、设置持久化自动化验证，等待 CI，非真机验收。不直接更新现有线上站或经典仓库。
