# 只有一道门启动

使用已安装的 Node.js，直接提供 `2026-11-20/only-one-door-replica/outputs/`，无需构建。

## only-one-door

[默认启动项](run.json)使用[现有脚本](scripts/run-only-one-door.mjs)，监听本机 8775。启动前核对服务属于当前工作区，已有正确实例时复用。

## only-one-door-phone

[手机启动项](run.json)使用同一脚本的 `OOD_HOST`、`OOD_PORT`，监听所有本机网卡的 8776。手机与电脑接入同一网络后，使用电脑当前局域网地址访问。可通过 `ipconfig getifaddr en0` 获取 Wi-Fi 地址；此地址可能随网络变化。

2026-11-28 已实际启动，并通过局域网地址读取到当前游戏标题与 960×540 canvas。此检查只验证服务；手机触控、Safari/Chrome、旋转、音频和设备帧率仍需真机实测。USB Android 可使用 `adb reverse tcp:8776 tcp:8776`；需要已连接并授权的设备。
