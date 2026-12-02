# 源码与固定版本

extension/ 是此前已验证使用的编译产物，JavaScript 可阅读修改，但不等同于 TypeScript 开发工程。为保持仓库精简，上游完整工程不重复内置；以下固定基线和补丁足以恢复定制代码。

    git clone https://github.com/Tencent/BrowserSkill.git BrowserSkill-build
    cd BrowserSkill-build
    git checkout 361da1d75798b99b358dfb434b8ce1921fb90d9e
    git apply --check <本仓库绝对路径>/patches/likeni-browser-0.5.0.patch
    git apply <本仓库绝对路径>/patches/likeni-browser-0.5.0.patch
    corepack pnpm install --frozen-lockfile
    corepack pnpm ext:build

基线 packageManager 为 pnpm@10.17.0，准备对应 Node.js、pnpm；构建目录 apps/extension/dist/chrome-mv3。补丁包含品牌文字/链接、多语言名称，以及真实 Shadow DOM/frame 命中兼容修改与回归测试，不修改协议版本以绕过校验。回归测试可在准备好依赖后通过 pnpm --filter @browser-skill/extension test 运行。

需要构建兼容 CLI 时，在这个固定工程中准备 Rust 与相应系统构建工具后运行 cargo build --release -p bsk-cli --locked；Windows 上需要适配的 MSVC 工具链。当前仓库未重新构建扩展或 CLI，不承诺字节级可复现构建；构建元数据和工具链可能改变输出。

本地运行已验证组合：扩展0.5.0 / CLI0.5.0 / 协议1.9。扩展名称与服务协议是两件事；升级提示应检查真实服务进程、CLI、扩展版本，不改协议号掩盖错误。
