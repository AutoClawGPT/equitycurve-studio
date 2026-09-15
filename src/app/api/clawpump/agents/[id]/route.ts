import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
  FALLBACK_AGENTS,
  type ClawPumpAgent,
} from "@/lib/clawpump";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  try {
    if (!process.env.CLAWPUMP_API_KEY) {
      const agent = FALLBACK_AGENTS.find((a) => a.id === id);
      if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
      }
      return NextResponse.json({ agent, fallback: true });
    }
    const agent = await clawpumpFetch<ClawPumpAgent>(`/agents/${id}`);
    return NextResponse.json({ agent, fallback: false });
  } catch (e) {
    const agent = FALLBACK_AGENTS.find((a) => a.id === id);
    if (agent) {
      return NextResponse.json({
        agent,
        fallback: true,
        error: e instanceof Error ? e.message : String(e),
      });
    }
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
