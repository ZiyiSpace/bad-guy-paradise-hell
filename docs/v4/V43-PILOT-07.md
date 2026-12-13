# V4.3.0 Alpha.7 第十三门：游戏在骗你
基线 99a4fbbd23bbfdc8261d232d4097b0a6ebfde79e，Alpha.6 CI 49069068358 / Pages 49069083541 成功。研究 I Wanna Be The Guy 假存档 https://i-wanna-be-the-guy.fandom.com/wiki/Save_Point；That Level Again https://store.steampowered.com/app/3337220/That_Level_Again/；There Is No Game https://store.steampowered.com/app/1240210/ 的假界面；Level Devil https://poki.com/en/g/level-devil。公开资料研究非完整实机试玩。所有假存档/结算都是关内绘制，不读写真实存档、菜单或系统。61假存档触碰死亡，起跳前移15修复30Hz窗口；62遵照假起跳指令激活顶刺；63假结算原地跳触发桥；64反向撤销指令；65结算板成为可搭乘平台，实际站立后上升；淘汰初稿重复60的跨坑返程，后移面板25单位并扩大起跳窗口解决侧碰。未改引擎，旧60配置原样。新关联合扰动和反例及前65关195次参考路线见验证数据。第65关仍需跨门高潮复审；预计162张浏览器状态截图，完整222CI/部署待确认。人工视觉、听感、真机、真人盲玩未验收；正式站不改。
{
  "1-13-1": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.06
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.06
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.06
      }
    ],
    "negative": 6,
    "blindSuccess": 14
  },
  "1-13-2": {
    "rates": [
      {
        "rate": 30,
        "n": 3,
        "total": 3,
        "time": 2.06
      },
      {
        "rate": 60,
        "n": 3,
        "total": 3,
        "time": 2.06
      },
      {
        "rate": 120,
        "n": 3,
        "total": 3,
        "time": 2.06
      }
    ],
    "negative": 6,
    "blindSuccess": 0
  },
  "1-13-3": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.49
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.47
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.47
      }
    ],
    "negative": 9,
    "blindSuccess": 0
  },
  "1-13-4": {
    "rates": [
      {
        "rate": 30,
        "n": 3,
        "total": 3,
        "time": 2.79
      },
      {
        "rate": 60,
        "n": 3,
        "total": 3,
        "time": 2.76
      },
      {
        "rate": 120,
        "n": 3,
        "total": 3,
        "time": 2.74
      }
    ],
    "negative": 9,
    "blindSuccess": 0
  },
  "1-13-5": {
    "rates": [
      {
        "rate": 30,
        "n": 81,
        "total": 81,
        "time": 4.18
      },
      {
        "rate": 60,
        "n": 81,
        "total": 81,
        "time": 4.13
      },
      {
        "rate": 120,
        "n": 81,
        "total": 81,
        "time": 4.13
      }
    ],
    "negative": 15,
    "blindSuccess": 0
  }
}
