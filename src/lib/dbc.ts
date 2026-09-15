/**
 * Meteora DBC helpers + transaction builder stubs.
 * Real SDK imports are used; full on-chain submit requires funded wallet + RPC.
 * readPoolMonitor uses DynamicBondingCurveClient for real progress when possible.
 */

import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import {
  DBC_PROGRAM_ID,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_DBC_POOL,
  HWEEN_MINT,
  MIGRATION_USD_HINT,
  STOCK_QUOTES,
  WSOL_MINT,
  resolveFeaturedDbcPool,
} from "./constants";

export type EquityDbcConfig = {
  quoteMint: string;
  quoteSymbol: string;
  designRationale?: Record<string, string>;
  dbcConfig: {
    buildCurveMode: number;
    initialMarketCap: number;
    migrationMarketCap: number;
    percentageSupplyOnMigration: number;
    token: {
      totalTokenSupply: number;
      tokenBaseDecimal: number;
      tokenQuoteDecimal: number;
      tokenType: number;
      tokenAuthorityOption: number;
      leftover: number;
    };
    fee: {
      baseFeeParams: {
        baseFeeMode: number;
        feeSchedulerParam: {
          startingFeeBps: number;
          endingFeeBps: number;
          numberOfPeriod: number;
          totalDuration: number;
        };
      };
      dynamicFeeEnabled: boolean;
      collectFeeMode: number;
      creatorTradingFeePercentage: number;
      poolCreationFee: number;
      enableFirstSwapWithMinFee: boolean;
    };
    migration: {
      migrationOption: number;
      migrationFeeOption: number;
      migrationFee: { feePercentage: number; creatorFeePercentage: number };
    };
    liquidityDistribution: {
      partnerLiquidityPercentage: number;
      creatorLiquidityPercentage: number;
      partnerPermanentLockedLiquidityPercentage: number;
      creatorPermanentLockedLiquidityPercentage: number;
    };
    lockedVesting: Record<string, number>;
    activationType: number;
    requiresTokenBadge: boolean;
    migrationQuoteThresholdUsdHint: number;
  };
};

export type PoolMonitorSnapshot = {
  poolAddress: string;
  quoteMint: string;
  quoteSymbol?: string;
  baseMint?: string;
  baseSymbol?: string;
  progressPct: number;
  quoteReserve: number;
  migrationThreshold: number;
  migrationThresholdUsd: number;
  feesCollectedQuote: number;
  migrationStatus: "bonding" | "ready" | "migrated" | "unknown";
  migrationOption: "DAMM v2" | "unknown";
  tokenBadgeRequired: boolean;
  tokenBadgePresent: boolean | null;
  source: "on-chain" | "stub";
  notes: string[];
  liveMeteoraDbc?: boolean;
};

function bnToNumber(value: unknown): number {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") return Number(value);
  if (
    typeof value === "object" &&
    value !== null &&
    "toString" in value &&
    typeof (value as { toString: () => string }).toString === "function"
  ) {
    return Number((value as { toString: () => string }).toString());
  }
  return Number(value);
}

function pubkeyToString(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toBase58" in value &&
    typeof (value as { toBase58: () => string }).toBase58 === "function"
  ) {
    return (value as { toBase58: () => string }).toBase58();
  }
  return String(value);
}

function isFeaturedHweenPool(poolAddress: string): boolean {
  const featured = resolveFeaturedDbcPool();
  return (
    poolAddress === featured ||
    poolAddress === HWEEN_DBC_POOL ||
    poolAddress === FEATURED_TOKENIZED_AGENT.dbcPool
  );
}

function isSolQuoteMint(mint: string): boolean {
  return (
    mint === WSOL_MINT ||
    mint === "11111111111111111111111111111111" ||
    mint === ""
  );
}

/** Dynamically import SDK so client bundles can tree-shake / SSR safely */
export async function getDbcSdk() {
  const sdk = await import("@meteora-ag/dynamic-bonding-curve-sdk");
  return sdk;
}

export function getRpcEndpoint(): string {
  return (
    process.env.NEXT_PUBLIC_SOLANA_RPC ||
    process.env.SOLANA_RPC ||
    "https://api.mainnet-beta.solana.com"
  );
}

export function createConnection(): Connection {
  return new Connection(getRpcEndpoint(), "confirmed");
}

