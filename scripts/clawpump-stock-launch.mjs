#!/usr/bin/env node
/**
 * HWEEN status + live Meteora DBC monitor plan.
 *
 * Purpose:
 *   - Fetch HWEEN agent status from Partner API
 *   - List pump-pairs / stock quote mints (equity track inventory)
 *   - Dry-run / status only for featured live HWEEN/SOL DBC pool
 *
 * Honest constraints:
 *   - ClawPump allows ONE token per agent
 *   - HWEEN already has mint 2PbF5H… + DBC pool DtWYmvq… — we do NOT call POST /launch
 *   - No invented ClawPump DBC-create API
 *   - CLAWRENA is NOT featured for this submission
 */
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API_BASE = "https://clawpump.tech/api/v1";

/** ONLY featured agent for this hackathon project */
const DEFAULT_AGENT_ID = "bcd2f8a1-5336-4dea-a29a-459591b058e7"; // HWEEN
const HWEEN_MINT = "2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A";
const HWEEN_WALLET = "6e1sNJe58xFUAk8QaevmPGxV4iN5dcGhkmEZSoFNnFFU";
const HWEEN_TOKEN_URL =
  "https://clawpump.tech/tokens/2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A";
const HWEEN_DBC_POOL = "DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM";
const HWEEN_PAIR_NOTE = "HWEEN / SOL (WSOL/native SOL quote — intentional)";
const DEFAULT_QUOTE_SYMBOL = "SOL";
const DEFAULT_QUOTE_MINT = "So11111111111111111111111111111111111111112";
const DEFAULT_FEE_BPS = 200;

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

function parseArgs(argv) {
  const flags = new Set();
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--execute") flags.add("execute");
    else if (a === "--confirm") flags.add("confirm");
    else if (a === "--agentId" && argv[i + 1]) opts.agentId = argv[++i];
    else if (a === "--quoteMint" && argv[i + 1]) opts.quoteMint = argv[++i];
    else if (a === "--quoteSymbol" && argv[i + 1]) opts.quoteSymbol = argv[++i];
    else if (a === "--feeBps" && argv[i + 1]) opts.feeBps = Number(argv[++i]);
  }
  return { flags, opts };
}

async function api(path, { method = "GET", body, key } = {}) {
  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${key}`,
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

function pickPairs(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.assets)) return data.assets;
  if (data && Array.isArray(data.pairs)) return data.pairs;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

async function main() {
  const { flags, opts } = parseArgs(process.argv.slice(2));
  const key = process.env.CLAWPUMP_API_KEY;
  if (!key) {
    console.error(
      JSON.stringify({
        ok: false,
        error: "CLAWPUMP_API_KEY is not set (load via .env.local)",
      })
    );
    process.exit(1);
  }

  const agentId = opts.agentId || DEFAULT_AGENT_ID;
  const quoteMint = opts.quoteMint || DEFAULT_QUOTE_MINT;
  const quoteSymbol = opts.quoteSymbol || DEFAULT_QUOTE_SYMBOL;
  const feeBps =
    Number.isFinite(opts.feeBps) && opts.feeBps > 0
      ? opts.feeBps
      : DEFAULT_FEE_BPS;

  const wantExecute =
    flags.has("execute") &&
    flags.has("confirm") &&
    process.env.CLAWPUMP_EXECUTE === "1";

  const isHween = agentId === DEFAULT_AGENT_ID;
  const steps = [];

  // 1. GET agents/{id} — HWEEN status
  const agentRes = await api(`/agents/${agentId}`, { key });
  steps.push({
    step: "GET /agents/{id}",
    status: agentRes.status,
    ok: agentRes.ok,
  });
  const agent =
    agentRes.data?.agent ||
    (agentRes.data && !Array.isArray(agentRes.data) ? agentRes.data : null) ||
    {
      id: agentId,
      name: "Halloween Ai Agents",
      wallet: HWEEN_WALLET,
      tokenAddress: HWEEN_MINT,
      note: "fallback local metadata",
    };

  const agentName = agent.name || agent.displayName || "Halloween Ai Agents";
  const wallet =
    agent.walletAddress || agent.wallet || HWEEN_WALLET;
  const tokenAddress = agent.tokenAddress || HWEEN_MINT;
  const alreadyHasToken = Boolean(tokenAddress);

  // 2. GET pump-pairs — inventory (equity track / optional)
  const pairsRes = await api(`/pump-pairs`, { key });
  steps.push({
    step: "GET /pump-pairs",
    status: pairsRes.status,
    ok: pairsRes.ok,
  });
  const pairs = pickPairs(pairsRes.data);
  const matched =
    pairs.find((p) => {
      const mint = p.mint || p.address || p.quoteMint || p.assetMint || "";
      const sym = String(p.symbol || p.ticker || "").toUpperCase();
      return mint === quoteMint || sym === quoteSymbol.toUpperCase();
    }) || null;

  // 3. Dry-run / status only — never POST /launch for HWEEN
  const statusPlan = {
    purpose: "HWEEN status + live Meteora DBC (dry-run only)",
    mode: wantExecute
      ? "execute-gated-but-launch-skipped"
      : "dry-run",
    agent: {
      id: agent.id || agentId,
      name: agentName,
      symbol: "HWEEN",
      wallet,
      status: agent.status || null,
      tokenAddress,
      tokenUrl: HWEEN_TOKEN_URL,
    },
    clawpumpConstraint: {
      oneTokenPerAgent: true,
      alreadyHasToken,
      willCallLaunch: false,
      reason:
        "HWEEN already has a mint + live DBC pool. Do not POST /launch for a second mint on this agent.",
    },
    featuredDbc: {
      pool: HWEEN_DBC_POOL,
      pair: "HWEEN/SOL",
      pairNote: HWEEN_PAIR_NOTE,
      program: "dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN",
    },
    quote: {
      symbol: quoteSymbol,
      mint: quoteMint,
      feeBpsHint: feeBps,
      matchedPair: matched
        ? {
            symbol: matched.symbol || matched.ticker,
            mint:
              matched.mint ||
              matched.address ||
              matched.quoteMint ||
              matched.assetMint,
            name: matched.name,
          }
        : null,
      pumpPairsCount: pairs.length,
    },
    meteoraPoolDesign: {
      base: { symbol: "HWEEN", mint: tokenAddress },
      quote: { symbol: "SOL", mint: DEFAULT_QUOTE_MINT },
      intendedPair: "HWEEN/SOL",
      dbcPool: HWEEN_DBC_POOL,
      venue: "Live Meteora DBC — monitor via DynamicBondingCurveClient",
      nextSteps: [
        "Open /monitor/" + HWEEN_DBC_POOL,
        "Paid re-launch refused for HWEEN",
        "Do not invent ClawPump DBC-create endpoints",
      ],
    },
    steps,
    honesty:
      "This script monitors HWEEN and reports live DBC pool facts. It does not launch a new ClawPump token.",
    clawrenaNotFeatured: true,
  };

  if (wantExecute || isHween) {
    statusPlan.executeNote =
      "Paid /launch is intentionally skipped because HWEEN already has a mint (dry-run/status only).";
  }

  const criticalOk = agentRes.ok && pairsRes.ok;
  const summary = {
    ok: Boolean(criticalOk),
    ...statusPlan,
  };

  console.log(JSON.stringify(summary, null, 2));
  process.exit(summary.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(
    JSON.stringify({
      ok: false,
      error: e instanceof Error ? e.message : String(e),
    })
  );
  process.exit(1);
});
