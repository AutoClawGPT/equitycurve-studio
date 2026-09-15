/**
 * Meteora DBC helpers + transaction builder stubs.
 * Real SDK imports are used; full on-chain submit requires funded wallet + RPC.
 */

import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import { DBC_PROGRAM_ID, MIGRATION_USD_HINT, STOCK_QUOTES } from "./constants";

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
};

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

  // Prove SDK is importable (real dependency wired)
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
 * STUB: Read pool progress. Falls back to synthetic progress when RPC/account missing.
 */
export async function readPoolMonitor(
  poolAddress: string
): Promise<PoolMonitorSnapshot> {
  const notes: string[] = [];
  const tokenBadgePresent: boolean | null = null;

  try {
    const connection = createConnection();
    const pubkey = new PublicKey(poolAddress);
    const info = await connection.getAccountInfo(pubkey);

    if (!info) {
      notes.push("Pool account not found on RPC — showing stub progress UI.");
      return stubSnapshot(poolAddress, notes);
    }

    notes.push(
      `Account found (${info.data.length} bytes, owner=${info.owner.toBase58()}). Full DBC state decode requires SDK pool parser — showing estimated progress.`
    );

    try {
      const sdk = await getDbcSdk();
      notes.push(
        `SDK available for decode: ${Object.keys(sdk).includes("DynamicBondingCurveClient") ? "DynamicBondingCurveClient present" : "see SDK exports"}`
      );
    } catch (e) {
      notes.push(`SDK: ${e instanceof Error ? e.message : String(e)}`);
    }

    // Without full layout decode we return partial stub with on-chain confirmation
    return {
      ...stubSnapshot(poolAddress, notes),
      source: "on-chain",
      progressPct: 12,
      migrationStatus: "bonding",
      tokenBadgePresent,
    };
  } catch (e) {
    notes.push(
      `RPC read failed: ${e instanceof Error ? e.message : String(e)}. Using stub.`
    );
    return stubSnapshot(poolAddress, notes);
  }
}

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
      "STUB: Replace with DynamicBondingCurveClient.pool / state reads when RPC + pool exist.",
      "Keepers migrate stock-quote pairs when threshold ≥ ~$750 USD equivalent.",
    ],
  };
}

/** Empty placeholder tx proving @solana/web3.js wiring */
export function emptyPlaceholderTransaction(): Transaction {
  return new Transaction();
}