export function isStockQuoteMint(mint: string): boolean {
  return Object.values(STOCK_QUOTES).some((q) => q.mint === mint);
}

/**
 * STUB: Build create-config + create-pool transaction intents.
 * Labels clearly that this does not submit without wallet signing + funded accounts.
 */
export async function buildDbcPoolCreateStub(params: {
  config: EquityDbcConfig;
  baseMintLabel: string;
  creator: string;
  dryRun?: boolean;
}): Promise<{
  dryRun: boolean;
  programId: string;
  steps: Array<{
    step: string;
    status: "stub" | "ready";
    detail: string;
  }>;
  payloadPreview: Record<string, unknown>;
  warnings: string[];
}> {
  const { config, baseMintLabel, creator, dryRun = true } = params;
  const warnings: string[] = [];

  if (config.dbcConfig.migration.migrationOption !== 1) {
    warnings.push("Only DAMM v2 (migrationOption: 1) is allowed for new configs.");
  }
  if (config.dbcConfig.requiresTokenBadge) {
    warnings.push(
      "Stock quote mints typically require a DBC Token Badge. UI must verify badge before mainnet submit — contact Meteora if missing."
    );
  }
  const locked =
    config.dbcConfig.liquidityDistribution.partnerPermanentLockedLiquidityPercentage +
    config.dbcConfig.liquidityDistribution.creatorPermanentLockedLiquidityPercentage;
  if (locked < 10) {
    warnings.push("DAMM v2 requires ≥10% LP permanently locked.");
  }

  let sdkVersionNote = "SDK import pending";
  try {
    const sdk = await getDbcSdk();
    sdkVersionNote = `SDK loaded: keys=${Object.keys(sdk).slice(0, 8).join(", ")}…`;
  } catch (e) {
    warnings.push(`SDK import failed: ${e instanceof Error ? e.message : String(e)}`);
  }

  return {
    dryRun,
    programId: DBC_PROGRAM_ID,
    steps: [
      {
        step: "1. deriveTokenBadgeAddress (if Token-2022 stock quote)",
        status: "stub",
        detail:
          "Call deriveTokenBadgeAddress / client.state.getTokenBadge for quote mint before createConfig.",
      },
      {
        step: "2. createConfig",
        status: "stub",
        detail:
          "Build DBC config account with fee scheduler (no RateLimiter), DAMM v2 migration, equity curve params.",
      },
      {
        step: "3. createPool / createVirtualPool",
        status: "stub",
        detail: `Virtual pool for base=${baseMintLabel} quoted in ${config.quoteSymbol} (${config.quoteMint}). Pass tokenBadge remaining accounts when required.`,
      },
      {
        step: "4. wallet.signTransaction + sendRawTransaction",
        status: dryRun ? "stub" : "ready",
        detail: dryRun
          ? "Dry-run: no transaction submitted. Toggle dry-run off and connect wallet to attempt mainnet."
          : `Would sign with creator ${creator} against ${getRpcEndpoint()}`,
      },
    ],
    payloadPreview: {
      programId: DBC_PROGRAM_ID,
      quoteMint: config.quoteMint,
      quoteSymbol: config.quoteSymbol,
      creator,
      buildCurveMode: config.dbcConfig.buildCurveMode,
      migrationOption: config.dbcConfig.migration.migrationOption,
      migrationQuoteThresholdUsdHint:
        config.dbcConfig.migrationQuoteThresholdUsdHint || MIGRATION_USD_HINT,
      feeScheduler: config.dbcConfig.fee.baseFeeParams.feeSchedulerParam,
      liquidityDistribution: config.dbcConfig.liquidityDistribution,
      requiresTokenBadge: config.dbcConfig.requiresTokenBadge,
      sdk: sdkVersionNote,
    },
    warnings,
  };
}

/**
 * Read pool progress via DynamicBondingCurveClient when possible.
 * For the featured HWEEN/SOL pool: NEVER return fake TSLA stub numbers.
 * Graceful fallback only if the account is missing / RPC fails.
 */
