#!/usr/bin/env node
/**
 * Meteora DBC equity config dry-run.
 * Validates configs/equity-*.dbc.json and constructs DynamicBondingCurveClient.
 * NEVER sends mainnet txs. No private key required.
 */
import { readFileSync, readdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { Connection } from "@solana/web3.js";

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

const MIGRATION_USD_HINT = 750;
const TOKEN_BADGE_WARNING =
  "Stock quote mints (xStocks / Token-2022) typically require a DBC Token Badge. Verify deriveTokenBadgeAddress / client.state.getTokenBadge before any mainnet createConfig/createPool. Contact Meteora if the badge is missing.";

function validateConfig(j, file) {
  const errs = [];
  if (!j.quoteMint) errs.push("missing quoteMint");
  if (!j.quoteSymbol) errs.push("missing quoteSymbol");
  if (!j.dbcConfig) errs.push("missing dbcConfig");
  else {
    if (j.dbcConfig.migration?.migrationOption !== 1)
      errs.push("migrationOption must be 1 (DAMM v2)");
    if (j.dbcConfig.token?.tokenQuoteDecimal !== 8)
      errs.push("tokenQuoteDecimal expected 8 for xStocks");
    const ld = j.dbcConfig.liquidityDistribution || {};
    const lock =
      (ld.partnerPermanentLockedLiquidityPercentage || 0) +
      (ld.creatorPermanentLockedLiquidityPercentage || 0);
    if (lock < 10) errs.push(`permanent lock ${lock}% < 10%`);
    if (!j.dbcConfig.requiresTokenBadge)
      errs.push("requiresTokenBadge should be true for stock quotes");
  }
  return { file, ok: errs.length === 0, errs, quoteSymbol: j.quoteSymbol, designRationale: j.designRationale || null };
}

async function main() {
  const dir = join(root, "configs");
  const files = readdirSync(dir).filter(
    (f) => f.startsWith("equity-") && f.endsWith(".dbc.json")
  );
  if (!files.length) {
    console.error(JSON.stringify({ ok: false, error: "No equity-*.dbc.json configs" }));
    process.exit(1);
  }

  const validations = files.map((f) => {
    const j = JSON.parse(readFileSync(join(dir, f), "utf8"));
    return validateConfig(j, f);
  });
  const configsOk = validations.every((v) => v.ok);

  const rpc =
    process.env.NEXT_PUBLIC_SOLANA_RPC ||
    process.env.SOLANA_RPC ||
    "https://api.mainnet-beta.solana.com";

  let sdk = null;
  let clientOk = false;
  let clientNote = "";
  try {
    sdk = await import("@meteora-ag/dynamic-bonding-curve-sdk");
    const { DynamicBondingCurveClient } = sdk;
    if (!DynamicBondingCurveClient) {
      throw new Error("DynamicBondingCurveClient export missing");
    }
    const connection = new Connection(rpc, "confirmed");
    const client =
      typeof DynamicBondingCurveClient.create === "function"
        ? DynamicBondingCurveClient.create(connection)
        : new DynamicBondingCurveClient(connection);
    clientOk = Boolean(client && (client.state || client.pool || client.connection));
    clientNote = clientOk
      ? `DynamicBondingCurveClient constructed against ${rpc}`
      : "Client constructed but unexpected shape";
  } catch (e) {
    clientNote = e instanceof Error ? e.message : String(e);
  }

  const hasPrivateKey = Boolean(
    process.env.SOLANA_PRIVATE_KEY &&
      process.env.SOLANA_PRIVATE_KEY !== "[SENSITIVE]" &&
      process.env.SOLANA_PRIVATE_KEY.length > 0
  );
  const dbcExecute = process.env.DBC_EXECUTE === "1";
  const mode =
    dbcExecute && hasPrivateKey ? "execute-requested" : "dry-run";

  // Still default dry-run: we never send txs from this script
  if (mode === "execute-requested") {
    console.error(
      "DBC_EXECUTE=1 + SOLANA_PRIVATE_KEY present — signing would be available, but this script still refuses to send mainnet txs (use Studio / meteora-invent intentionally)."
    );
  } else if (hasPrivateKey) {
    console.error(
      "SOLANA_PRIVATE_KEY present — signing would be available; default remains dry-run (set DBC_EXECUTE=1 only for intentional ops tooling elsewhere)."
    );
  }

  const rationaleSamples = validations
    .filter((v) => v.designRationale)
    .map((v) => ({ file: v.file, designRationale: v.designRationale }));

  const summary = {
    ok: configsOk && clientOk,
    mode: "dry-run",
    migrationUsdHint: MIGRATION_USD_HINT,
    tokenBadgeWarning: TOKEN_BADGE_WARNING,
    equityDesignRationale: {
      vsMeme:
        "Memecoins use steep early curves and sniper-friendly short discovery. Equity-like assets need slower multi-segment / mid-price discovery, decaying anti-snipe fees via fee scheduler (not RateLimiter), graduation sized to real USD liquidity in the stock quote (~$750+), and ≥10% LP permanently locked on DAMM v2 migration.",
      migration: `Keepers migrate stock-quote pairs when threshold ≥ ~$${MIGRATION_USD_HINT} USD equivalent.`,
      dammV2: "migrationOption must be 1 (DAMM v2 only).",
      configs: rationaleSamples,
    },
    validations,
    sdk: {
      package: "@meteora-ag/dynamic-bonding-curve-sdk",
      DynamicBondingCurveClient: clientOk,
      note: clientNote,
      rpc,
      exportsSample: sdk ? Object.keys(sdk).slice(0, 12) : [],
    },
    signing: {
      privateKeyPresent: hasPrivateKey,
      DBC_EXECUTE: dbcExecute,
      willSendMainnetTxs: false,
      note: "No private key used. Dry-run only — Meteora DBC create is SDK/scripts, not ClawPump.",
    },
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
