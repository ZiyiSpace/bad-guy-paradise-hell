# V4.3.0 Alpha.5 第十一门：墙壁也不可信
基线 37ab6f6e9fd095d90c022231405047a5d9d9d500；Alpha.4 CI 49009674786、Pages 49009697765 成功。保持222编号、前50关配置不改；新增关卡级 hellWallJump 开关，真实指定实体墙接触、空中输入缓冲反弹、短暂反弹方向锁定、按向墙时限速下滑，reset清理状态。其余关卡不启用。参考 Celeste https://teemo.dev/game-design/celeste/systems/controls-and-movement/ 、开发者手感复盘 https://automaton-media.com/articles/newsjp/20200315-116902/ 、Super Meat Boy https://gemelog.jp/en/games/super-meat-boy/beginners/ 、I Wanna Maker https://www.iwannamakergame.com/ 。资料研究非完整原作实机。51单墙反弹，52假墙消失，53下滑选择高度，54双墙交替，55双墙攀升后远端压板改变返程。53初稿过早反弹撞刺，调整安全高度，保留错误操作死亡。前55累计165参考回放，关卡真实接触、机制移除、错误路径、混合位置/释放时序、盲策略、重置测试。第55关参考时长仍短于45、50关，跨门难度未证实；保留待连续盲玩调整。完整222CI/Chromium预计132张状态截图尚未确认，人工美术、真机性能、听感和真人盲玩仍未验收。
{
  "1-11-1": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 1.35,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.05
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 1.32,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.03
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 1.31,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.03
      }
    ],
    "negative": 6,
    "blindSuccess": 0,
    "blindKickPaths": []
  },
  "1-11-2": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.21,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.07
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.17,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.04
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.16,
        "kicks": [
          "wall"
        ],
        "slideTime": 0.03
      }
    ],
    "negative": 9,
    "blindSuccess": 0,
    "blindKickPaths": []
  },
  "1-11-3": {
    "rates": [
      {
        "rate": 30,
        "n": 3,
        "total": 3,
        "time": 3.36,
        "kicks": [
          "wall"
        ],
        "slideTime": 2.38
      },
      {
        "rate": 60,
        "n": 3,
        "total": 3,
        "time": 3.36,
        "kicks": [
          "wall"
        ],
        "slideTime": 2.38
      },
      {
        "rate": 120,
        "n": 3,
        "total": 3,
        "time": 3.36,
        "kicks": [
          "wall"
        ],
        "slideTime": 2.38
      }
    ],
    "negative": 9,
    "blindSuccess": 0,
    "blindKickPaths": []
  },
  "1-11-4": {
    "rates": [
      {
        "rate": 30,
        "n": 27,
        "total": 27,
        "time": 2.18,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.15
      },
      {
        "rate": 60,
        "n": 27,
        "total": 27,
        "time": 2.12,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.1
      },
      {
        "rate": 120,
        "n": 27,
        "total": 27,
        "time": 2.1,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.08
      }
    ],
    "negative": 6,
    "blindSuccess": 16,
    "blindKickPaths": [
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right",
        "right"
      ],
      [
        "right",
        "right",
        "right",
        "right"
      ]
    ]
  },
  "1-11-5": {
    "rates": [
      {
        "rate": 30,
        "n": 243,
        "total": 243,
        "time": 4.23,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.15
      },
      {
        "rate": 60,
        "n": 243,
        "total": 243,
        "time": 4.17,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.1
      },
      {
        "rate": 120,
        "n": 243,
        "total": 243,
        "time": 4.13,
        "kicks": [
          "right",
          "left"
        ],
        "slideTime": 0.08
      }
    ],
    "negative": 15,
    "blindSuccess": 0,
    "blindKickPaths": []
  }
}