export async function readPoolMonitor(
  poolAddress: string
): Promise<PoolMonitorSnapshot> {
  const notes: string[] = [];
  const featured = isFeaturedHweenPool(poolAddress);

  try {
    const connection = createConnection();
    const pubkey = new PublicKey(poolAddress);
    const info = await connection.getAccountInfo(pubkey);

    if (!info) {
      notes.push("Pool account not found on RPC — graceful fallback (no fake TSLA numbers for featured HWEEN).");
      return featured
        ? hweenMissingSnapshot(poolAddress, notes)
        : stubSnapshot(poolAddress, notes);
    }

    notes.push(
      `Account found (${info.data.length} bytes, owner=${info.owner.toBase58()}).`
    );

    const sdk = await getDbcSdk();
    const client = sdk.DynamicBondingCurveClient.create(connection, "confirmed");

    const poolAccount = await client.state.getPool(poolAddress);
    if (!poolAccount) {
      notes.push("DynamicBondingCurveClient.state.getPool returned null.");
      return featured
        ? hweenMissingSnapshot(poolAddress, notes)
        : stubSnapshot(poolAddress, notes);
    }
    // SDK VirtualPool wraps fields under poolState (bytemuck IDL)
    const pool = (poolAccount as { poolState?: Record<string, unknown> }).poolState
      ? (poolAccount as { poolState: Record<string, unknown> }).poolState
      : (poolAccount as unknown as Record<string, unknown>);

    let progressRatio = 0;
    try {
      progressRatio = await client.state.getPoolQuoteTokenCurveProgress(poolAddress);
    } catch (e) {
      notes.push(
        `getPoolQuoteTokenCurveProgress: ${e instanceof Error ? e.message : String(e)}`
      );
    }

    let thresholdRaw = 0;
    try {
      const thr = await client.state.getPoolMigrationQuoteThreshold(poolAddress);
      thresholdRaw = bnToNumber(thr);
    } catch (e) {
      notes.push(
        `getPoolMigrationQuoteThreshold: ${e instanceof Error ? e.message : String(e)}`
      );
    }

    let feesCollectedRaw = 0;
    try {
      const fees = await client.state.getPoolFeeMetrics(poolAddress);
      feesCollectedRaw =
        bnToNumber(fees?.total?.totalTradingQuoteFee) +
        bnToNumber(fees?.current?.partnerQuoteFee) +
        bnToNumber(fees?.current?.creatorQuoteFee);
    } catch (e) {
      // fall back to pool account fee fields
      feesCollectedRaw =
        bnToNumber(pool["partnerQuoteFee"]) + bnToNumber(pool["creatorQuoteFee"]);
      notes.push(
        `getPoolFeeMetrics fallback to pool fees: ${e instanceof Error ? e.message : String(e)}`
      );
    }

    let quoteMint = WSOL_MINT;
    let migrationOptionNum = 1;
    let quoteDecimals = 9;
    try {
      const config = await client.state.getPoolConfig(pool["config"] as never);
      if (config) {
        quoteMint = pubkeyToString(config.quoteMint) || WSOL_MINT;
        migrationOptionNum = Number(config.migrationOption ?? 1);
        if (thresholdRaw === 0) {
          thresholdRaw = bnToNumber(config.migrationQuoteThreshold);
        }
        // tokenQuoteDecimal is often on config; SOL/WSOL = 9
        const cfgDec = Number(
          (config as { tokenDecimal?: number }).tokenDecimal ?? NaN
        );
        if (!isSolQuoteMint(quoteMint) && Number.isFinite(cfgDec)) {
          quoteDecimals = cfgDec;
        }
      }
    } catch (e) {
      notes.push(
        `getPoolConfig: ${e instanceof Error ? e.message : String(e)}`
      );
    }

    const solQuote = isSolQuoteMint(quoteMint);
    if (solQuote) {
      quoteMint = WSOL_MINT;
      quoteDecimals = 9;
    } else if (isStockQuoteMint(quoteMint)) {
      quoteDecimals = 8;
    }

    const quoteReserveRaw = bnToNumber(pool["quoteReserve"]);
    const quoteReserve = quoteReserveRaw / 10 ** quoteDecimals;
    const migrationThreshold = thresholdRaw / 10 ** quoteDecimals;
    const feesCollectedQuote = feesCollectedRaw / 10 ** quoteDecimals;
    const progressPct =
      Math.round(Math.min(100, Math.max(0, progressRatio * 100)) * 100) / 100;

    const isMigrated = Number(pool["isMigrated"]) === 1;
    let migrationStatus: PoolMonitorSnapshot["migrationStatus"] = "bonding";
    if (isMigrated) migrationStatus = "migrated";
    else if (progressRatio >= 1 || quoteReserveRaw >= thresholdRaw && thresholdRaw > 0)
      migrationStatus = "ready";

    const baseMint = pubkeyToString(pool["baseMint"]);
    const isHweenBase = baseMint === HWEEN_MINT || featured;

    notes.push(
      "Decoded via DynamicBondingCurveClient (source: on-chain)."
    );
    if (solQuote) {
      notes.push(
        "Quote is SOL/WSOL — intentional for HWEEN/SOL. Token Badge not required for native SOL quote."
      );
    }
    if (isHweenBase) {
      notes.push(
        `Featured live pool: ${FEATURED_TOKENIZED_AGENT.symbol} / SOL · ${FEATURED_TOKENIZED_AGENT.pairNote}`
      );
    }

    return {
      poolAddress,
      quoteMint,
      quoteSymbol: solQuote ? "SOL" : stockSymbolForMint(quoteMint),
      baseMint: baseMint || undefined,
      baseSymbol: isHweenBase ? FEATURED_TOKENIZED_AGENT.symbol : undefined,
      progressPct,
      quoteReserve: round4(quoteReserve),
      migrationThreshold: round4(migrationThreshold),
      migrationThresholdUsd: solQuote
        ? MIGRATION_USD_HINT
        : migrationThreshold || MIGRATION_USD_HINT,
      feesCollectedQuote: round4(feesCollectedQuote),
      migrationStatus,
      migrationOption: migrationOptionNum === 1 ? "DAMM v2" : "unknown",
      tokenBadgeRequired: solQuote ? false : isStockQuoteMint(quoteMint),
      tokenBadgePresent: null,
      source: "on-chain",
      liveMeteoraDbc: true,
      notes,
    };
  } catch (e) {
    notes.push(
      `RPC/SDK read failed: ${e instanceof Error ? e.message : String(e)}.`
    );
    return featured
      ? hweenMissingSnapshot(poolAddress, notes)
      : stubSnapshot(poolAddress, notes);
  }
}

