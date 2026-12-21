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

开启 AI 后，需要翻译的字幕文本会发送给所选服务，可能产生费用。请只在客户端填写 API Key，分享配置或日志前先删除密钥。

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

TV+ 首次翻译整集需要时间。已完成的批次可从本地缓存复用；如果长剧后段只有原文，可能是翻译超时，可适当调高 `TVTimeout`。

## 发布方式

Loon 和 Egern 均先在本地测试，通过后才更新 `main/ai` 和本文档。文件名不带版本号，版本信息写在插件、模块和脚本头部。两个订阅入口引用同一批已验证的脚本和面板，避免更新时混用新旧资源。

## 来源与许可

本项目是非官方增强版，基于 [VirgilClyne 及 DualSubs 贡献者的 Universal](https://github.com/DualSubs/Universal/releases/tag/v1.8.4)，沿用 [Apache-2.0](LICENSE) 许可。设置面板使用 [PreferencePanes](https://github.com/NSNanoCat/PreferencePanes)。[原版构建与设置说明](https://github.com/w526433357/Universal/blob/c30268c8c1b52ba2aa41907a7b6cb6dffbc36aca/README.md)。
