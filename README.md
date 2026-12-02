# Likeni 多平台视频发布助手

基于 BrowserSkill 的多平台视频发布与数据查看工具，包含浏览器扩展和可复用 AI Skills。

通过已经登录的 Chrome / Edge 操作创作者后台，在独立 Agent Window 中上传视频、填写专属文案、设置封面及 AI 声明、提交并核实状态。操作由支持命令行工具的 AI 助手执行，并非无人值守的“一键全平台发布”服务。

支持的实测流程：B站、微信视频号、百家号、快手、小红书、支付宝生活号、大鱼号；另含抖音作品隐私设置经验。平台页面与限制会变化，以现场界面为准。

## 它怎么工作？

你向 AI 助手提供视频文件、标题、简介和要发布的平台。AI 根据本项目的 Skill 操作已登录的浏览器，扩展和本机 BrowserSkill 服务负责连接 AI 与浏览器；完成后 AI 到各平台后台核实作品状态。登录扫码、验证码等需要你在浏览器中完成。

**首次使用需要三部分**：支持 Skill 和运行命令的 AI 助手（例如 Codex）、Chrome 或 Edge 浏览器，以及兼容的 BrowserSkill 命令行服务。仅安装扩展不能独立完成发布。

## 目录

| 目录 | 内容 |
| --- | --- |
| extension/ | 可直接加载的 Manifest V3 扩展，版本0.5.0 |
| skills/browser-skill/ | 上游底层浏览器操作 Skill 及命令参考 |
| skills/multi-platform-video/ | 脱敏后的发布、恢复、查数据及隐私设置经验 |
| docs/ | 安装、经验汇总、数据边界与源码构建说明 |
| patches/ | 对固定上游源码基线的定制补丁及回归测试 |
| examples/ | 虚构的任务资料和空白进度模板 |
| scripts/ | 检查公开文件、制作 ZIP 的本地脚本 |

## 安装

1. 下载仓库 ZIP 并解压到固定位置，或 git clone 本仓库。
2. Edge 打开 edge://extensions，Chrome 打开 chrome://extensions，启用开发人员模式，加载 extension 目录。ZIP 本身不能直接加载。
3. 在扩展详情中按本地上传需要手动开启“允许访问文件 URL”。扩展不能替用户默认开启这个权限。
4. 本仓库不附带可执行服务程序。准备兼容的 BrowserSkill CLI / daemon；已实测组合为 CLI 0.5.0、扩展0.5.0、协议1.9。安装与固定源码构建见 [安装说明](docs/setup.md) 和 [源码说明](docs/source.md)。不能仅改版本号来解决兼容问题。
5. 将 `skills/browser-skill` 和 `skills/multi-platform-video` 两个文件夹复制到 AI 助手支持的 Skill 目录。以 Windows Codex 默认位置为例，复制到 `%USERPROFILE%\.codex\skills\`，再重新打开会话。已有同名 Skill 时先备份比较。告知助手仓库位置及现有 bsk 的路径。
6. 在浏览器中登录需要发布的平台。让 AI 先运行 `bsk status --json` 和 `bsk browsers` 检查服务与扩展连接，再给它视频路径、每条作品自己的标题和简介、以及平台名单。

更详细的服务启动步骤见 [安装说明](docs/setup.md)。如果没有 `bsk`，请先按该说明准备；仓库中的扩展文件夹不是服务程序。

## 使用示例

“使用 multi-platform-video，把 `D:\Videos\example.mp4` 发布到百家号和快手。标题、简介见同文件夹的文案；选择 AI 生成声明，不显示地点。先查旧稿，避免重复发布。”

“查看指定作品的播放、点赞和评论，注明查询时间、平台口径和审核状态，不把账号昨日数据当作作品累计数据。”

每次使用由用户确定平台和发布范围；参考示例不等于发布授权。遇到登录验证需在浏览器完成，不能绕过。发布前核对每条视频自己的文案，不能把文件名当简介。

## 经验与边界

- 上传工具的附件回执不代表平台已接收；必须看到进度、编辑预览或成功处理状态。
- 提交一次后检查作品列表；超时和未知状态先核对，不能盲目重发。
- 上传后封面可能延迟生成；重新进入已保存草稿曾恢复，但声明等字段可能丢失，需要重查。
- 平台对作品形式的提示与发布成功是不同结果；更换标签或拼长视频不保证恢复推荐。
- 阅读、浏览、播放使用各平台原名，跨平台不直接相加。

完整步骤见 [经验汇总](docs/experience.md)。

## 隐私与权限

本仓库采用单独白名单导出，不包含原工作目录、账号资料、Cookie、配对密钥、daemon数据、网站截图、作品原视频、运营数据或历史操作日志。发布前可运行 node scripts/check-public.mjs 复查；规则检查不是对未来新增文件的安全保证。

扩展具有 debugger、tabs、scripting、storage 等广泛浏览器权限，并申请 <all_urls>。它连接本地 daemon；品牌域名 likeni.org 不等于浏览器代理服务地址。改名没有移除所有上游网络行为，也不代表完全离线。详情见 [数据与权限](docs/privacy.md)。

## 来源与许可

基于 [Tencent/BrowserSkill](https://github.com/Tencent/BrowserSkill) ext-v0.5.0 基线，保留腾讯 MIT 许可证。Likeni 是此项目的定制名称，不是腾讯官方产品。extension 为已经编译的可加载产物；定制的可读 TypeScript 改动见 patches，完整上游源码可按固定提交恢复，见 [源码说明](docs/source.md)。
