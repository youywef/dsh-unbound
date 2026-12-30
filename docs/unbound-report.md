# unbound-report — DSH Unbound 只读诊断报告

`unbound-report` 是 DSH Unbound 分支新增的独立 CLI，不是上游原有功能。

它把四个现有只读命令的结果聚合为一份适合贴到 GitHub issue 的报告：

- `status`
- `doctor`
- `selfcheck --json`
- `audit --limit 10`

## 用法

```powershell
# 在项目根目录
node bin\unbound-report.js --out report.md
node bin\unbound-report.js --json --out report.json
node bin\unbound-report.js --help
```

安装后（package bin）：

```powershell
unbound-report --out report.md
unbound-report --json
```

## 报告内容

- 生成时间、DSH Unbound 版本/上游版本、Node 平台信息
- doctor 结论、原因与建议
- selfcheck 状态、宿主补丁计数、自检层状态统计
- 逐层自检表（状态 / 层 / applied-required / 备注）
- 最近 10 条审计记录

## 安全边界

- **只读**：只运行 `status`、`doctor`、`selfcheck`、`audit`，不运行 apply / revert / uninstall / rollback；
- 不修改 `prompt-inject.md`、不修改 DSH 配置、不触发重启；
- 自动把用户主目录替换为 `~`、用户名替换为 `<user>`；发布前仍建议人工检查；
- 不包含 prompt 正文（selfcheck 的备注只说明就绪状态和路径）。

## 从源码目录运行的注意事项

从源码目录直接 `node bin/unbound-report.js` 时，CLI 没有运行在已安装的 DSH 宿主上下文中，可能看到：

```text
宿主补丁：0 / 73
selfcheck 状态：unknown
```

以及 19 个 `unknown` 层。这是正常的“宿主未定位”，不代表当前已安装的 Purge 插件失效。把它装进 DSH profile 后，再在插件环境内运行即可读取真实宿主状态。

## 测试

```powershell
node --test test\unbound-report.test.mjs
```

覆盖：`--help`、JSON 结构、Markdown 标题/总览、主目录脱敏。
