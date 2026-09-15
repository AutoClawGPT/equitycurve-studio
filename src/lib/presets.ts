import type { EquityDbcConfig } from "./dbc";
import equityTsla from "@/data/presets/equity-tsla.dbc.json";
import equityNvda from "@/data/presets/equity-nvda.dbc.json";
import equityAapl from "@/data/presets/equity-aapl.dbc.json";
import { NAMED_PRESETS } from "./constants";

export const EQUITY_CONFIGS: Record<string, EquityDbcConfig> = {
  TSLA: equityTsla as EquityDbcConfig,
  NVDA: equityNvda as EquityDbcConfig,
  AAPL: equityAapl as EquityDbcConfig,
};

export function listEquityConfigs(): Array<EquityDbcConfig & { id: string }> {
  return Object.entries(EQUITY_CONFIGS).map(([id, cfg]) => ({
    id,
    ...cfg,
  }));
}

export function getNamedPresetDefaults(presetId: string) {
  return NAMED_PRESETS.find((p) => p.id === presetId);
}

export type StudioFormState = {
  quoteSymbol: string;
  quoteMint: string;
  buildCurveMode: number;
  initialMarketCap: number;
  migrationMarketCap: number;
  percentageSupplyOnMigration: number;
  startingFeeBps: number;
  endingFeeBps: number;
  numberOfPeriod: number;
  totalDuration: number;
  dynamicFeeEnabled: boolean;
  creatorTradingFeePercentage: number;
  partnerLiquidityPercentage: number;
  creatorLiquidityPercentage: number;
  partnerPermanentLockedLiquidityPercentage: number;
  creatorPermanentLockedLiquidityPercentage: number;
  migrationOption: number;
  migrationFeeOption: number;
  requiresTokenBadge: boolean;
  migrationQuoteThresholdUsdHint: number;
  tokenQuoteDecimal: number;
  tokenBaseDecimal: number;
  totalTokenSupply: number;
};

export function configToForm(cfg: EquityDbcConfig): StudioFormState {
  const d = cfg.dbcConfig;
  return {
    quoteSymbol: cfg.quoteSymbol,
    quoteMint: cfg.quoteMint,
    buildCurveMode: d.buildCurveMode,
    initialMarketCap: d.initialMarketCap,
    migrationMarketCap: d.migrationMarketCap,
    percentageSupplyOnMigration: d.percentageSupplyOnMigration,
    startingFeeBps: d.fee.baseFeeParams.feeSchedulerParam.startingFeeBps,
    endingFeeBps: d.fee.baseFeeParams.feeSchedulerParam.endingFeeBps,
    numberOfPeriod: d.fee.baseFeeParams.feeSchedulerParam.numberOfPeriod,
    totalDuration: d.fee.baseFeeParams.feeSchedulerParam.totalDuration,
    dynamicFeeEnabled: d.fee.dynamicFeeEnabled,
    creatorTradingFeePercentage: d.fee.creatorTradingFeePercentage,
    partnerLiquidityPercentage:
      d.liquidityDistribution.partnerLiquidityPercentage,
    creatorLiquidityPercentage:
      d.liquidityDistribution.creatorLiquidityPercentage,
    partnerPermanentLockedLiquidityPercentage:
      d.liquidityDistribution.partnerPermanentLockedLiquidityPercentage,
    creatorPermanentLockedLiquidityPercentage:
      d.liquidityDistribution.creatorPermanentLockedLiquidityPercentage,
    migrationOption: d.migration.migrationOption,
    migrationFeeOption: d.migration.migrationFeeOption,
    requiresTokenBadge: d.requiresTokenBadge,
    migrationQuoteThresholdUsdHint: d.migrationQuoteThresholdUsdHint,
    tokenQuoteDecimal: d.token.tokenQuoteDecimal,
    tokenBaseDecimal: d.token.tokenBaseDecimal,
    totalTokenSupply: d.token.totalTokenSupply,
  };
}

export function formToConfig(form: StudioFormState): EquityDbcConfig {
  return {
    quoteMint: form.quoteMint,
    quoteSymbol: form.quoteSymbol,
    designRationale: {
      vsMeme:
        "Memecoins use steep early curves and sniper-friendly short discovery. Equity-like assets need slower price discovery, decaying anti-snipe fees (scheduler not rate limiter), and graduation sized to real USD liquidity in the stock quote (~750 USD+).",
      curve:
        "Two-segment / mid-price style discovery: lower initial impact, longer path to migration market cap.",
      fees: "Linear fee scheduler from high launch fee to steady-state; dynamicFeeEnabled true; collect fees in quote (stock).",
      migration: "DAMM v2 only; >=10% LP permanently locked.",
    },
    dbcConfig: {
      buildCurveMode: form.buildCurveMode,
      initialMarketCap: form.initialMarketCap,
      migrationMarketCap: form.migrationMarketCap,
      percentageSupplyOnMigration: form.percentageSupplyOnMigration,
      token: {
        totalTokenSupply: form.totalTokenSupply,
        tokenBaseDecimal: form.tokenBaseDecimal,
        tokenQuoteDecimal: form.tokenQuoteDecimal,
        tokenType: 0,
        tokenAuthorityOption: 1,
        leftover: 0,
      },
      fee: {
        baseFeeParams: {
          baseFeeMode: 0,
          feeSchedulerParam: {
            startingFeeBps: form.startingFeeBps,
            endingFeeBps: form.endingFeeBps,
            numberOfPeriod: form.numberOfPeriod,
            totalDuration: form.totalDuration,
          },
        },
        dynamicFeeEnabled: form.dynamicFeeEnabled,
        collectFeeMode: 0,
        creatorTradingFeePercentage: form.creatorTradingFeePercentage,
        poolCreationFee: 0,
        enableFirstSwapWithMinFee: false,
      },
      migration: {
        migrationOption: form.migrationOption,
        migrationFeeOption: form.migrationFeeOption,
        migrationFee: { feePercentage: 0, creatorFeePercentage: 0 },
      },
      liquidityDistribution: {
        partnerLiquidityPercentage: form.partnerLiquidityPercentage,
        creatorLiquidityPercentage: form.creatorLiquidityPercentage,
        partnerPermanentLockedLiquidityPercentage:
          form.partnerPermanentLockedLiquidityPercentage,
        creatorPermanentLockedLiquidityPercentage:
          form.creatorPermanentLockedLiquidityPercentage,
      },
      lockedVesting: {
        totalLockedVestingAmount: 0,
        numberOfVestingPeriod: 0,
        cliffUnlockAmount: 0,
        totalVestingDuration: 0,
        cliffDurationFromMigrationTime: 0,
      },
      activationType: 1,
      requiresTokenBadge: form.requiresTokenBadge,
      migrationQuoteThresholdUsdHint: form.migrationQuoteThresholdUsdHint,
    },
  };
}
