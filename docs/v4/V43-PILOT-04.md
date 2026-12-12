# V4.3.0 Alpha.4 第十门：另一个我也不可信
基线 383e919a6bb73eb99b9d70ff42c5d7c7a9d8c44a；Alpha.3 完整CI 49006508739、Pages 49006535905 已成功。第十门原版为追门，不是双角色；本批按此前总体路线替换1-10-1至1-10-5，编号不变，前45配置不改。研究资料：The Swapper https://facepalmgames.com/the-swapper/ （同输入、不同局部空间）；The Company of Myself https://www.kongregate.com/en/games/2darray/the-company-of-myself （历史动作）；Clone Bros https://physics-gremlin.itch.io/clone-bros （同步精密平台）；Fireboy Watergirl 协作压板与互补路线。资料阅读而非完整实机试玩。
引擎已有多角色和镜像及独立物理；本批仅加入 opt-in actorGoals 同时落地条件与 echoDelay 有界输入历史，保留三键。初稿对称双轨过度重复，改为影子专属危险、镜像压板、速度差、真正延迟历史、延迟镜像往返。淘汰无需等待的初始延迟布局；第50关初稿第二压板不可达，调整到实际落点后完成。现有机制和前45关累计专项通过。影子死亡、单角色绕过、去掉压板与等待等反例见数据；各自的跳跃状态、实际共同目标、延迟移动、队列边界/重试状态也验证。第50关5秒级参考解比45关7秒短，认知负担不同，但仍需要真人连续难度验证，不宣称难度实测递增。未进行完整原作试玩、真机、音效听感或人工视觉评审。完整222 CI与浏览器117张状态截图尚未确认，正式站不改。
{
  "1-10-1": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      }
    ],
    "negative": 6,
    "blindSuccess": 3
  },
  "1-10-2": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.07,
        "history": 0
      }
    ],
    "negative": 9,
    "blindSuccess": 2
  },
  "1-10-3": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.66,
        "history": 0
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.66,
        "history": 0
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.66,
        "history": 0
      }
    ],
    "negative": 6,
    "blindSuccess": 3
  },
  "1-10-4": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.74,
        "history": 49
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.76,
        "history": 49
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.76,
        "history": 49
      }
    ],
    "negative": 12,
    "blindSuccess": 3
  },
  "1-10-5": {
    "rates": [
      {
        "rate": 30,
        "n": 243,
        "total": 243,
        "time": 5.23,
        "history": 49
      },
      {
        "rate": 60,
        "n": 243,
        "total": 243,
        "time": 5.22,
        "history": 49
      },
      {
        "rate": 120,
        "n": 243,
        "total": 243,
        "time": 5.19,
        "history": 49
      }
    ],
    "negative": 18,
    "blindSuccess": 0
  }
}
