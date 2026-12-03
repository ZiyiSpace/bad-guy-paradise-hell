# V4.2 Pilot 01 P0研究与设计

基线 fc064b2f6bd0580712b0640149589b850e219d26，审计四个P0。实际定向搜索来源：
- One Jump Platformer https://techno-babel.itch.io/one-jump-platformer ：每关一次跳跃。1-2-2采用可见假坑填平、后段真坑，强调保留资源。仅成功起跳消耗资源；显示真实剩余次数。
- One Jump https://konstipower-games.itch.io/one-jump ：跳离支撑即消失。1-3-2采用跳离前台时下落并显现下一台，取消倒计时精度压力。
- Braid World 4 https://strategywiki.org/wiki/Braid/World_4%3A_Time_and_Place ：行为决定环境状态。1-6-2仅提炼因果反馈，不移植倒流时间：起跳召回，落脚运送；作为1-6-5反向召回前置教学。
- Jump Switch https://zero2death.itch.io/jump-switch ：跳跃切换平台。1-6-4第一次跳使桥远离，第二次使桥回来；需要松键后的新按键边沿。原型初始30Hz联合63/81，参考路线显式松键及桥宽调整后81/81。
均为页面机制研究，非逐关试玩、非流行度证明，不复制商业素材。保留三键、固定镜头、快重试。没有新增资源文件。
