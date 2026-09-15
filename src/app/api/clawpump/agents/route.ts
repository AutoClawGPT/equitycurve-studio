import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
  FALLBACK_AGENTS,
  type ClawPumpAgent,
} from "@/lib/clawpump";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!process.env.CLAWPUMP_API_KEY) {
      return NextResponse.json({
        agents: FALLBACK_AGENTS,
        fallback: true,
        reason: "CLAWPUMP_API_KEY not set",
      });
    }
    const data = await clawpumpFetch<ClawPumpAgent[] | { agents?: ClawPumpAgent[]; data?: ClawPumpAgent[] }>(
      "/agents"
    );
    const agents = Array.isArray(data)
      ? data
      : data.agents || data.data || [];
    return NextResponse.json({ agents, fallback: false });
  } catch (e) {
    const status = e instanceof ClawPumpError ? e.status : 502;
    return NextResponse.json(
      {
        agents: FALLBACK_AGENTS,
        fallback: true,
        error: e instanceof Error ? e.message : String(e),
        upstream: e instanceof ClawPumpError ? e.body : undefined,
      },
      { status: status >= 500 ? 200 : status }
    );
  }
}