function stockSymbolForMint(mint: string): string {
  const hit = Object.values(STOCK_QUOTES).find((q) => q.mint === mint);
  return hit?.symbol || "QUOTE";
}

function round4(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 10000) / 10000;
}

/**
 * Featured HWEEN pool missing / unreadable — SOL branding, zeros, NOT TSLA stubs.
 */
function hweenMissingSnapshot(
  poolAddress: string,
  notes: string[]
): PoolMonitorSnapshot {
  return {
    poolAddress,
    quoteMint: WSOL_MINT,
    quoteSymbol: "SOL",
    baseMint: HWEEN_MINT,
    baseSymbol: FEATURED_TOKENIZED_AGENT.symbol,
    progressPct: 0,
    quoteReserve: 0,
    migrationThreshold: 0,
    migrationThresholdUsd: MIGRATION_USD_HINT,
    feesCollectedQuote: 0,
    migrationStatus: "unknown",
    migrationOption: "DAMM v2",
    tokenBadgeRequired: false,
    tokenBadgePresent: null,
    source: "stub",
    liveMeteoraDbc: true,
    notes: [
      ...notes,
      `Featured HWEEN/SOL DBC pool ${HWEEN_DBC_POOL} — account missing or unreadable; showing empty SOL-quoted fallback (not TSLA stub numbers).`,
      FEATURED_TOKENIZED_AGENT.pairNote,
    ],
  };
}

/** Generic stub for non-featured demo pools only */
function stubSnapshot(
  poolAddress: string,
  notes: string[]
): PoolMonitorSnapshot {
  return {
    poolAddress,
    quoteMint: STOCK_QUOTES.TSLA.mint,
    quoteSymbol: "TSLA",
    progressPct: 34,
    quoteReserve: 255,
    migrationThreshold: 750,
    migrationThresholdUsd: MIGRATION_USD_HINT,
    feesCollectedQuote: 12.4,
    migrationStatus: "bonding",
    migrationOption: "DAMM v2",
    tokenBadgeRequired: true,
    tokenBadgePresent: null,
    source: "stub",
    notes: [
      ...notes,
      "STUB: Demo-only progress for non-featured pools when RPC/account missing.",
      "Keepers migrate stock-quote pairs when threshold ≥ ~$750 USD equivalent.",
    ],
  };
}

/** Empty placeholder tx proving @solana/web3.js wiring */
export function emptyPlaceholderTransaction(): Transaction {
  return new Transaction();
}
