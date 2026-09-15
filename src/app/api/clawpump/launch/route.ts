import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
} from "@/lib/clawpump";
import { FEE_BPS_MAX, FEE_BPS_MIN } from "@/lib/constants";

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
      message:
        confirm === true
          ? "dryRun=true took precedence; paid launch not sent"
          : "Preflight only — set confirm: true (and dryRun: false) for paid launch",
      wouldPost: payload,
      keyConfigured: Boolean(process.env.CLAWPUMP_API_KEY),
    });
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
