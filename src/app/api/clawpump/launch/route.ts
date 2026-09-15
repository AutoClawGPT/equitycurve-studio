import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
} from "@/lib/clawpump";
import {
  FEE_BPS_MAX,
  FEE_BPS_MIN,
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_MINT,
  PRIMARY_LAUNCH_AGENT_ID,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

type LaunchBody = {
  agentId?: string;
  pumpQuoteMint?: string;
  pumpCreatorFeeBps?: number;
  confirm?: boolean;
  dryRun?: boolean;
  [key: string]: unknown;
};

/**
 * Proxies to https://clawpump.tech/api/v1/launch using CLAWPUMP_API_KEY only.
 * Never exposes the key to the client. Requires explicit confirm: true for paid launch.
 * Refuses paid launch for HWEEN (already has a mint — one token per agent).
 */
export async function POST(req: Request) {
  let body: LaunchBody;
  try {
    body = (await req.json()) as LaunchBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    agentId,
    pumpQuoteMint,
    pumpCreatorFeeBps,
    confirm,
    dryRun = false,
    ...rest
  } = body;

  if (!agentId || !pumpQuoteMint) {
    return NextResponse.json(
      { error: "agentId and pumpQuoteMint are required" },
      { status: 400 }
    );
  }

  const fee =
    typeof pumpCreatorFeeBps === "number" ? pumpCreatorFeeBps : undefined;
  if (
    fee !== undefined &&
    (fee < FEE_BPS_MIN || fee > FEE_BPS_MAX)
  ) {
    return NextResponse.json(
      {
        error: `pumpCreatorFeeBps must be between ${FEE_BPS_MIN} and ${FEE_BPS_MAX}`,
      },
      { status: 400 }
    );
  }

  const isHween = agentId === PRIMARY_LAUNCH_AGENT_ID;
  const payload = {
    agentId,
    pumpQuoteMint,
    ...(fee !== undefined ? { pumpCreatorFeeBps: fee } : {}),
    ...rest,
  };

  // Dry-run / preflight: never call paid endpoint
  if (dryRun || confirm !== true) {
    return NextResponse.json({
      dryRun: true,
      message: isHween
        ? "HWEEN already has a mint + live Meteora DBC pool — dry-run/status only. Do not POST a second ClawPump mint."
        : confirm === true
          ? "dryRun=true took precedence; paid launch not sent"
          : "Preflight only — set confirm: true (and dryRun: false) for paid launch",
      wouldPost: payload,
      hween: isHween
        ? {
            mint: HWEEN_MINT,
            tokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
            dbcPool: FEATURED_DBC_POOL,
            pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
            alreadyLaunched: true,
          }
        : undefined,
      keyConfigured: Boolean(process.env.CLAWPUMP_API_KEY),
    });
  }

  // Hard refuse paid re-launch for HWEEN
  if (isHween) {
    return NextResponse.json(
      {
        error:
          "HWEEN already has a ClawPump mint and live Meteora DBC pool (one token per agent). Paid /launch refused. Use /monitor for on-chain status.",
        mint: HWEEN_MINT,
        tokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
        dbcPool: FEATURED_DBC_POOL,
        agentId: PRIMARY_LAUNCH_AGENT_ID,
      },
      { status: 409 }
    );
  }

  if (!process.env.CLAWPUMP_API_KEY) {
    return NextResponse.json(
      {
        error:
          "CLAWPUMP_API_KEY is not configured on the server — cannot perform paid launch",
      },
      { status: 503 }
    );
  }

  try {
    const data = await clawpumpFetch<unknown>("/launch", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return NextResponse.json({
      dryRun: false,
      confirm: true,
      result: data,
    });
  } catch (e) {
    const status = e instanceof ClawPumpError ? e.status : 502;
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : String(e),
        upstream: e instanceof ClawPumpError ? e.body : undefined,
      },
      { status }
    );
  }
}
