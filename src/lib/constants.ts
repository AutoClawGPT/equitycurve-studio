/** Live facts hardcoded as defaults / docs — not secrets */

export const DBC_PROGRAM_ID =
  "dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN";

/** Native SOL wrapped mint (WSOL) — HWEEN DBC quote is intentional SOL */
export const WSOL_MINT = "So11111111111111111111111111111111111111112";

export const MIGRATION_USD_HINT = 750;

export const STOCK_QUOTES = {
  TSLA: {
    symbol: "TSLA",
    mint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB",
    decimals: 8,
    name: "Tesla xStock",
  },
  NVDA: {
    symbol: "NVDA",
    mint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh",
    decimals: 8,
    name: "NVIDIA xStock",
  },
  AAPL: {
    symbol: "AAPL",
    mint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
    decimals: 8,
    name: "Apple xStock",
  },
  GOOGL: {
    symbol: "GOOGL",
    mint: "XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN",
    decimals: 8,
    name: "Alphabet xStock",
  },
} as const;

/**
 * THE featured live Meteora DBC agent/token — HWEEN only.
 * ClawPump allows one token per agent; HWEEN already has a mint + DBC pool.
 */
export const FEATURED_TOKENIZED_AGENT = {
  id: "bcd2f8a1-5336-4dea-a29a-459591b058e7",
  name: "Halloween Ai Agents",
  symbol: "HWEEN",
  wallet: "6e1sNJe58xFUAk8QaevmPGxV4iN5dcGhkmEZSoFNnFFU",
  tokenAddress: "2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A",
  tokenUrl:
    "https://clawpump.tech/tokens/2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A",
  dbcPool: "DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM",
  pairNote: "HWEEN / SOL (WSOL/native SOL quote — intentional)",
  status: "running",
  featured: true as const,
} as const;

/** Alias used across the app — always HWEEN */
export const PRIMARY_AGENT = FEATURED_TOKENIZED_AGENT;

/** Primary agent id for UI defaults / pipeline (HWEEN only) */
export const PRIMARY_LAUNCH_AGENT_ID = FEATURED_TOKENIZED_AGENT.id;

/** HWEEN mint (ClawPump / DBC base) */
export const HWEEN_MINT = FEATURED_TOKENIZED_AGENT.tokenAddress;

/** Live Meteora DBC pool for featured HWEEN/SOL */
export const HWEEN_DBC_POOL = FEATURED_TOKENIZED_AGENT.dbcPool;

/**
 * Featured DBC pool address. Optional override via NEXT_PUBLIC_FEATURED_POOL.
 * Defaults to the live HWEEN pool.
 */
export const FEATURED_DBC_POOL =
  (typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_FEATURED_POOL &&
    process.env.NEXT_PUBLIC_FEATURED_POOL.trim()) ||
  HWEEN_DBC_POOL;

/** Resolve featured pool at call time (env may differ per runtime) */
export function resolveFeaturedDbcPool(): string {
  const fromEnv =
    typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_FEATURED_POOL?.trim()
      : undefined;
  return fromEnv || HWEEN_DBC_POOL;
}

/**
 * Known ClawPump agents. HWEEN is featured; CLAWRENA kept but NOT featured.
 */
export const CLAWPUMP_AGENTS = {
  HWEEN: {
    id: FEATURED_TOKENIZED_AGENT.id,
    name: FEATURED_TOKENIZED_AGENT.name,
    symbol: FEATURED_TOKENIZED_AGENT.symbol,
    wallet: FEATURED_TOKENIZED_AGENT.wallet,
    status: FEATURED_TOKENIZED_AGENT.status,
    tokenAddress: FEATURED_TOKENIZED_AGENT.tokenAddress,
    dbcPool: FEATURED_TOKENIZED_AGENT.dbcPool,
    tokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
    pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
    featured: true as const,
    note: "THE featured live Meteora DBC agent — already launched (one mint per agent)",
  },
  CLAWRENA: {
    id: "c117ac54-5e58-45a7-bbc1-49947f63ae95",
    name: "CLAWRENA",
    symbol: "CLAWRENA",
    wallet: "7mxJGKLmznGDx1pUMXxgQzfJxZfjRZdTDNK9q245C1e2",
    status: "stopped",
    tokenAddress: "7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
    tokenUrl:
      "https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
    featured: false as const,
    note: "NOT featured for this submission — inventory only",
  },
} as const;

