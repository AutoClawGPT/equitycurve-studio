#!/usr/bin/env node
/**
 * Stocklana dual-track pipeline orchestrator (dry-run by default).
 * 1) configs:validate
 * 2) clawpump-stock-launch dry-run
 * 3) dbc-equity-dry-run
 * Writes artifacts/stocklana-pipeline-report.json
 */
import { spawnSync } from "child_process";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnvFile(join(root, ".env.local"));
loadEnvFile(join(root, ".env"));

function runNode(scriptRel) {
  const script = join(root, scriptRel);
  const r = spawnSync(process.execPath, [script], {
    cwd: root,
    encoding: "utf8",
    env: process.env,
    maxBuffer: 10 * 1024 * 1024,
  });
  return {
    script: scriptRel,
    exitCode: r.status ?? 1,
    signal: r.signal,
    stdout: r.stdout || "",
    stderr: r.stderr || "",
  };
}

function tryParseJson(text) {
  const t = (text || "").trim();
  if (!t) return null;
  // Prefer last JSON object in output (scripts may log to stderr first)
  try {
    return JSON.parse(t);
  } catch {
    const start = t.indexOf("{");
    const end = t.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(t.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

const startedAt = new Date().toISOString();
const steps = [];

console.log("==> configs:validate");
const validate = runNode("scripts/validate-configs.mjs");
steps.push({
  name: "configs:validate",
  exitCode: validate.exitCode,
  ok: validate.exitCode === 0,
  stdout: validate.stdout.trim(),
  stderr: validate.stderr.trim(),
});
console.log(validate.stdout || validate.stderr);

console.log("==> clawpump-stock-launch (dry-run)");
const claw = runNode("scripts/clawpump-stock-launch.mjs");
const clawJson = tryParseJson(claw.stdout) || tryParseJson(claw.stderr);
steps.push({
  name: "clawpump-stock-launch",
  exitCode: claw.exitCode,
  ok: claw.exitCode === 0,
  summary: clawJson,
  stderr: claw.stderr.trim() || undefined,
});
if (claw.stdout) console.log(claw.stdout);
if (claw.stderr) console.error(claw.stderr);

console.log("==> dbc-equity-dry-run");
const dbc = runNode("scripts/dbc-equity-dry-run.mjs");
const dbcJson = tryParseJson(dbc.stdout) || tryParseJson(dbc.stderr);
steps.push({
  name: "dbc-equity-dry-run",
  exitCode: dbc.exitCode,
  ok: dbc.exitCode === 0,
  summary: dbcJson,
  stderr: dbc.stderr.trim() || undefined,
});
if (dbc.stdout) console.log(dbc.stdout);
if (dbc.stderr) console.error(dbc.stderr);

const ok = steps.every((s) => s.ok);
const report = {
  ok,
  startedAt,
  finishedAt: new Date().toISOString(),
  clawpumpKeyConfigured: Boolean(process.env.CLAWPUMP_API_KEY),
  tracks: {
    clawpump:
      "Stock-paired pump.fun via Partner API pumpQuoteMint / launch/self-funded — not DBC create",
    meteoraDbc:
      "Equity DBC configs + DynamicBondingCurveClient dry-run — SDK/scripts, no ClawPump DBC endpoints",
  },
  steps: steps.map((s) => ({
    name: s.name,
    ok: s.ok,
    exitCode: s.exitCode,
    // keep nested summary compact for report file
    summary: s.summary
      ? {
          ok: s.summary.ok,
          mode: s.summary.mode,
          agent: s.summary.agent,
          quote: s.summary.quote,
          cost: s.summary.cost,
          steps: s.summary.steps,
          migrationUsdHint: s.summary.migrationUsdHint,
          sdk: s.summary.sdk
            ? {
                DynamicBondingCurveClient: s.summary.sdk.DynamicBondingCurveClient,
                note: s.summary.sdk.note,
                rpc: s.summary.sdk.rpc,
              }
            : undefined,
          validations: s.summary.validations?.map((v) => ({
            file: v.file,
            ok: v.ok,
            errs: v.errs,
          })),
          stdout: typeof s.stdout === "string" ? s.stdout : undefined,
        }
      : s.stdout
        ? { stdout: s.stdout }
        : undefined,
    stderr: s.stderr,
  })),
};

const artDir = join(root, "artifacts");
mkdirSync(artDir, { recursive: true });
const outPath = join(artDir, "stocklana-pipeline-report.json");
writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");

console.log(
  JSON.stringify(
    {
      ok,
      report: outPath,
      stepResults: steps.map((s) => ({ name: s.name, ok: s.ok, exitCode: s.exitCode })),
    },
    null,
    2
  )
);

process.exit(ok ? 0 : 1);
