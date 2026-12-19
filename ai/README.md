# DualSubs AI 0.4 · iPhone 测试分支

基于 [DualSubs/Universal v1.8.4](https://github.com/DualSubs/Universal/tree/v1.8.4) 的非官方扩展，仅为 Apple TV+ 和 Fitness+ 增加 Translate 轨。英文原文在上，简体中文在下。不是通用版的完整替代，不提供 Official 双语合成。tvOS 未实测。

## 在客户端按 URL 添加（二选一）

- [Loon 插件](https://raw.githubusercontent.com/w526433357/Universal/ai-v0.4/ai/DualSubsAI.plugin)
- [Egern 模块](https://raw.githubusercontent.com/w526433357/Universal/ai-v0.4/ai/DualSubsAI.yaml)

1. 先保存原配置。只在所选客户端测试，停用重复的 DualSubs，保留原有 iRingo TV。需已正确配置脚本及 HTTPS 解密并信任自己的证书。不要同时运行两个 VPN。
2. 默认 DeepSeek：仅在客户端参数 `DeepSeekKey` 填写密钥，不加 Bearer。可改 `DeepSeekModel`。Custom：填写 `CustomBase`（HTTPS，含 /v1 等所需路径）、`CustomModel`、`CustomKey`，需兼容非流式 OpenAI Chat Completions。不要把密钥写入 URL。`AIAction=Models` 会在触发字幕请求时查询模型并写入日志，查完切回 Translate。其余保持默认；Vendor 不控制 AI。
3. 重载配置，重新打开视频，选择 dualsubs-translate。查 `[DSAI]` 日志。恢复时停用本扩展，重新启用原模块。

## 数据和限制

字幕文本会发送给所选服务商，可能产生费用。密钥由客户端保存，可能随配置同步或导出；不要分享完整配置、参数截图、签名地址或原始日志。订阅文件随分支更新，内部脚本固定到指定提交；更新前检查来源和改动。

TV+ 大字幕每批 24 条，最多四路并发，首次可能等待数秒；超过 1200 条或 300000 个 JS 字符跳过。24 秒截止；缺失批次保留英文。翻译结果分批写入客户端有限缓存，可被覆盖，不跨设备共享。Fitness+ 以小片段处理。模型可能误译。缓存及超时行为以客户端真机为准。

## 来源

`Manifest.js` 为上游 v1.8.4 发布的 Manifest.response.bundle.js，原样保留。插件和模块从上游裁剪并修改规则、参数、脚本地址及超时；`Translate.js` 为独立 AI 翻译实现。上游作者 VirgilClyne 及贡献者，见仓库 [LICENSE](../LICENSE) 和上游声明。请勿从上游默认 Release 安装本测试版。
