"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import {
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_MINT,
  PRIMARY_LAUNCH_AGENT_ID,
} from "@/lib/constants";
import { shortenAddress } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { useMemo } from "react";

export default function ClawPumpLaunchPage() {
  const statusPlan = useMemo(
    () => ({
      purpose: "HWEEN live status + Meteora DBC monitor (not a new ClawPump mint)",
      agent: {
        id: PRIMARY_LAUNCH_AGENT_ID,
        name: FEATURED_TOKENIZED_AGENT.name,
        symbol: FEATURED_TOKENIZED_AGENT.symbol,
        wallet: FEATURED_TOKENIZED_AGENT.wallet,
        clawpumpTokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
      },
      base: {
        symbol: FEATURED_TOKENIZED_AGENT.symbol,
        mint: HWEEN_MINT,
        note: "Already launched on ClawPump. One token per agent — do not POST /launch for a second mint.",
      },
      meteora: {
        intendedPair: "HWEEN/SOL",
        pairNote: FEATURED_TOKENIZED_AGENT.pairNote,
        dbcPool: FEATURED_DBC_POOL,
        venue: "Live Meteora Dynamic Bonding Curve",
        program: "dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN",
        nextSteps: [
          "Open /monitor/{dbcPool} for on-chain progress via DynamicBondingCurveClient",
          "Paid ClawPump re-launch is refused for this agent",
          "Do not invent ClawPump DBC-create API calls",
        ],
      },
      clawpumpConstraint:
        "ClawPump allows one token per agent. HWEEN already has a mint — paid new launch is disabled (dry-run/status only).",
    }),
    []
  );

  return (
    <div className="space-y-6">
      <div>
        <Badge className="mb-2 bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
          HWEEN · live Meteora DBC
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">
          HWEEN agent status
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Featured token is{" "}
          <strong className="text-zinc-200">HWEEN</strong> (Halloween Ai
          Agents) — already live on ClawPump with a{" "}
          <strong className="text-zinc-200">Meteora DBC</strong> pool quoted in
          SOL. We do <em>not</em> call ClawPump <code>/launch</code> for a
          second mint on this agent.
        </p>
      </div>

      <Alert variant="info">
        ClawPump = one token per agent. HWEEN mint{" "}
        <code className="text-zinc-200">{shortenAddress(HWEEN_MINT, 6)}</code>{" "}
        already exists. Pair:{" "}
        <strong className="text-zinc-200">
          {FEATURED_TOKENIZED_AGENT.pairNote}
        </strong>
        . Paid new launch is refused — dry-run/status only.
      </Alert>

      <Card className="border-amber-500/30">
        <CardHeader>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge variant="warn">Featured · HWEEN</Badge>
            <Badge variant="success">Live Meteora DBC</Badge>
          </div>
          <CardTitle>
            {FEATURED_TOKENIZED_AGENT.name} (launched)
          </CardTitle>
          <CardDescription>
            Agent {PRIMARY_LAUNCH_AGENT_ID}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-zinc-400">
          <p className="font-mono text-xs text-zinc-300 break-all">
            Mint: {HWEEN_MINT}
          </p>
          <p className="font-mono text-xs text-zinc-300 break-all">
            Wallet: {FEATURED_TOKENIZED_AGENT.wallet}
          </p>
          <p className="font-mono text-xs text-zinc-300 break-all">
            DBC pool: {FEATURED_DBC_POOL}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={FEATURED_TOKENIZED_AGENT.tokenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="secondary" size="sm">
                ClawPump token page <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </a>
            <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
              <Button size="sm">Open HWEEN/SOL monitor</Button>
            </Link>
            <Link href="/agents">
              <Button variant="outline" size="sm">
                Agents
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Paid re-launch refused</CardTitle>
            <CardDescription>
              Dry-run / status only for agents that already have a mint
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="warn">
              Paid ClawPump new-token launch is disabled here for HWEEN
              (already has a mint + live DBC pool). Use the monitor for
              on-chain curve progress.
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
                <Button>Monitor live DBC pool</Button>
              </Link>
              <Link href="/studio">
                <Button variant="outline">Equity Studio presets</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status preview</CardTitle>
            <CardDescription>
              Dry-run design JSON — no paid /launch, no invented ClawPump
              DBC-create API
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] text-cyan-300/90">
              {JSON.stringify(statusPlan, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
