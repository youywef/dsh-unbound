import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = path.join(ROOT, "bin", "unbound-report.js");

function run(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 120000,
    maxBuffer: 16 * 1024 * 1024,
  });
}

test("unbound-report --help describes read-only usage", () => {
  const r = run(["--help"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /DSH Unbound report \(read-only\)/);
  assert.match(r.stdout, /status, doctor, selfcheck --json, audit --limit 10/);
});

test("unbound-report produces structured JSON and redacts home directory", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "unbound-report-"));
  try {
    const out = path.join(dir, "report.json");
    const r = run(["--json", "--out", out]);
    assert.equal(r.status, 0, r.stderr);
    const raw = fs.readFileSync(out, "utf8");
    const report = JSON.parse(raw);
    assert.equal(report.tool, "DSH Unbound report");
    assert.equal(report.project.brand, "DSH Unbound");
    assert.equal(report.project.license, "MIT");
    for (const name of ["status", "doctor", "selfcheck", "audit"]) {
      assert.ok(report.commands[name], `missing command ${name}`);
      assert.equal(typeof report.commands[name].exitCode, "number");
    }
    assert.equal(raw.includes(os.homedir()), false, "home directory leaked into report");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("unbound-report Markdown starts with title and includes overview", () => {
  const r = run([]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^# DSH Unbound 诊断报告/);
  assert.match(r.stdout, /## 总览/);
  assert.match(r.stdout, /## selfcheck 逐层状态/);
  assert.match(r.stdout, /由 DSH Unbound `unbound-report` 生成/);
});
