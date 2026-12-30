# Changelog · DSH Unbound

## 1.9.9-unbound.1（开发中）

基于 `dsh-purge Community v1.9.9`（上游提交 `e1f401d`）的独立分支首个开发版本。

### Changed（用户可见品牌与包身份）

- 面板左侧入口、详情标题、状态诊断行和 locale 中的用户可见品牌从 **Purge / Purge Community** 改为 **DSH Unbound**；
- npm 包名改为 **`dsh-unbound`**，模块标识、安装/更新/回滚校验、状态与测试中的包身份同步迁移；旧 `purge-community` / `dsh-purge` 命令别名保留过渡；
- 仓库地址、安装源、更新源全部切到 `https://github.com/youywef/dsh-unbound`；旧 `dsh-purge Community` Release 链接在升级识别中继续兼容；
- 重写根目录 `README.md` / `README.zh-CN.md` 为 DSH Unbound 自己的简洁文档；上游原始文档保留在 `docs/upstream/`；
- 面板主题主色从上游的绿色系改为 DSH Unbound 的蓝色系（`#2563eb` / `#1d4ed8`），重新构建 `client.js`；
- 面板源码中的帮助/欢迎链接指向本分支仓库；通过 `npm run build:client` 重新生成 `client.js`（`npm run check:client` 校验一致）。

### Added

- 新增 `unbound-report` 只读诊断报告工具：
  - 汇总 `status`、`doctor`、`selfcheck --json`、`audit --limit 10`；
  - 默认输出 Markdown，支持 `--json` 输出结构化数据、`--out <file>` 写入文件；
  - 报告对用户主目录和用户名做脱敏，不修改宿主、不自动应用补丁、不触发重启。
- `package.json` 增加 `dsh-unbound` 和 `unbound-report` 命令入口，并保留上游原有 `bin` 入口以兼容旧用法。

### Attribution

- 保留上游 MIT `LICENSE`、`NOTICE.md`、`CONTRIBUTORS.md` 与第三方许可；
- 新增 `UPSTREAM.md`，记录原始作者、社区维护者、上游版本和提交；
- 本分支为用户可见品牌 **DSH Unbound**，与上游作者无关联、未获官方背书。

### Verified（隔离副本）

- 在复制出的 DSH `resources\app` + 独立 `DSH_HOME` 中安装 tarball、应用补丁、重启 Web 实例：`applied=56/56, pending=0, issues=0`；
- 在隔离副本中执行 `revert --all`：输出 `回滚完成 / Revert done`，`prompt-inject.md` 保留；selfcheck 回到 `pending`；再执行 `apply` 回到 `applied=56/56`。

### Not changed

- 未修改上游 73 条宿主补丁逻辑；
- 未修改用户 `prompt-inject.md`、规则集和已有配置；
- 未执行安装、应用补丁、重启 DSH 或修改本地插件。
