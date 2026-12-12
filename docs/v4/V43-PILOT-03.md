# V4.3.0 Alpha.3 第九门：身体也不可信
基线 3d1fb3cecc9288c6d00117a1d03b073d06ac1e58；此前40关已发布。替换原编号1-9-1至1-9-5，保留222个ID，前40关配置原样保留。全局物理、碰撞和正式站不改。研究依据：Resizer https://rob1221.itch.io/resizer；Alice-Alice 开发者复盘 https://andy-pang.com/game-projects/alice-alice/；Scaling Squares https://rubilopz.itch.io/scaling-squares；上一轮研究报告与 I Wanna Maker 精密挑战。资料阅读和本项目真实引擎原型，非原作完整实机试玩。
41 动态开坑，42 长高时限与跳坑，43 宽体跨缝→缩窄下井（初稿60缝可盲跳绕过，淘汰；改90缝、120宽，44组盲跳及26个单跳位置未绕过），44 假起跳区→真起跳区，可恢复误选，45 双层循环：宽体跨缝、矮体低顶、传送上层反向长高、跳过上层缺口、开启回程桥、矮体返回及最后跳刺。45第一版约4.5秒，第二版约7秒；回程规则反转。上层错过缺口以可见尖刺处理，不使用异常挤出。未使用旧 wideSupportScale。新关检查步末残留重叠、非传送步异常水平位移、形变数据和重试状态。累计135次前45关回放；新关混合位置/等待/传送反应延时、反例、44误选恢复、周期盲跳见下。时长不等于真人难度。隔离JS累计专项通过，完整222 Node/Chromium未确认；浏览器新增15个状态截图，预计104张。真人盲玩、真机性能、听感、人工视觉评审未验收。
{
  "1-9-1": {
    "rates": [
      {
        "rate": 30,
        "n": 3,
        "total": 3,
        "time": 2.01,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      },
      {
        "rate": 60,
        "n": 3,
        "total": 3,
        "time": 2.01,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      },
      {
        "rate": 120,
        "n": 3,
        "total": 3,
        "time": 2.01,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      }
    ],
    "negative": 9,
    "blindSuccess": 2,
    "recovery": 0
  },
  "1-9-2": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.01,
        "maxW": 12,
        "maxH": 74.36111111111107,
        "minH": 29
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.01,
        "maxW": 12,
        "maxH": 74.36111111111107,
        "minH": 29
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.01,
        "maxW": 12,
        "maxH": 74.36111111111107,
        "minH": 29
      }
    ],
    "negative": 6,
    "blindSuccess": 0,
    "recovery": 0
  },
  "1-9-3": {
    "rates": [
      {
        "rate": 30,
        "n": 9,
        "total": 9,
        "time": 2.62,
        "maxW": 120,
        "maxH": 29,
        "minH": 29
      },
      {
        "rate": 60,
        "n": 9,
        "total": 9,
        "time": 2.62,
        "maxW": 120,
        "maxH": 29,
        "minH": 29
      },
      {
        "rate": 120,
        "n": 9,
        "total": 9,
        "time": 2.62,
        "maxW": 120,
        "maxH": 29,
        "minH": 29
      }
    ],
    "negative": 12,
    "blindSuccess": 0,
    "recovery": 0
  },
  "1-9-4": {
    "rates": [
      {
        "rate": 30,
        "n": 3,
        "total": 3,
        "time": 1.87,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      },
      {
        "rate": 60,
        "n": 3,
        "total": 3,
        "time": 1.86,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      },
      {
        "rate": 120,
        "n": 3,
        "total": 3,
        "time": 1.85,
        "maxW": 12,
        "maxH": 29,
        "minH": 15
      }
    ],
    "negative": 6,
    "blindSuccess": 10,
    "recovery": 3
  },
  "1-9-5": {
    "rates": [
      {
        "rate": 30,
        "n": 729,
        "total": 729,
        "time": 7.05,
        "maxW": 90,
        "maxH": 61.6008771929824,
        "minH": 15
      },
      {
        "rate": 60,
        "n": 729,
        "total": 729,
        "time": 7.02,
        "maxW": 90,
        "maxH": 61.6008771929824,
        "minH": 15
      },
      {
        "rate": 120,
        "n": 729,
        "total": 729,
        "time": 7.02,
        "maxW": 90,
        "maxH": 61.6008771929824,
        "minH": 15
      }
    ],
    "negative": 24,
    "blindSuccess": 0,
    "recovery": 0
  }
}
