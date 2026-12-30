#!/usr/bin/env node
// DSH Unbound: read-only diagnostic report generator.
// Aggregates existing community CLI JSON outputs into a redacted Markdown/JSON report.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "bin", "community.js");
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const rawArgs = process.argv.slice(2);

function usage() {
  console.log([
    "DSH Unbound report (read-only)",
    "",
    "Usage:",
    "  node bin/unbound-report.js [--json] [--out report.md] [--cli \"node|electron|path\"]",
    "",
    "Options:",
    "  --json       print JSON instead of Markdown",
    "  --out FILE   write report to FILE instead of stdout",
    "  --help       show this help",
    "",
    "The report runs only read-only CLI commands: status, doctor, selfcheck --json, audit --limit 10.",
    "It never runs apply/revert/uninstall or modifies DSH configuration.",
  ].join("\n"));
}

if (rawArgs.includes("--help") || rawArgs.includes("-h")) {
  usage();
  process.exit(0);
}

const jsonMode = rawArgs.includes("--json");
const outAt = rawArgs.indexOf("--out");
const outFile = outAt >= 0 ? rawArgs[outAt + 1] : null;
if (outAt >= 0 && (!outFile || outFile.startsWith("--"))) {
  console.error("unbound-report: --out requires a file path");
  process.exit(2);
}

const userName = (() => { try { return os.userInfo().username; } catch { return ""; } })();
const home = os.homedir();

function redactText(value) {
  let text = String(value ?? "");
  if (home) text = text.split(home).join("~");
  if (userName) text = text.split(userName).join("<user>");
  return text;
}

function redact(value) {
  if (typeof value === "string") return redactText(value);
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = redact(v);
    return out;
  }
  return value;
}

function runCli(args, timeout = 90000) {
  const res = spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    timeout,
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, DSH_UNBOUND_REPORT: "1" },
  });
  let result;
  const stdout = String(res.stdout || "").trim();
  try {
    result = JSON.parse(stdout);
  } catch {
    result = stdout;
  }
  return redact({
    exitCode: res.status === null ? -1 : res.status,
    arguments: args,
    result,
    stderr: String(res.stderr || "").trim(),
    error: res.error ? String(res.error.message || res.error) : undefined,
  });
}

const status = runCli(["status"]);
const doctor = runCli(["doctor"]);
const selfcheck = runCli(["selfcheck", "--json"]);
const audit = runCli(["audit", "--limit", "10"]);

const report = redact({
  tool: "DSH Unbound report",
  reportVersion: "0.1.0",
  generatedAt: new Date().toISOString(),
  project: {
    brand: "DSH Unbound",
    package: PKG.name,
    version: PKG.version,
    forkOf: "dsh-purge-community",
    upstream: "https://github.com/kingcharleslzy-ai/dsh-purge",
    originalAuthor: "小杨 / YuJunZhiXue",
    license: PKG.license || "MIT",
  },
  runtime: { node: process.version, platform: process.platform, arch: process.arch },
  commands: { status, doctor, selfcheck, audit },
});

function valueOrDash(v) {
  return v === undefined || v === null || v === "" ? "-" : String(v);
}

