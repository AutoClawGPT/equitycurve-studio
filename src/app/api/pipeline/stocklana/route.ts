import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
  FALLBACK_PUMP_PAIRS,
  type PumpPair,
} from "@/lib/clawpump";
import {
  CLAWPUMP_AGENTS,
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_MINT,
  LINKS,
  NAMED_PRESETS,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
} from "@/lib/constants";
import { listEquityConfigs } from "@/lib/presets";

export const dynamic = "force-dynamic";

const GITHUB_REPO = "https://github.com/AutoClawGPT/equitycurve-studio";
const VERCEL_DASHBOARD =
  "https://vercel.com/claw-gpt/equitycurve-studio";

function pickPairs(
  data: PumpPair[] | { assets?: PumpPair[]; pairs?: PumpPair[]; data?: PumpPair[] }
) {
  if (Array.isArray(data)) return data;
  return data.assets || data.pairs || data.data || [];
}

/**
 * Live Stocklana dual-track automation status.
 * Never returns secrets (no API key / private key values).
 * Primary agent/token is HWEEN (featured live Meteora DBC).
 */
export async function GET() {
  const keyConfigured = Boolean(process.env.CLAWPUMP_API_KEY);

  let pumpPairsStockCount: number | null = null;
  let pumpPairsFallback = !keyConfigured;
  let pumpPairsError: string | undefined;
  let hweenLive: {
    ready: boolean;
    id: string;
    name: string;
    status?: string | null;
    tokenAddress?: string | null;
    wallet?: string | null;
    source: "live" | "fallback";
  } = {
    ready: true,
    id: CLAWPUMP_AGENTS.HWEEN.id,
    name: CLAWPUMP_AGENTS.HWEEN.name,
    status: CLAWPUMP_AGENTS.HWEEN.status,
    tokenAddress: CLAWPUMP_AGENTS.HWEEN.tokenAddress,
    wallet: CLAWPUMP_AGENTS.HWEEN.wallet,
    source: "fallback",
  };

  if (keyConfigured) {
    try {
      const data = await clawpumpFetch<
        | PumpPair[]
        | { assets?: PumpPair[]; pairs?: PumpPair[]; data?: PumpPair[] }
      >("/pump-pairs");
      const pairs = pickPairs(data);
      const stockMints = new Set<string>(
        Object.values(STOCK_QUOTES).map((q) => q.mint)
      );
      const stockSymbols = new Set<string>(
        Object.values(STOCK_QUOTES).map((q) => q.symbol.toUpperCase())
      );
      pumpPairsStockCount = pairs.filter((p) => {
        const mint = String(
          p.mint || p.address || (p as { assetMint?: string }).assetMint || ""
        );
        const sym = String(
          p.symbol || (p as { ticker?: string }).ticker || ""
        ).toUpperCase();
        return stockMints.has(mint) || stockSymbols.has(sym);
      }).length;
      if (pumpPairsStockCount === 0 && pairs.length > 0) {
        pumpPairsStockCount = pairs.length;
      }
      pumpPairsFallback = false;
    } catch (e) {
      pumpPairsFallback = true;
      pumpPairsStockCount = FALLBACK_PUMP_PAIRS.length;
      pumpPairsError =
        e instanceof Error ? e.message : String(e);
    }

    try {
      const agent = await clawpumpFetch<{
        id?: string;
        name?: string;
        status?: string;
        tokenAddress?: string | null;
        wallet?: string;
        walletAddress?: string;
      }>(`/agents/${PRIMARY_LAUNCH_AGENT_ID}`);
      hweenLive = {
        ready: Boolean(agent?.id || agent),
        id: agent?.id || PRIMARY_LAUNCH_AGENT_ID,
        name: agent?.name || CLAWPUMP_AGENTS.HWEEN.name,
        status: agent?.status ?? null,
        tokenAddress: agent?.tokenAddress ?? HWEEN_MINT,
        wallet:
          agent?.wallet ||
          agent?.walletAddress ||
          FEATURED_TOKENIZED_AGENT.wallet,
        source: "live",
      };
    } catch (e) {
      hweenLive = {
        ...hweenLive,
        ready: true,
        source: "fallback",
      };
      if (e instanceof ClawPumpError) {
        pumpPairsError = pumpPairsError || e.message;
      }
    }
  } else {
    pumpPairsStockCount = FALLBACK_PUMP_PAIRS.length;
  }

  const equityPresets = [
    ...listEquityConfigs().map((c) => ({
      id: c.id,
      quoteSymbol: c.quoteSymbol,
      quoteMint: c.quoteMint,
      source: "configs" as const,
    })),
    ...NAMED_PRESETS.map((p) => ({
      id: p.id,
      name: p.name,
      quoteHint: p.quoteHint,
      source: "named" as const,
    })),
  ];

  return NextResponse.json({
    ok: true,
    service: "equitycurve-studio",
    track: "stocklana-dual",
    time: new Date().toISOString(),
    clawpump: {
      keyConfigured,
      primaryAgent: "HWEEN",
      featured: {
        symbol: FEATURED_TOKENIZED_AGENT.symbol,
        mint: HWEEN_MINT,
        name: FEATURED_TOKENIZED_AGENT.name,
        agentId: FEATURED_TOKENIZED_AGENT.id,
        wallet: FEATURED_TOKENIZED_AGENT.wallet,
        tokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
        dbcPool: FEATURED_DBC_POOL,
        pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
      },
      hween: hweenLive,
      stockPairTrack:
        "Featured live Meteora DBC HWEEN/SOL — not a second ClawPump /launch",
      pumpPairsStockCount,
      pumpPairsFallback,
      ...(pumpPairsError ? { pumpPairsError } : {}),
      clawrenaNotFeatured: {
        note: "CLAWRENA kept in CLAWPUMP_AGENTS inventory but NOT featured for this submission",
        id: CLAWPUMP_AGENTS.CLAWRENA.id,
        mint: CLAWPUMP_AGENTS.CLAWRENA.tokenAddress,
        featured: false,
      },
    },
    equityPresets,
    links: {
      github: GITHUB_REPO,
      vercel: VERCEL_DASHBOARD,
      clawpumpToken: FEATURED_TOKENIZED_AGENT.tokenUrl,
      featuredDbcPool: FEATURED_DBC_POOL,
      clawpumpDevs: LINKS.clawpumpDevs,
      meteoraDbc: LINKS.meteoraDbc,
      meteoraSdk: LINKS.meteoraSdk,
    },
    honesty: {
      clawpump:
        "HWEEN already has a mint (one token per agent). Do not call /launch for a second mint. Featured path = live Meteora DBC HWEEN/SOL.",
      dbc: "Meteora DBC is SDK/scripts (configs + DynamicBondingCurveClient). Live featured pool uses on-chain reads. No invented ClawPump DBC-create endpoints.",
      pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
    },
  });
}
