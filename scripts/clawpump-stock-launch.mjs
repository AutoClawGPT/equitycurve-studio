#!/usr/bin/env node
/**
 * ClawPump stock-paired pump.fun launch (self-funded) dry-run / gated execute.
 * Uses Partner API: agents, pump-pairs, launch/self-funded.
 * Never invents Meteora DBC-create endpoints — ClawPump = pumpQuoteMint stock pairs only.
 */
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const API_BASE = "https://clawpump.tech/api/v1";

const DEFAULT_AGENT_ID = "ad3b3401-2a15-4cd0-bdf5-05dd7fb4dcfb"; // CLAWRENAi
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

function extractCost(data) {
  if (!data || typeof data !== "object") return null;
  // GET /launch/self-funded shape: creationFeeSol, standardCostSol, payTo, quoteMint, …
  if (
    data.standardCostSol != null ||
    data.creationFeeSol != null ||
    data.payTo != null
  ) {
    return {
      payTo: data.payTo ?? null,
      quoteMint: data.quoteMint ?? null,
      paymentMethod: data.paymentMethod ?? null,
      creationFeeSol: data.creationFeeSol ?? null,
      defaultDevBuySol: data.defaultDevBuySol ?? null,
      standardCostSol: data.standardCostSol ?? null,
      quoteValidForSeconds: data.quoteValidForSeconds ?? null,
    };
  }
  const payment = data.payment || data.quote || data.cost || null;
  if (payment && typeof payment === "object") {
    return {
      amountLamports: payment.amountLamports ?? payment.lamports ?? null,
      amountSol: payment.amountSol ?? payment.sol ?? null,
      payTo: payment.payTo ?? payment.recipient ?? null,
      currency: payment.currency ?? "SOL",
      rawKeys: Object.keys(payment),
    };
  }
  if (data.amountLamports != null || data.costSol != null) {
    return {
      amountLamports: data.amountLamports ?? null,
      amountSol: data.costSol ?? data.amountSol ?? null,
      payTo: data.payTo ?? null,
    };
  }
  return null;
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
  const mode = wantExecute ? "execute" : "dry-run";

  const steps = [];

  // 1. GET agents/{id}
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
      name: "CLAWRENAi",
      note: "fallback local metadata",
    };

  // 2. GET pump-pairs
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

  // 3. GET launch/self-funded?quoteMint=
  const costPath = `/launch/self-funded?quoteMint=${encodeURIComponent(quoteMint)}`;
  const costRes = await api(costPath, { key });
  steps.push({
    step: "GET /launch/self-funded?quoteMint=",
    status: costRes.status,
    ok: costRes.ok,
  });
  const cost = extractCost(costRes.data) || {
    note: "see upstream GET body",
    upstreamStatus: costRes.status,
  };

  // 4. POST preflight to self-funded
  const wallet =
    agent.walletAddress ||
    agent.wallet ||
    "y3E4zpej4wLZrH5pBUbeLcYA1kV9vyemmbiqb3pcsf9";
  const agentName = agent.name || agent.displayName || "CLAWRENAi";
  const preflightBody = {
    preflight: true,
    agentId,
    agentName,
    name: `${agentName} ${quoteSymbol}`,
    symbol: `CLAW${quoteSymbol}`.slice(0, 10),
    description: `Stocklana dual-track stock-paired agent token quoted in ${quoteSymbol} xStock via ClawPump pump.fun (pumpQuoteMint). Dry-run / preflight only unless CLAWPUMP_EXECUTE=1 + --execute --confirm.`,
    imageUrl: "https://clawpump.tech/favicon.ico",
    walletAddress: wallet,
    quoteMint,
    pumpQuoteMint: quoteMint,
    pumpCreatorFeeBps: feeBps,
  };

  let preflightRes = { ok: false, status: 0, data: null };
  if (mode === "dry-run") {
    preflightRes = await api(`/launch/self-funded`, {
      method: "POST",
      body: preflightBody,
      key,
    });
    steps.push({
      step: "POST /launch/self-funded (preflight:true)",
      status: preflightRes.status,
      ok: preflightRes.ok,
      mode: "preflight",
    });
  } else {
    // Gated execute: still start with preflight; full paid retry requires payment proof.
    preflightRes = await api(`/launch/self-funded`, {
      method: "POST",
      body: preflightBody,
      key,
    });
    steps.push({
      step: "POST /launch/self-funded (preflight:true) before execute",
      status: preflightRes.status,
      ok: preflightRes.ok,
      mode: "execute-gated",
      note: "Execute path requires human payment + txSignature/preflightToken; script does not auto-pay.",
    });
  }

  const summary = {
    ok: steps.every((s) => s.ok || s.status === 402 || s.status === 200),
    mode,
    executeGates: {
      CLAWPUMP_EXECUTE: process.env.CLAWPUMP_EXECUTE === "1",
      flagExecute: flags.has("execute"),
      flagConfirm: flags.has("confirm"),
      wouldExecute: wantExecute,
    },
    agent: {
      id: agent.id || agentId,
      name: agentName,
      wallet,
      status: agent.status || null,
      tokenAddress: agent.tokenAddress ?? null,
    },
    quote: {
      symbol: quoteSymbol,
      mint: quoteMint,
      feeBps,
      matchedPair: matched
        ? {
            symbol: matched.symbol || matched.ticker,
            mint: matched.mint || matched.address || matched.quoteMint || matched.assetMint,
            name: matched.name,
          }
        : null,
      pumpPairsCount: pairs.length,
    },
    cost,
    steps,
    preflight: {
      status: preflightRes.status,
      // Avoid dumping huge/sensitive payment tokens in full — summarize keys
      keys:
        preflightRes.data && typeof preflightRes.data === "object"
          ? Object.keys(preflightRes.data)
          : [],
      hasPayment: Boolean(preflightRes.data?.payment),
      hasRetryWith: Boolean(preflightRes.data?.retryWith),
      message:
        preflightRes.data?.message ||
        preflightRes.data?.error ||
        (preflightRes.ok ? "preflight ok" : "see status"),
    },
    honesty:
      "ClawPump launches stock-paired pump.fun tokens via pumpQuoteMint. Meteora DBC create is SDK/scripts — not ClawPump.",
  };

  // Soft-ok: dry-run succeeds if agent+pairs fetched and preflight returned (even 402 payment-required)
  const criticalOk =
    agentRes.ok &&
    pairsRes.ok &&
    (preflightRes.ok ||
      preflightRes.status === 402 ||
      preflightRes.status === 200);
  summary.ok = Boolean(criticalOk);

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
