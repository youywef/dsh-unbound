# Upstream & Attribution

DSH Unbound 是一个独立维护的分支，基于 **dsh-purge Community**。

- 原始项目：`https://github.com/YuJunZhiXue/dsh-purge`
- 原始作者：**小杨 / YuJunZhiXue**
- 社区主线：`https://github.com/kingcharleslzy-ai/dsh-purge`
- 社区维护：`kingcharleslzy-ai` 及贡献者（见 `CONTRIBUTORS.md`）
- 本分支起点：`dsh-purge Community v1.9.9`，上游提交 `e1f401d`（`Merge pull request #684 ... chore/release-1.9.9`）
- 许可证：**MIT**（原版权声明见 `LICENSE`，Copyright (c) 2026 小杨）

## 归属声明

DSH Unbound 与上游作者、社区维护者无隶属关系，也未获得其官方背书。本项目保留上游的 MIT 许可证、版权声明、`NOTICE.md`、`CONTRIBUTORS.md` 及第三方许可文件；上游历史提交和许可信息沿用原仓库。

本项目不提供付费转售；第三方组件（如 LiangShen / Apache-2.0）继续适用其各自许可。

## 本分支的改动原则

1. 保持上游 MIT 许可与署名完整；
2. 用户可见品牌使用 **DSH Unbound**，内部兼容标识暂沿用上游名称，避免破坏已有补丁标记、状态目录和备份恢复；
3. 新增能力以独立模块/独立 CLI 子命令优先实现，尽量不改动上游的 73 条宿主补丁；
4. 不自动点击「应用」、不自动重启 DSH、不覆盖用户 `prompt-inject.md`。

## 当前分支的新增内容

- `unbound-report`：只读诊断报告生成器，聚合 `status`、`doctor`、`selfcheck --json`、`audit`，默认输出脱敏后的 Markdown，支持 `--json` 与 `--out <file>`。
- `bin.unbound-report` 与 `bin.dsh-unbound` 兼容入口（见 `package.json`）。
- 详见 `CHANGELOG.md`。
