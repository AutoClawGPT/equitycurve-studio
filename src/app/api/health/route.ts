import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "equitycurve-studio",
    time: new Date().toISOString(),
    clawpumpKeyConfigured: Boolean(process.env.CLAWPUMP_API_KEY),
    cluster: process.env.NEXT_PUBLIC_CLUSTER || "mainnet-beta",
    rpcConfigured: Boolean(
      process.env.NEXT_PUBLIC_SOLANA_RPC || process.env.SOLANA_RPC
    ),
  });
}
