# 本项目 Skills

安装日期：2026-11-24。作用域：`E:/Projects/daka/.agents/skills/`。
技能从下一轮对话开始由支持项目级 Agent Skills 的客户端发现；本次未改动用户级技能目录。

| 分组 | 已安装目录 | 来源 |
|---|---|---|
| 微信开发者工具官方 Skills | `wechatide-skill` | 本机微信开发者工具 2.02.2609250 内置包，Skill 版本 0.3.11 |
| 微信官方 Skyline Skills | `skyline-overview`、`skyline-config`、`skyline-components`、`skyline-wxss`、`skyline-worklet`、`skyline-route`、`skyline-scroll-api` | https://github.com/wechat-miniprogram/skyline-skills ，master |
| 腾讯云小程序开发 | `miniprogram-development` | https://github.com/TencentCloudBase/CloudBase-AI-ToolKit/tree/main/config/source/skills/miniprogram-development |
| CloudBase 基础依赖 | `cloudbase-platform` | 同一腾讯云仓库，包含开发及部署协议引用 |
| UI/UX Pro Max | `ui-ux-pro-max` | 从本机已安装的 `C:/Users/Administrator/.codex/skills/ui-ux-pro-max` 完整复制；保留现有版本及数据、脚本 |
| Anthropic 前端设计 | `frontend-design` | https://github.com/anthropics/skills/tree/main/skills/frontend-design |
| 官网精修与评审 | `impeccable` | https://github.com/pbakaus/impeccable/tree/main/.agents/skills/impeccable ，2026-11-26安装 |
| 品牌官网设计 | `design-taste-frontend` | https://github.com/leonxlnx/taste-skill/tree/main/skills/taste-skill ，2026-11-26安装；其脚本要求Node 22+ |
| 落地页文案 | `copywriting` | https://github.com/coreyhaines31/marketingskills/tree/main/skills/copywriting ，2026-11-26安装 |

微信开发者工具包另带 9 个场景子技能。

## 视频制作技能

2026-12-01 安装到项目的 `.agents/skills/`。后续视频任务按根目录 `AGENTS.md` 选用。

| 技能 | 用途 | 来源 |
|---|---|---|
| `bang-motion` | 浏览器里的 HTML 宣传片、片头和讲解动画 | [Bang Motion](https://github.com/bangtutorial/bang-motion) |
| `hyperframes`、`hyperframes-cli` | HTML 视频工程、时间线、预览和渲染 | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills) |
| `hyperframes-registry`、`media-use` | 查找可编辑的动效组件，处理素材与媒体轨 | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills) |
| `choreograph`、`improve-animations` | 多元素动效编排和已有动画的缓动、节奏精修 | [Emil Kowalski Skills](https://github.com/emilkowalski/skills) |
| `kinetic-typography` | 动态标题、数字和按拍点排布文字 | [iart Kinetic Typography](https://github.com/iart-ai/kinetic-typography-skills) |

现有 `video-shotcraft`、`remotion-best-practices` 和 `remotion-render` 位于 `media/promo-jump/remotion-v2/.agents/skills/`。选镜头先参考 Video ShotCraft 的镜头卡，HTML 项目再按需选组件。HyperFrames 0.10.4 要求 Node.js ≥ 22.19.0，本机默认 Node 20 时可用以下命令选择独立运行时。

```powershell
$videoNode = npx.cmd --yes --package=node@22 -c "node -p process.execPath"
$env:Path = (Split-Path -Parent $videoNode) + ';' + $env:Path
$env:npm_execpath = 'C:/Program Files/nodejs/node_modules/npm/bin/npm-cli.js'
& $videoNode .agents/skills/hyperframes/scripts/plugin-cli.mjs --cli-version 0.10.4 --version
```

## 使用约定

- 编译、模拟器、预览、日志及工具调用优先遵循本机对应版本的 `wechatide-skill/SKILL.md`。CloudBase 文档引用的旧命令名或参数不能覆盖已安装官方工具的注册表。
- Skyline 技能按场景使用；安装技能不表示已经确定使用 Skyline 渲染引擎。
- UI/UX Pro Max 与 frontend-design 服务于已确定的 Apple 系统级审美要求，保留系统字体、清晰层级、克制视觉和一致交互。
- 只有确定采用 CloudBase 后，才启用相应云开发流程。认证、支付、数据库等可选兄弟技能按实际需求补充，本次没有开通云资源。
- Apple HIG 是设计参考文档，不是本次安装的技能：https://developer.apple.com/design/human-interface-guidelines/ 。

## 本机工具入口

官方 CLI：`D:/Tencent/微信web开发者工具/wechatide.cmd`。

本次官方安装诊断返回 `compatible: true`，版本为 `2.02.2609250`；当前终端 PATH 未发现短命令 `wechatide`，可直接使用上述绝对路径，无需修改全局 PATH。

安装期尝试连接 `Codex` 客户端时，首次授权等待超时，返回 `CONNECT_ERROR`。这不影响技能文件安装。真正开始模拟器操作、预览或调试前，再发起官方连接授权并验证状态；本次未确认登录状态、未导入业务项目或上传版本。

更新微信开发者工具后，应将其内置 Skill 单向同步到本项目，不向工具安装目录反写项目文件。
