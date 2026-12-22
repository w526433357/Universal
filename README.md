# 🍿 DualSubs Universal AI

在 [DualSubs Universal](https://github.com/DualSubs/Universal) 的基础上，为 **Apple TV+ 和 Apple Fitness+** 增加可选的 AI 双语字幕。保留原版的官方字幕合成、Google / Microsoft 翻译、其他平台规则和设置面板。默认英文在上、简体中文在下。

## 安装与更新

复制对应的订阅地址，在客户端添加远程插件或模块。**以后直接更新订阅，无需换链接。**

**Loon · 远程插件**

```text
https://raw.githubusercontent.com/w526433357/Universal/main/ai/UniversalAI.plugin
```

**Egern · 远程模块**

```text
https://raw.githubusercontent.com/w526433357/Universal/main/ai/UniversalAI.yaml
```

从本地版、Lite 或其他测试版迁移时，先停用旧版，再添加上面的订阅。不要同时启用官方 Universal 和本插件。原有本地文件不会自动切换到远程订阅。

请先确认客户端已开启脚本、重写和 HTTPS 解密（MITM），并已信任相应证书。Apple TV+ 如果已能正常播放并显示翻译字幕，保留现有的 iRingo TV 配置即可。

## 开启 AI 翻译

AI 默认关闭。在 Loon 插件设置或 Egern 模块参数中打开 **启用 AI 翻译**（`AIEnabled`），然后选择服务：

| 服务 | 需要填写 |
| --- | --- |
| DeepSeek | 填写 `DeepSeekKey`，模型默认 `deepseek-flash`，可在 `DeepSeekModel` 修改。 |
| 自定义 | 将 `AIProvider` 设为 `Custom`，填写 API 地址 `CustomBase`、模型 `CustomModel` 和密钥 `CustomKey`。支持兼容 OpenAI Chat Completions 的 HTTPS 接口，地址示例：`https://example.com/v1`。 |

播放时如果有多个双语选项，选择 **翻译字幕（Translate）**。**官方字幕（Official）** 合成已有字幕，不调用 AI。关闭 AI 后，翻译字幕使用 `Vendor` 指定的 Google 或 Microsoft。

AI 只处理 Apple TV+ 订阅内容和 Fitness+ 的 Translate 字幕。Apple TV 租购影片和其他平台仍走原版逻辑。AI 翻译失败或超时，已完成的译文保留，缺失的条目显示原文，不会自动把字幕再发给其他翻译服务。

开启 AI 后，字幕文本会发送给所选服务。TV+ 分批翻译遇到临时网络错误、408、429 或服务端错误时，在剩余时间允许的情况下每批最多重试一次，可能额外计费。请只在客户端填写 API Key，分享配置或日志前先删除密钥和签名链接。

## 常用设置

| 设置 | 默认值 | 说明 |
| --- | --- | --- |
| `Languages[0]` / `Languages[1]` | `EN` / `ZH` | 原文语言 / 译文语言 |
| `Position` | `Forward` | 原文在上；`Reverse` 为译文在上 |
| `ShowOnly` | `false` | 开启后仅显示译文 |
| `Storage` | `Argument` | 默认使用插件参数；`PersistentStore` 优先使用[原版设置面板](https://dualsubs.github.io/preferences/)中的通用设置 |
| `TVBatch` / `TVConcurrency` | `24` / `4` | TV+ 每批字幕条数 / 并发请求数 |
| `TVTimeout` / `FitnessTimeout` | `24` / `0` | 翻译超时（秒），Fitness+ 的 `0` 表示自动 |
| `LogLevel` | `WARN` | 日常使用建议保留默认值 |

## v0.4.4 的缓存与超时

- TV+ 首次翻译整集需要时间。如果长剧后段只有原文，可适当调高 `TVTimeout`。只有整批成功的译文才会写入本地缓存，未完成的批次下次可能重新请求。
- Fitness+ 和 TV+ 小文件共用 4 个本地缓存槽，内容、语言、模型或服务地址变化都可能导致重新翻译。Fitness+ 自动超时为 DeepSeek 8 秒、自定义服务 15 秒。
- Official 配对索引在本地保存目标字幕的签名链接，最多 240 条、256 KiB。超过 2 小时的记录不再使用，下次成功写入索引时淘汰。旧版独立配对键不再读写，不会自动清除。

## 发布方式

更新优先发布到 GitHub 的 `main/ai`，并同步说明和保留上一版备份。已订阅的用户直接刷新原插件或模块，不用换链接或重新添加，避免重填 API 地址和密钥。文件名不带版本号；两个入口将脚本和设置面板锁定在同一个提交 SHA，避免更新时混用新旧资源。

v0.4.4 已在 Loon 验证 Apple TV+ 起播、Translate 长集后段和重播，以及 Fitness+；Apple TV+ 的 Official 双语仍未解决，可先用 Translate。Egern 的 v0.4.4 真机回归尚未完成。

## 来源与许可

本项目是非官方增强版，基于 [VirgilClyne 及 DualSubs 贡献者的 Universal](https://github.com/DualSubs/Universal/releases/tag/v1.8.4)，沿用 [Apache-2.0](LICENSE) 许可。设置面板使用 [PreferencePanes](https://github.com/NSNanoCat/PreferencePanes)。[原版构建与设置说明](https://github.com/w526433357/Universal/blob/c30268c8c1b52ba2aa41907a7b6cb6dffbc36aca/README.md)。
