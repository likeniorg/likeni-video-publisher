# 安装与运行

本仓库包含扩展、技能和经验，不包含 bsk.exe。已有工具时优先沿用，不覆盖或强制升级。需要准备运行环境时查阅上游 [安装说明](https://github.com/Tencent/BrowserSkill/blob/361da1d75798b99b358dfb434b8ce1921fb90d9e/AGENT_INSTALL.md)，并核实版本与协议；不能假定上游最新版本与本扩展兼容。固定源码的构建方式见 source.md。

## Windows 示例

将 LIKENI_ROOT 设置为实际仓库位置；bsk 可以来自 PATH 或用户明确提供的本地完整路径。BSK_HOME 是只保留在本机的运行目录，不能提交 Git。

    $env:LIKENI_ROOT = (Get-Location).Path
    $env:BSK_HOME = Join-Path $env:LOCALAPPDATA 'LikeniVideoPublisher/bsk'
    $env:BSK_AUTO_START = '0'
    bsk --version
    bsk status --json
    bsk browsers

已有运行服务时先确认并沿用原数据目录及管理方式；status 成功就复用，不启动第二个服务。只有确实未运行时，在独立终端按上游文档执行 bsk daemon start --foreground，保持终端运行；无需改变系统执行策略或安装常驻系统服务。

加载 extension 后检查连接。当前构建默认本地地址为 ws://127.0.0.1:52800；按实际提示在本机配对，不把密钥写入文档或仓库。不开放公网调试端口。

## 安装 Skill

把 skills 下的 browser-skill 和 multi-platform-video 目录复制到助手的 Skill 目录。若存在同名 Skill，先比较并备份本机版本，不无条件覆盖。告诉助手仓库与 CLI 路径；跨电脑迁移不携带浏览器账号登录状态。

## 检查与打包

在仓库根目录运行：

    node scripts/check-public.mjs
    node scripts/package.mjs

需要 Node.js 22.15 或更高版本。检查脚本只报告文件路径和规则名，不打印疑似凭据值。打包脚本仅包含受版本管理的白名单文件，输出到仓库外的同级 ZIP，不自动上传。ZIP解压后的 extension 目录可直接加载；打包不依赖PowerShell执行策略或第三方依赖。
