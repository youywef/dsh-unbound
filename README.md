# DSH Unbound

> 给 DeepSeek Harness（DSH）用的独立提示词与配置管理插件。  
> 基于 **dsh-purge Community 1.9.9** 的 MIT 独立分支，原作者 **小杨 / YuJunZhiXue**，社区维护 **kingcharleslzy-ai**；本分支与上游无隶属关系，未获官方背书，详见 [UPSTREAM.md](UPSTREAM.md)、[NOTICE.md](NOTICE.md) 与 [LICENSE](LICENSE)。

![MIT](https://img.shields.io/badge/license-MIT-blue.svg)
当前版本 **1.9.9** · 适配 **DSH Desktop 0.4.0-rc.2**，兼容 **0.4.0-rc.1 / 0.4.0-alpha.1 / 0.3.0-rc.5** · [完整兼容矩阵](docs/compatibility.md)

## 这是什么

DSH Unbound 是一个装在你本机 DSH profile 里的插件，提供：

- **状态自检**：逐层检查宿主补丁、提示词注入与运行配置；
- **提示词与规则管理**：在面板中统一管理注入正文、规则集、预设；
- **73 条宿主补丁**：通过「应用」写入 DSH 本地宿主源码，重启后生效；
- **备份与回滚**：应用/升级前自动快照，支持还原宿主补丁与回滚插件版本；
- **DSH Unbound 面板**：左侧栏入口，品牌与文案已改为本分支自己的版本；
- **`unbound-report`**：新增的只读诊断报告工具，把 status / doctor / selfcheck / audit 汇总成一份可贴 issue 的脱敏 Markdown 或 JSON。

## 本分支和上游的区别

1. 面板品牌、标题、状态诊断行与中英文用户可见文案改为 **DSH Unbound**；
2. 新增原创工具 [`unbound-report`](docs/unbound-report.md) 及自动化测试；
3. 内部包名/模块标识改为 **`dsh-unbound`**；保留旧 CLI 命令别名以便过渡；
4. 新增 `UPSTREAM.md` 与 `CHANGELOG.md`，完整记录归属和改动；
5. 保留上游 73 条补丁与原有备份/回滚机制，尽量少改核心逻辑，降低风险。

> 本分支不提供付费转售；第三方组件继续适用各自许可。我们保留原作者的版权声明与 MIT 许可证，详见 [UPSTREAM.md](UPSTREAM.md)。

## 安装

### 从本仓库构建 TGZ（测试/开发）

```powershell
git clone https://github.com/youywef/dsh-unbound.git
cd dsh-unbound
npm ci --omit=dev --ignore-scripts
npm pack --ignore-scripts
# 生成 dsh-unbound-1.9.9.tgz
```

装到一个**单独的测试 profile**（不要直接覆盖正在使用的 profile）：

```powershell
dsh plugin --profile <你的测试profile> add "file:C:\path\to\dsh-unbound-1.9.9.tgz"
```

安装后启动该 profile，左侧栏会出现 **DSH Unbound** 面板。

### 源码安装器与安装边界

```powershell
Invoke-WebRequest -UseBasicParsing -TimeoutSec 90 -Uri 'https://raw.githubusercontent.com/youywef/dsh-unbound/master/scripts/install.ps1' -OutFile "$env:TEMP\dsh-unbound-install.ps1"
# 审阅脚本后，按脚本帮助进行 dry-run / 正式安装；安装不会自动 apply 或重启 DSH
```

- 安装器下载命令（shell）：`raw.githubusercontent.com/youywef/dsh-unbound/master/scripts/install.sh`
- 固定版本 CLI 安装来源：`dsh plugin --profile <profile> add "https://github.com/youywef/dsh-unbound/releases/download/v1.9.9/dsh-unbound-1.9.9.tgz"`
- 安装边界：安装器按 issue #7 的边界执行 dry-run / 备份；**插件加载前**不会自动 apply 或重启 DSH；不修改全局 npm 源；不会覆盖用户现有 prompt-inject 与规则。
- 当前稳定安装源仍以上游 Release 为基线；本分支正式 Release 发布后会切换为 `youywef/dsh-unbound` 的固定版本 TGZ。

## 使用

### 面板

1. 打开安装了 DSH Unbound 的 DSH profile；
2. 左侧栏点 **DSH Unbound**；
3. 「状态」页查看兼容性、已应用/待应用补丁、异常与未启用项；
4. 点 **「应用」** 写入宿主补丁；
5. **完全退出并重开 DSH**；
6. 再回到「状态」页确认 `applied / total`、异常数为 0。

### CLI

```powershell
node bin\community.js status
node bin\community.js selfcheck --json
node bin\community.js doctor
node bin\community.js audit --limit 20
node bin\community.js probe new
```

安装后也可以使用 `dsh-unbound` 命令别名（与 `purge-community` 等价）：

```powershell
dsh-unbound status
dsh-unbound doctor
```

### 诊断报告（本分支新增）

```powershell
node bin\unbound-report.js --out report.md
node bin\unbound-report.js --json --out report.json
```

报告只读，不会 apply/revert/重启，且会自动隐藏主目录与用户名；详见 [docs/unbound-report.md](docs/unbound-report.md)。

## 回滚

### 还原宿主补丁（保留个人配置）

```powershell
node bin\community.js revert --all
```

- 还原插件写入 DSH 宿主的补丁；
- 保留 `$DSH_HOME/prompt-inject.md` 和你的个人配置；
- 完成后重启 DSH。

也可以直接在面板的「还原」入口操作。

### 回滚插件版本

面板「更新与备份 → 本机备份」选择备份后点「回滚插件」，或：

```powershell
node bin\community.js rollback <备份ID>
```

注意：**全新安装没有旧版插件可回滚**，该按钮只在从旧版本升级到新版本、备份中包含旧插件包时可用；它不是“卸载”按钮。卸载/完全停用请用面板对应入口。

## 安全边界

- 不自动点「应用」，不自动重启 DSH；
- 不修改 `$DSH_HOME/prompt-inject.md`，除非用户在面板中明确保存；
- 应用/升级/回滚前会做本机快照；
- 插件只修改本机 DSH 宿主与 profile 文件，不上传用户数据；
- 本分支依赖上游补丁逻辑，DSH 官方升级后可能需要重新应用或等待兼容更新。

## 开发与测试

```powershell
npm ci --omit=dev --ignore-scripts
npm run check:docs
npm run check:client
node --test test\unbound-report.test.mjs
```

本项目的完整上游文档、历史兼容矩阵与发行说明保留在 `docs/` 和 `docs/upstream/`，供排障与追溯使用。

## 许可与归属

- 本分支维护者：[youywef](https://github.com/youywef)
- 本项目为 **MIT** 许可；原版权声明见 [LICENSE](LICENSE)（Copyright (c) 2026 小杨）；
- 归属与上游来源见 [UPSTREAM.md](UPSTREAM.md)、[NOTICE.md](NOTICE.md)、[CONTRIBUTORS.md](CONTRIBUTORS.md)；
- 本分支作者新增的改动见 [CHANGELOG.md](CHANGELOG.md)；
- DSH Unbound 是独立分支，不代表上游作者或社区维护者的官方发布。
