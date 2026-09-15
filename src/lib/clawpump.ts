import { CLAWPUMP_API_BASE } from "./constants";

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

/** Fallback agents when API key missing or upstream down */
export const FALLBACK_AGENTS: ClawPumpAgent[] = [
  {
    id: "c117ac54-5e58-45a7-bbc1-49947f63ae95",
    name: "CLAWRENA",
    status: "stopped",
    tokenAddress: "7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
    skills: ["trading"],
    public: true,
    featured: true,
    tokenUrl: "https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene",
    pairNote: "pump.fun CLAWRENA/SOL",
  },
  {
    id: "ad3b3401-2a15-4cd0-bdf5-05dd7fb4dcfb",
    name: "CLAWRENAi",
    wallet: "y3E4zpej4wLZrH5pBUbeLcYA1kV9vyemmbiqb3pcsf9",
    status: "running",
    tokenAddress: null,
    skills: ["trading", "token-launch"],
    public: true,
    note: "Primary for NEW stock-paired launch",
  },
  {
    id: "44a42e8a-d415-432d-9a4b-560c076053e9",
    name: "Claw Gang",
    status: "running",
    tokenAddress: null,
  },
  {
    id: "22bcd500-979e-40c1-b5c2-554b1f37d05f",
    name: "Ansem Claw Cli",
    status: "stopped",
    tokenAddress: "5PL9mE7V1g9XyZhb3UhFxjLRncTEUPWD4FCSWx8FSWhK",
  },
];

export const FALLBACK_PUMP_PAIRS: PumpPair[] = [
  {
    symbol: "TSLA",
    mint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB",
    decimals: 8,
    name: "Tesla xStock",
  },
  {
    symbol: "NVDA",
    mint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh",
    decimals: 8,
    name: "NVIDIA xStock",
  },
  {
    symbol: "AAPL",
    mint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
    decimals: 8,
    name: "Apple xStock",
  },
  {
    symbol: "GOOGL",
    mint: "XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN",
    decimals: 8,
    name: "Alphabet xStock",
  },
];
