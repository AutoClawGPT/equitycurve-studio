#!/usr/bin/env node
/**
 * CLAWRENA status + stock-pair plan (Meteora).
 *
 * Purpose (renamed from "new ClawPump launch"):
 *   - Fetch CLAWRENA agent status from Partner API
 *   - List pump-pairs / stock quote mints
 *   - Dry-run quote a CLAWRENA × stock Meteora pool design
 *
 * Honest constraints:
 *   - ClawPump allows ONE token per agent
 *   - CLAWRENA already has mint 7pkqvf… — we do NOT call POST /launch for a second mint
 *   - No invented ClawPump DBC-create API
 */
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API_BASE = "https://clawpump.tech/api/v1";

/** ONLY primary agent for this hackathon project */
const DEFAULT_AGENT_ID = "c117ac54-5e58-45a7-bbc1-49947f63ae95"; // CLAWRENA
const CLAWRENA_MINT = "7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene";
const CLAWRENA_WALLET = "7mxJGKLmznGDx1pUMXxgQzfJxZfjRZdTDNK9q245C1e2";
const CLAWRENA_TOKEN_URL =
  "https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene";
const DEFAULT_QUOTE_SYMBOL = "TSLA";
const DEFAULT_QUOTE_MINT = "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB";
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

  const steps = [];

  // 1. GET agents/{id} — CLAWRENA status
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
      name: "CLAWRENA",
      wallet: CLAWRENA_WALLET,
      tokenAddress: CLAWRENA_MINT,
      note: "fallback local metadata",
    };

  const agentName = agent.name || agent.displayName || "CLAWRENA";
  const wallet =
    agent.walletAddress || agent.wallet || CLAWRENA_WALLET;
  const tokenAddress = agent.tokenAddress || CLAWRENA_MINT;
  const alreadyHasToken = Boolean(tokenAddress);

  // 2. GET pump-pairs — stock quote inventory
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

  // 3. Dry-run Meteora pairing plan (no ClawPump /launch — agent already has mint)
  const meteoraPlan = {
    purpose: "CLAWRENA status + stock-pair plan",
    mode: wantExecute
      ? "execute-gated-but-launch-skipped"
      : "dry-run",
    agent: {
      id: agent.id || agentId,
      name: agentName,
      wallet,
      status: agent.status || null,
      tokenAddress,
      tokenUrl: CLAWRENA_TOKEN_URL,
    },
    clawpumpConstraint: {
      oneTokenPerAgent: true,
      alreadyHasToken,
      willCallLaunch: false,
      reason:
        "CLAWRENA already has a mint. Do not POST /launch for a second mint on this agent.",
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
      base: { symbol: "CLAWRENA", mint: tokenAddress },
      quote: { symbol: quoteSymbol, mint: quoteMint },
      intendedPair: `CLAWRENA/${quoteSymbol}`,
      venue: "Meteora (use Studio equity presets / DAMM — not ClawPump DBC-create)",
      nextSteps: [
        "Verify Token Badge on stock quote mint",
        "Size migration ~$750+ USD in quote",
        "Use configs/equity-*.dbc.json + /studio",
        "Do not invent ClawPump DBC-create endpoints",
      ],
    },
    steps,
    honesty:
      "This script monitors CLAWRENA and dry-runs a Meteora stock-pair plan. It does not launch a new ClawPump token.",
  };

  if (wantExecute) {
    meteoraPlan.executeNote =
      "CLAWPUMP_EXECUTE + --execute --confirm set, but /launch is intentionally skipped because CLAWRENA already has a mint.";
  }

  const criticalOk = agentRes.ok && pairsRes.ok;
  const summary = {
    ok: Boolean(criticalOk),
    ...meteoraPlan,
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
