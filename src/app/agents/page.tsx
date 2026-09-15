"use client";

import { useEffect, useState } from "react";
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
import type { ClawPumpAgent } from "@/lib/clawpump";
import { ExternalLink, Star } from "lucide-react";

export default function AgentsPage() {
  const [agents, setAgents] = useState<ClawPumpAgent[]>([]);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/clawpump/agents");
        const json = await res.json();
        setAgents(json.agents || json.data || []);
        setFallback(Boolean(json.fallback));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const featured =
    agents.find((a) => a.id === FEATURED_TOKENIZED_AGENT.id) ||
    ({
      id: FEATURED_TOKENIZED_AGENT.id,
      name: FEATURED_TOKENIZED_AGENT.name,
      status: FEATURED_TOKENIZED_AGENT.status,
      tokenAddress: FEATURED_TOKENIZED_AGENT.tokenAddress,
      wallet: FEATURED_TOKENIZED_AGENT.wallet,
    } as ClawPumpAgent);

  const others = agents.filter((a) => a.id !== FEATURED_TOKENIZED_AGENT.id);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="success" className="mb-2">
          ClawPump agents
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">Agents</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Live inventory from Partner API when{" "}
          <code>CLAWPUMP_API_KEY</code> is set; otherwise verified fallbacks.
          The <strong>only</strong> featured live Meteora DBC agent/token is{" "}
          <strong>HWEEN</strong>. CLAWRENA and others are inventory only — never
          treated as the featured path for this submission.
        </p>
      </div>

      {fallback && (
        <Alert variant="warn">
          Showing verified fallback agents (API key missing or upstream error).
        </Alert>
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      {loading && <p className="text-sm text-zinc-500">Loading agents…</p>}

      {/* Primary HWEEN */}
      <Card className="border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-transparent">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Star className="h-5 w-5 text-amber-400" />
            <Badge variant="warn">Featured · HWEEN</Badge>
            <Badge variant="success">Live Meteora DBC</Badge>
            <Badge variant="outline">{FEATURED_TOKENIZED_AGENT.pairNote}</Badge>
            <Badge
              variant={
                String(featured.status) === "running" ? "success" : "outline"
              }
            >
              {String(featured.status || "unknown")}
            </Badge>
          </div>
          <CardTitle className="text-2xl">
            {String(featured.name || FEATURED_TOKENIZED_AGENT.name)}
          </CardTitle>
          <CardDescription>
            Agent id <code>{featured.id}</code>
            {" · "}
            wallet{" "}
            {shortenAddress(
              String(
                featured.wallet ||
                  featured.walletAddress ||
                  FEATURED_TOKENIZED_AGENT.wallet
              )
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="font-mono text-xs text-zinc-300 break-all">
            Mint: {HWEEN_MINT}
          </p>
          <p className="font-mono text-xs text-zinc-300 break-all">
            DBC pool: {FEATURED_DBC_POOL}
          </p>
          <p className="text-sm text-zinc-400">
            Already launched on ClawPump (one token per agent) with a live
            Meteora DBC pool quoted in SOL. Paid re-launch is refused —
            dry-run/status only.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={FEATURED_TOKENIZED_AGENT.tokenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="secondary">
                Open on ClawPump <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </a>
            <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
              <Button>DBC monitor</Button>
            </Link>
            <Link href="/launch/clawpump">
              <Button variant="outline">Launch status</Button>
            </Link>
            <Link href={`/api/clawpump/agents/${FEATURED_TOKENIZED_AGENT.id}`}>
              <Button variant="outline">API detail</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {others.length > 0 && (
        <>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
            Other agents (inventory only — not featured)
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {others.map((a) => {
              const isPrimary = a.id === PRIMARY_LAUNCH_AGENT_ID;
              return (
                <Card key={a.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>
                        {String(a.name || a.displayName || a.id)}
                      </CardTitle>
                      {isPrimary && (
                        <Badge variant="warn">featured</Badge>
                      )}
                      <Badge
                        variant={
                          String(a.status) === "running" ? "success" : "outline"
                        }
                      >
                        {String(a.status || "unknown")}
                      </Badge>
                    </div>
                    <CardDescription className="font-mono text-[11px]">
                      {a.id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-zinc-400">
                    {(a.wallet || a.walletAddress) && (
                      <p>
                        Wallet:{" "}
                        <span className="font-mono text-zinc-300">
                          {shortenAddress(
                            String(a.wallet || a.walletAddress),
                            6
                          )}
                        </span>
                      </p>
                    )}
                    <p>
                      Token:{" "}
                      {a.tokenAddress ? (
                        <span className="font-mono text-zinc-300">
                          {shortenAddress(String(a.tokenAddress), 6)}
                        </span>
                      ) : (
                        <span className="text-zinc-500">none yet</span>
                      )}
                    </p>
                    {Array.isArray(a.skills) && a.skills.length > 0 && (
                      <p>Skills: {(a.skills as string[]).join(", ")}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
