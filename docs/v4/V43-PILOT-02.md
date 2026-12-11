# V4.3.0 Alpha.2 第八门：传送门骗人

基线 279295b911c083e0d52573b136e0c22d89d5041a；Alpha.1修正历史固定30关断言后，Verify 48730998996 和 Pages 48731004707 已成功，公开发布流程包含实际版本身份校验。此前35关不改，既有222个ID保留，本批替换1-8-1至1-8-5；原创累计40，剩余182旧关。未引入全局物理变化。

## 参考与设计
- Portal开发者解说 https://combineoverwiki.net/wiki/Developer_commentary/Portal ：运动方向和传送组合，渐进教学；当前引擎到达时清零vx/vy，本批不宣称动量继承。
- I wanna be the Fangame! https://www.delicious-fruit.com/ratings/game_details.php?id=11950&rpage=0 ：同人作品中的Portal世界及Trap/Gimmick组合。社区评价非原作完整实玩证据。
- Portal Panic https://www.lexaloffle.com/bbs/?pid=portalpanic-0 ：Loop主题的传送平台关卡。借鉴循环概念，不复制布局。
- 仍以三键、固定镜头和确定性重试为约束。初稿的单纯传送直通与末关反应余量问题经验证淘汰；末关采用反向跨缺口、三站传送、空中回程落点。第一二关有已学过的近身伏击，第三关重复入口，第四关主动落脚解锁，第五关组合。相对难度是设计目标而非真实玩家测量。

## 验证
隔离JS使用当前真实引擎、35个原有原创配置和5个新配置；累计专项及前40关120次参考回放。位置±10与各次传送抵达后0/25/50ms反应迟滞的笛卡尔积；禁用必要目的地、缺少第二目的地/隐藏入口/落脚解锁等反例；周期盲跳220组。末关故意漏掉高台后重用三扇入口恢复的三频率回放。浏览器加入16个实际运行状态捕获和逐实体传送门像素差分，预期89张状态截图，待CI实跑确认。
未完成真人盲玩、听感、真机性能或人工审美验收。已知解法约1.8–2.8秒，不可把可解性和容错当成实际难度提升；后续需用相邻章节连续体验校准。

{
  "1-8-1": {
    "rates": [
      {
        "rate": 30,
        "n": 27,
        "total": 27,
        "time": 1.85
      },
      {
        "rate": 60,
        "n": 27,
        "total": 27,
        "time": 1.82
      },
      {
        "rate": 120,
        "n": 27,
        "total": 27,
        "time": 1.81
      }
    ],
    "blindSuccess": 4,
    "negative": 6
  },
  "1-8-2": {
    "rates": [
      {
        "rate": 30,
        "n": 27,
        "total": 27,
        "time": 1.85
      },
      {
        "rate": 60,
        "n": 27,
        "total": 27,
        "time": 1.83
      },
      {
        "rate": 120,
        "n": 27,
        "total": 27,
        "time": 1.82
      }
    ],
    "blindSuccess": 2,
    "negative": 6
  },
  "1-8-3": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.07
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.02
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.02
      }
    ],
    "blindSuccess": 0,
    "negative": 9
  },
  "1-8-4": {
    "rates": [
      {
        "rate": 30,
        "n": 27,
        "total": 27,
        "time": 2.08
      },
      {
        "rate": 60,
        "n": 27,
        "total": 27,
        "time": 2.07
      },
      {
        "rate": 120,
        "n": 27,
        "total": 27,
        "time": 2.05
      }
    ],
    "blindSuccess": 0,
    "negative": 12
  },
  "1-8-5": {
    "rates": [
      {
        "rate": 30,
        "n": 243,
        "total": 243,
        "time": 2.82
      },
      {
        "rate": 60,
        "n": 243,
        "total": 243,
        "time": 2.78
      },
      {
        "rate": 120,
        "n": 243,
        "total": 243,
        "time": 2.77
      }
    ],
    "blindSuccess": 0,
    "negative": 15
  }
}
