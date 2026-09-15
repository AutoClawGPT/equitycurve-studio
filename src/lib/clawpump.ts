import {
  CLAWPUMP_API_BASE,
  FEATURED_TOKENIZED_AGENT,
  OTHER_AGENTS,
  STOCK_QUOTES,
} from "./constants";

export class ClawPumpError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ClawPumpError";
    this.status = status;
    this.body = body;
  }
}

function getApiKey(): string {
  const key = process.env.CLAWPUMP_API_KEY;
  if (!key) {
    throw new ClawPumpError(
      "CLAWPUMP_API_KEY is not configured on the server",
      503
    );
  }
  return key;
}

export async function clawpumpFetch<T>(
  path: string,
  init?: RequestInit & { requireKey?: boolean }
): Promise<T> {
  const requireKey = init?.requireKey !== false;
  const headers: HeadersInit = {
    Accept: "application/json",
    ...(init?.headers || {}),
  };

  if (requireKey) {
    (headers as Record<string, string>)["Authorization"] =
      `Bearer ${getApiKey()}`;
  }

  if (init?.body && !(headers as Record<string, string>)["Content-Type"]) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
  }

  const res = await fetch(`${CLAWPUMP_API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new ClawPumpError(
      `ClawPump ${path} failed: ${res.status}`,
      res.status,
      data
    );
  }

  return data as T;
}

export type ClawPumpAgent = {
  id: string;
  name?: string;
  displayName?: string;
  wallet?: string;
  walletAddress?: string;
  status?: string;
  tokenAddress?: string | null;
  skills?: string[];
  public?: boolean;
  [key: string]: unknown;
};

export type PumpPair = {
  symbol?: string;
  mint?: string;
  address?: string;
  decimals?: number;
  name?: string;
  [key: string]: unknown;
};

/** Fallback agents when API key missing or upstream down — HWEEN (featured) first */
export const FALLBACK_AGENTS: ClawPumpAgent[] = [
  {
    id: FEATURED_TOKENIZED_AGENT.id,
    name: FEATURED_TOKENIZED_AGENT.name,
    wallet: FEATURED_TOKENIZED_AGENT.wallet,
    status: FEATURED_TOKENIZED_AGENT.status,
    tokenAddress: FEATURED_TOKENIZED_AGENT.tokenAddress,
    skills: ["trading"],
    public: true,
    featured: true,
    tokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
    pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
  },
  ...OTHER_AGENTS.map((a) => ({
    id: a.id,
    name: a.name,
    wallet: a.wallet || undefined,
    status: a.status,
    tokenAddress: a.tokenAddress,
  })),
];

export const FALLBACK_PUMP_PAIRS: PumpPair[] = Object.values(STOCK_QUOTES).map(
  (q) => ({
    symbol: q.symbol,
    mint: q.mint,
    decimals: q.decimals,
    name: q.name,
  })
);
