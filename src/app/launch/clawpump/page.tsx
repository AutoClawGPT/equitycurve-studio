"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import {
  CLAWRENA_MINT,
  FEATURED_TOKENIZED_AGENT,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
} from "@/lib/constants";
import { shortenAddress } from "@/lib/utils";
import type { PumpPair } from "@/lib/clawpump";
import { ExternalLink } from "lucide-react";

export default function ClawPumpLaunchPage() {
  const [pairs, setPairs] = useState<PumpPair[]>([]);
  const [quoteMint, setQuoteMint] = useState<string>(STOCK_QUOTES.TSLA.mint);
  const [meta, setMeta] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const pRes = await fetch("/api/clawpump/pump-pairs");
        const pJson = await pRes.json();
        setMeta(pJson.fallback ? "pairs: fallback" : "pairs: live");
        const pairList: PumpPair[] = pJson.pairs || pJson.data || [];
        setPairs(pairList.length ? pairList : Object.values(STOCK_QUOTES));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setPairs(Object.values(STOCK_QUOTES));
      }
    }
    void load();
  }, []);

  const selectedQuote = useMemo(() => {
    const fromStock = Object.values(STOCK_QUOTES).find(
      (q) => q.mint === quoteMint
    );
    if (fromStock) return fromStock;
    const fromPairs = pairs.find(
      (p) => String(p.mint || p.address || "") === quoteMint
    );
    return {
      symbol: String(fromPairs?.symbol || "STOCK"),
      mint: quoteMint,
      decimals: Number(fromPairs?.decimals ?? 8),
      name: String(fromPairs?.name || "Stock quote"),
    };
  }, [quoteMint, pairs]);

  const pairingPlan = useMemo(
    () => ({
      purpose: "CLAWRENA × stock Meteora liquidity plan (not a new ClawPump mint)",
      agent: {
        id: PRIMARY_LAUNCH_AGENT_ID,
        name: FEATURED_TOKENIZED_AGENT.name,
        wallet: FEATURED_TOKENIZED_AGENT.wallet,
        clawpumpTokenUrl: FEATURED_TOKENIZED_AGENT.tokenUrl,
      },
      base: {
        symbol: "CLAWRENA",
        mint: CLAWRENA_MINT,
        note: "Already launched on ClawPump / pump.fun (CLAWRENA/SOL). One token per agent — do not POST /launch for a second mint.",
      },
      quote: {
        symbol: selectedQuote.symbol,
        mint: selectedQuote.mint,
        decimals: selectedQuote.decimals,
        name: selectedQuote.name,
      },
      meteora: {
        intendedPair: `CLAWRENA/${selectedQuote.symbol}`,
        venue: "Meteora (DAMM / DBC-aware design — see /studio and configs/)",
        nextSteps: [
          "Use Studio equity presets with this stock quote mint",
          "Verify Token Badge on the stock quote mint",
          "Size migration ~$750+ USD in quote",
          "Do not invent ClawPump DBC-create API calls",
        ],
      },
      clawpumpConstraint:
        "ClawPump allows one token per agent. CLAWRENA already has a mint — paid new launch is disabled for this agent.",
    }),
    [selectedQuote]
  );

  return (
    <div className="space-y-6">
      <div>
        <Badge className="mb-2 bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
          CLAWRENA · Meteora stock-pair plan
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">
          CLAWRENA stock pairing
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Primary token is{" "}
          <strong className="text-zinc-200">CLAWRENA</strong> — already live on
          ClawPump. Pick a stock quote mint to design a{" "}
          <strong className="text-zinc-200">Meteora</strong> CLAWRENA/stock
          liquidity plan. We do <em>not</em> call ClawPump{" "}
          <code>/launch</code> for a second mint on this agent.
        </p>
        {meta && <p className="mt-2 text-xs text-zinc-600">{meta}</p>}
      </div>

      <Alert variant="info">
        ClawPump = one token per agent. CLAWRENA mint{" "}
        <code className="text-zinc-200">{shortenAddress(CLAWRENA_MINT, 6)}</code>{" "}
        already exists (pump.fun CLAWRENA/SOL). Paid new launch is hidden for
        agents that already have tokens.
      </Alert>

      <Card className="border-amber-500/30">
        <CardHeader>
          <CardTitle>CLAWRENA (launched)</CardTitle>
          <CardDescription>
            Agent {PRIMARY_LAUNCH_AGENT_ID}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-zinc-400">
          <p className="font-mono text-xs text-zinc-300 break-all">
            Mint: {CLAWRENA_MINT}
          </p>
          <p className="font-mono text-xs text-zinc-300 break-all">
            Wallet: {FEATURED_TOKENIZED_AGENT.wallet}
          </p>
          <a
            href={FEATURED_TOKENIZED_AGENT.tokenUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="secondary" size="sm">
              ClawPump token page <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </a>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stock quote for Meteora pool</CardTitle>
            <CardDescription>
              CLAWRENA quoted in a stock mint (TSLA / NVDA / …)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Stock quote mint</Label>
              <Select
                value={quoteMint}
                onChange={(e) => setQuoteMint(e.target.value)}
              >
                {pairs.map((p) => {
                  const mint = String(p.mint || p.address || "");
                  const sym = String(p.symbol || mint.slice(0, 6));
                  return (
                    <option key={mint} value={mint}>
                      {sym} — {mint.slice(0, 8)}…
                    </option>
                  );
                })}
              </Select>
            </div>

            <Alert variant="warn">
              Paid ClawPump new-token launch is disabled here for CLAWRENA
              (already has a mint). Use{" "}
              <Link href="/studio" className="text-emerald-400 hover:underline">
                /studio
              </Link>{" "}
              for equity DBC configs with this quote.
            </Alert>

            <div className="flex flex-wrap gap-2">
              <Link href="/studio">
                <Button>Open Studio with equity presets</Button>
              </Link>
              <Link href="/agents">
                <Button variant="outline">Agents</Button>
              </Link>
            </div>
            {error && <Alert variant="danger">{error}</Alert>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pairing plan preview</CardTitle>
            <CardDescription>
              Dry-run design JSON — no invented ClawPump DBC-create API
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] text-cyan-300/90">
              {JSON.stringify(pairingPlan, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
