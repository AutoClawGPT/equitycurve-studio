/** Live facts hardcoded as defaults / docs — not secrets */

export const DBC_PROGRAM_ID =
  "dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN";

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

/** Featured live tokenized agent (CLAWRENA / SOL on pump.fun) */
export const FEATURED_TOKENIZED_AGENT = {
  id: "c117ac54-5e58-45a7-bbc1-49947f63ae95",
  name: "CLAWRENA",
  tokenAddress: "7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
  tokenUrl:
    "https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
  pairNote: "pump.fun CLAWRENA/SOL",
  status: "stopped",
} as const;

export const CLAWPUMP_AGENTS = {
  CLAWRENAi: {
    id: "ad3b3401-2a15-4cd0-bdf5-05dd7fb4dcfb",
    name: "CLAWRENAi",
    wallet: "y3E4zpej4wLZrH5pBUbeLcYA1kV9vyemmbiqb3pcsf9",
    status: "running",
    tokenAddress: null as string | null,
    note: "Primary agent for NEW stock-paired launch — no token yet",
  },
  CLAWRENA: {
    id: FEATURED_TOKENIZED_AGENT.id,
    name: FEATURED_TOKENIZED_AGENT.name,
    wallet: "",
    status: FEATURED_TOKENIZED_AGENT.status,
    tokenAddress: FEATURED_TOKENIZED_AGENT.tokenAddress,
    note: "Featured live tokenized agent",
  },
  AUGUST_17: {
    id: "unknown",
    name: "17 August",
    wallet: "",
    status: "unknown",
    tokenAddress: "4LHKqqRqnjePrYzy4dtEVwvPF5B2q4zhKsPkY1QANJ4C",
  },
  ANSEM_CLAW_CLI: {
    id: "22bcd500-979e-40c1-b5c2-554b1f37d05f",
    name: "Ansem Claw Cli",
    wallet: "",
    status: "stopped",
    tokenAddress: "5PL9mE7V1g9XyZhb3UhFxjLRncTEUPWD4FCSWx8FSWhK",
  },
  CLAW_GANG: {
    id: "44a42e8a-d415-432d-9a4b-560c076053e9",
    name: "Claw Gang",
    wallet: "",
    status: "running",
    tokenAddress: null as string | null,
  },
} as const;

/** Use CLAWRENAi for NEW stock-paired ClawPump launches */
export const PRIMARY_LAUNCH_AGENT_ID = CLAWPUMP_AGENTS.CLAWRENAi.id;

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
} as const;