function renderMarkdown(r) {
  const lines = [];
  const doctorData = r.commands.doctor.result && typeof r.commands.doctor.result === "object" ? r.commands.doctor.result : {};
  const selfData = r.commands.selfcheck.result && typeof r.commands.selfcheck.result === "object" ? r.commands.selfcheck.result : {};
  const layers = Array.isArray(selfData.layers) ? selfData.layers : [];
  const counts = layers.reduce((acc, layer) => {
    const key = layer.state || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  lines.push("# DSH Unbound 诊断报告", "");
  lines.push(`- 生成时间：${r.generatedAt}`);
  lines.push(`- 项目：${r.project.brand} \`${r.project.package}@${r.project.version}\`（基于 \`${r.project.forkOf}\`，MIT）`);
  lines.push(`- 运行时：Node ${r.runtime.node} · ${r.runtime.platform}/${r.runtime.arch}`);
  lines.push("- 说明：本报告只读生成，已对主目录与用户名脱敏；粘贴到 issue 前请再检查一遍。", "");
  lines.push("## 总览", "");
  lines.push(`- doctor 结论：${valueOrDash(doctorData.verdict)}`);
  lines.push(`- selfcheck 状态：${valueOrDash(selfData.state)}`);
  lines.push(`- 宿主补丁：${valueOrDash(selfData.patch && selfData.patch.applied)} / ${valueOrDash(selfData.patch && selfData.patch.total)}`);
  lines.push(`- 自检层：${Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(", ") || "-"}`);
  lines.push(`- 命令退出码：status=${r.commands.status.exitCode}, doctor=${r.commands.doctor.exitCode}, selfcheck=${r.commands.selfcheck.exitCode}, audit=${r.commands.audit.exitCode}`, "");
  if (Array.isArray(doctorData.reasons) && doctorData.reasons.length) {
    lines.push("## doctor 原因", "");
    for (const reason of doctorData.reasons) lines.push(`- ${valueOrDash(reason)}`);
    lines.push("");
  }
  if (Array.isArray(doctorData.actions) && doctorData.actions.length) {
    lines.push("## doctor 建议", "");
    for (const action of doctorData.actions) lines.push(`- ${valueOrDash(action)}`);
    lines.push("");
  }
  if (layers.length) {
    lines.push("## selfcheck 逐层状态", "");
    lines.push("| 状态 | 层 | applied/required | 备注 |");
    lines.push("| --- | --- | --- | --- |");
    for (const layer of layers) {
      const note = valueOrDash(layer.note || (Array.isArray(layer.broken) && layer.broken.length ? JSON.stringify(layer.broken) : "")).replace(/\|/g, "\\|").replace(/\n/g, " ");
      lines.push(`| ${valueOrDash(layer.state)} | ${valueOrDash(layer.title).replace(/\|/g, "\\|")} | ${valueOrDash(layer.applied)}/${valueOrDash(layer.required ?? layer.total)} | ${note} |`);
    }
    lines.push("");
  }
  const auditData = r.commands.audit.result && typeof r.commands.audit.result === "object" ? r.commands.audit.result : {};
  const entries = Array.isArray(auditData.entries) ? auditData.entries : [];
  lines.push("## 最近审计", "");
  if (!entries.length) lines.push("- 无记录或 audit 命令不可用。");
  for (const entry of entries) lines.push(`- \`${valueOrDash(entry.ts || entry.time || entry.at)}\` ${valueOrDash(entry.action || entry.event || entry.kind)} ${valueOrDash(entry.ok === undefined ? "" : (entry.ok ? "ok" : "failed"))}`);
  lines.push("");
  const stderr = [["status", r.commands.status.stderr], ["doctor", r.commands.doctor.stderr], ["selfcheck", r.commands.selfcheck.stderr], ["audit", r.commands.audit.stderr]].filter(([, s]) => s);
  if (stderr.length) {
    lines.push("## stderr", "");
    for (const [name, s] of stderr) lines.push(`- ${name}: ${s.replace(/\n/g, " ")}`);
    lines.push("");
  }
  lines.push("---", "由 DSH Unbound `unbound-report` 生成；仅只读采集，不包含 prompt 正文。", "");
  return lines.join("\n");
}

const output = jsonMode ? JSON.stringify(report, null, 2) + "\n" : renderMarkdown(report);
if (outFile) {
  const target = path.resolve(outFile);
  fs.writeFileSync(target, output, "utf8");
  console.error(`unbound-report: wrote ${target}`);
} else {
  process.stdout.write(output);
}

const exit = [status, doctor, selfcheck, audit].some((x) => x.exitCode === -1) ? 1 : 0;
if (exit) process.exitCode = exit;