/** Legacy CLAWRENA mint (not featured) */
export const CLAWRENA_MINT = CLAWPUMP_AGENTS.CLAWRENA.tokenAddress;

/**
 * Secondary inventory only (API fallback / agents page).
 * Never treat these as the primary launch / demo agent.
 * CLAWRENA included here and marked not featured.
 */
export const OTHER_AGENTS = [
  {
    id: CLAWPUMP_AGENTS.CLAWRENA.id,
    name: CLAWPUMP_AGENTS.CLAWRENA.name,
    wallet: CLAWPUMP_AGENTS.CLAWRENA.wallet,
    status: CLAWPUMP_AGENTS.CLAWRENA.status,
    tokenAddress: CLAWPUMP_AGENTS.CLAWRENA.tokenAddress as string | null,
    note: "NOT featured for this submission — inventory only",
  },
  {
    id: "ad3b3401-2a15-4cd0-bdf5-05dd7fb4dcfb",
    name: "CLAWRENAi",
    wallet: "y3E4zpej4wLZrH5pBUbeLcYA1kV9vyemmbiqb3pcsf9",
    status: "running",
    tokenAddress: null as string | null,
    note: "Other agent — NOT the Stocklana primary; do not launch against it for this project",
  },
  {
    id: "unknown",
    name: "17 August",
    wallet: "",
    status: "unknown",
    tokenAddress: "4LHKqqRqnjePrYzy4dtEVwvPF5B2q4zhKsPkY1QANJ4C",
  },
  {
    id: "22bcd500-979e-40c1-b5c2-554b1f37d05f",
    name: "Ansem Claw Cli",
    wallet: "",
    status: "stopped",
    tokenAddress: "5PL9mE7V1g9XyZhb3UhFxjLRncTEUPWD4FCSWx8FSWhK",
  },
  {
    id: "44a42e8a-d415-432d-9a4b-560c076053e9",
    name: "Claw Gang",
    wallet: "",
    status: "running",
    tokenAddress: null as string | null,
  },
] as const;

export const CLAWPUMP_API_BASE = "https://clawpump.tech/api/v1";

export const FEE_BPS_MIN = 100;
export const FEE_BPS_MAX = 300;
export const FEE_BPS_DEFAULT = 200;

export const NAMED_PRESETS = [
  {
    id: "ThinlyTradedEquity",
    name: "Thinly Traded Equity",
    description:
      "Slower mid-price discovery for less liquid names. Higher early fees, longer fee scheduler.",
    quoteHint: "TSLA / NVDA",
    buildCurveMode: 2,
    startingFeeBps: 600,
    endingFeeBps: 75,
  },
  {
    id: "BlueChipDiscovery",
    name: "Blue Chip Discovery",
    description:
      "Gradual discovery for liquid mega-caps. Moderate anti-snipe, DAMM v2 graduation.",
    quoteHint: "AAPL / MSFT",
    buildCurveMode: 2,
    startingFeeBps: 400,
    endingFeeBps: 50,
  },
  {
    id: "IPOStyleGradual",
    name: "IPO-Style Gradual",
    description:
      "Extended discovery path mimicking IPO price discovery. Higher migration mcap.",
    quoteHint: "Any stock quote",
    buildCurveMode: 4,
    startingFeeBps: 500,
    endingFeeBps: 40,
  },
  {
    id: "IndexBasketQuote",
    name: "Index Basket Quote",
    description:
      "Quoted in index-like stock tokens (SPY/QQQ style). Balanced fees, ≥10% LP lock.",
    quoteHint: "SPY / QQQ",
    buildCurveMode: 2,
    startingFeeBps: 350,
    endingFeeBps: 50,
  },
] as const;

export const LINKS = {
  meteoraDbc: "https://docs.meteora.ag/developer-guides/dbc",
  meteoraSdk:
    "https://github.com/MeteoraAg/dynamic-bonding-curve-sdk",
  clawpumpDevs: "https://clawpump.tech/developers",
  clawpumpDocs: "https://clawpump.tech/docs",
  invent: "https://github.com/MeteoraAg/meteora-invent",
  featuredToken: FEATURED_TOKENIZED_AGENT.tokenUrl,
  featuredPoolExplorer: `https://solscan.io/account/${HWEEN_DBC_POOL}`,
} as const;
