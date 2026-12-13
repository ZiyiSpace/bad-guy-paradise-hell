# V4.3.0 Alpha.6 第十二门：跳跃资源叛变
基线 d03b590671ac764d1bc957c9407f4ff8b42dbec1；保留独立研究提交。参考 Charge Kid、Jump N Drop、Crystal Jump、Celeste、I Wanna 的公开资料，非原作完整试玩。关卡级 jumpChargeMax、jumpCharge 动作和 chargeAtMost 条件；复用原 jumpBudget，实际接受跳跃才消耗、落地不自动恢复，airJumps 独立。56二段跳；57空中真/假补给；58落地为零后局部折返；59跨坑后返出生点补给再跨两坑，增加松键时间解决30Hz连续跳边沿；60空中补给和返程两次伏击。隔离真实引擎的新关专项与前60关180次参考回放通过；完整历史累计CI、148张浏览器状态截图、部署尚待确认。第60关约4秒，仍需跨门难度与趣味复审。未进行真人盲玩、人工视觉评审、真机性能或听感验收；正式站不改。
{
  "1-12-1": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      }
    ],
    "negative": 9,
    "blindSuccess": 0
  },
  "1-12-2": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.06,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      }
    ],
    "negative": 6,
    "blindSuccess": 0
  },
  "1-12-3": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.52,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            "middle"
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.49,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            "middle"
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.47,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            1,
            "middle"
          ],
          [
            1,
            0,
            null
          ]
        ]
      }
    ],
    "negative": 9,
    "blindSuccess": 0
  },
  "1-12-4": {
    "rates": [
      {
        "rate": 30,
        "n": 81,
        "total": 81,
        "time": 3.18,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "start"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 60,
        "n": 81,
        "total": 81,
        "time": 3.15,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "start"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 120,
        "n": 81,
        "total": 81,
        "time": 3.12,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "start"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      }
    ],
    "negative": 9,
    "blindSuccess": 0
  },
  "1-12-5": {
    "rates": [
      {
        "rate": 30,
        "n": 243,
        "total": 243,
        "time": 4.17,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            null
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "end"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 60,
        "n": 243,
        "total": 243,
        "time": 4.17,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            null
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "end"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      },
      {
        "rate": 120,
        "n": 243,
        "total": 243,
        "time": 4.17,
        "changes": [
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            null
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ],
          [
            0,
            2,
            "end"
          ],
          [
            2,
            1,
            null
          ],
          [
            1,
            0,
            null
          ]
        ]
      }
    ],
    "negative": 12,
    "blindSuccess": 0
  }
}
