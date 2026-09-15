import { NextResponse } from "next/server";
import {
  clawpumpFetch,
  ClawPumpError,
  FALLBACK_PUMP_PAIRS,
  type PumpPair,
} from "@/lib/clawpump";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!process.env.CLAWPUMP_API_KEY) {
      return NextResponse.json({
        pairs: FALLBACK_PUMP_PAIRS,
        fallback: true,
        reason: "CLAWPUMP_API_KEY not set",
      });
    }
    const data = await clawpumpFetch<
      PumpPair[] | { pairs?: PumpPair[]; data?: PumpPair[] }
    >("/pump-pairs");
    const pairs = Array.isArray(data)
      ? data
      : data.pairs || data.data || [];
    return NextResponse.json({ pairs, fallback: false });
  } catch (e) {
    return NextResponse.json({
      pairs: FALLBACK_PUMP_PAIRS,
      fallback: true,
      error: e instanceof Error ? e.message : String(e),
      upstream: e instanceof ClawPumpError ? e.body : undefined,
    });
  }
}
