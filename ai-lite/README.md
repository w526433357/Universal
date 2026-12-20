# DualSubs AI Lite 0.4.2 · Egern

仅 Apple TV+ / Fitness+。基于 VirgilClyne 的 DualSubs/Universal v1.8.4 (Apache-2.0)，沿用仓库许可证与上游声明。非官方。TV+ 按本地版恢复 Official 与 Translate，官方合成仅供实验。AI 请选翻译字幕（英文在上、简体中文在下）。TV+ 恢复 vod-*.tv.apple.com，播放服务配合 iRingo；Fitness+ 规则和脚本未变。不是 Loon 插件。

在 Egern 添加远程模块：`https://raw.githubusercontent.com/w526433357/Universal/ai-v0.4/ai-lite/DualSubsAI.yaml`。与原字幕插件二选一，iRingo 独立保留。脚本固定在具体提交；分支入口内容可能更新。如需冻结版本，使用入口文件的提交哈希替代分支名。仅使用信任的代码与 HTTPS 服务。密钥仅在客户端参数填写，不要公开配置或截图。翻译会向选定服务发送字幕及鉴权请求，可能产生费用。

- AIProvider：DeepSeek 或 Custom。只填写所用渠道的密钥，不带 Bearer。
- DeepSeekModel / DeepSeekKey：官方模型 ID、密钥。官方地址固定。
- CustomBase / CustomModel / CustomKey：兼容 OpenAI Chat Completions 的 HTTPS 基址、模型 ID、密钥。根域名自动补 /v1，其他路径按填写值使用。
- TVBatch：12–48 条，默认 24。修改批量会改变缓存标识。
- TVConcurrency：1–6，默认 4。注意服务限流。
- TVTimeout：10–90 秒，默认 24。仅 TV+ 大文件（超过40条或18000字符）使用三项性能设置，小文件恢复本地单次请求3.5秒。只影响 TV+，两渠道共用。超时部分回退英文，重新请求字幕可复用已保存批次。播放器可能先超时。每集最多 1200 条、300000 字符。
- Fitness+ 固定 DeepSeek 3.5 秒、Custom 15 秒。脚本外层 TV+ 100 秒、Fitness+ 20 秒。

建议先保留默认值，必要时单独延长 TVTimeout。新版本未经真机完整性验证。禁用本模块并重新启用原模块即可回退。
