import type { Metadata } from "next";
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
import { TokenBadgeBanner } from "@/components/token-badge-banner";
import { readPoolMonitor } from "@/lib/dbc";
import { explorerUrl, shortenAddress } from "@/lib/utils";
import {
  FEATURED_TOKENIZED_AGENT,
  HWEEN_DBC_POOL,
  MIGRATION_USD_HINT,
  resolveFeaturedDbcPool,
} from "@/lib/constants";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ pool: string }>;
}): Promise<Metadata> {
  const { pool } = await params;
  const isHween = pool === HWEEN_DBC_POOL || pool === resolveFeaturedDbcPool();
  const title = isHween
    ? "HWEEN / SOL — Live Meteora DBC monitor"
    : `DBC pool ${pool.slice(0, 8)}…`;
  const description = isHween
    ? "Live on-chain monitor for Halloween Ai Agents (HWEEN) Meteora DBC pool paired with SOL."
    : `Meteora DBC pool monitor for ${pool}`;
  return {
    title,
    description,
    openGraph: {
      title: `${title} | EquityCurve Studio`,
      description,
      url: `https://equitycurve-studio-beige.vercel.app/monitor/${pool}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/twitter-card.png"],
    },
  };
}

export default async function MonitorPoolPage({
  params,
}: {
  params: Promise<{ pool: string }>;
}) {
  const { pool } = await params;
  const snap = await readPoolMonitor(pool);
  const featured =
    pool === resolveFeaturedDbcPool() ||
    pool === HWEEN_DBC_POOL ||
    Boolean(snap.liveMeteoraDbc && snap.baseSymbol === "HWEEN");
  const pairLabel =
    snap.baseSymbol && snap.quoteSymbol
      ? `${snap.baseSymbol}/${snap.quoteSymbol}`
      : featured
        ? "HWEEN/SOL"
        : `${snap.quoteSymbol || "QUOTE"} pool`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            {featured && (
              <Badge variant="success">Live Meteora DBC</Badge>
            )}
            {featured && (
              <Badge variant="warn">HWEEN / SOL</Badge>
            )}
            <Badge
              variant={snap.source === "on-chain" ? "success" : "warn"}
            >
              {snap.source === "on-chain" ? "On-chain read" : "Fallback UI"}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold text-zinc-50">
            Pool monitor · {pairLabel}
          </h1>
          <p className="mt-1 font-mono text-xs text-zinc-500">
            {snap.poolAddress}
          </p>
          {featured && (
            <p className="mt-1 text-sm text-zinc-400">
              {FEATURED_TOKENIZED_AGENT.name} ·{" "}
              {FEATURED_TOKENIZED_AGENT.pairNote}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <a href={explorerUrl(pool)} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              Explorer
            </Button>
          </a>
          {featured && (
            <a
              href={FEATURED_TOKENIZED_AGENT.tokenUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="secondary" size="sm">
                ClawPump token
              </Button>
            </a>
          )}
          <Link href="/monitor">
            <Button variant="secondary" size="sm">
              All pools
            </Button>
          </Link>
        </div>
      </div>

      {snap.tokenBadgeRequired && (
        <TokenBadgeBanner
          required={snap.tokenBadgeRequired}
          present={snap.tokenBadgePresent}
        />
      )}
      {!snap.tokenBadgeRequired && featured && (
        <Alert variant="info">
          SOL/WSOL quote — Token Badge not required for this HWEEN/SOL pool.
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Curve progress</CardDescription>
            <CardTitle className="text-3xl text-emerald-400">
              {snap.progressPct}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                style={{ width: `${Math.min(100, snap.progressPct)}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Quote reserve</CardDescription>
            <CardTitle className="text-3xl">
              {snap.quoteReserve}
              <span className="ml-1 text-base font-normal text-zinc-500">
                {snap.quoteSymbol}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-zinc-500">
            vs threshold {snap.migrationThreshold}{" "}
            {snap.quoteSymbol}
            {snap.quoteSymbol === "SOL"
              ? ` (USD hint ~$${snap.migrationThresholdUsd || MIGRATION_USD_HINT})`
              : ` (~$${snap.migrationThresholdUsd || MIGRATION_USD_HINT} USD hint)`}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Fees collected (quote)</CardDescription>
            <CardTitle className="text-3xl">
              {snap.feesCollectedQuote}
              <span className="ml-1 text-base font-normal text-zinc-500">
                {snap.quoteSymbol}
              </span>
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Migration</CardDescription>
            <CardTitle className="text-xl capitalize">
              {snap.migrationStatus}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">{snap.migrationOption}</Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
          <CardDescription>
            {snap.baseSymbol ? `${snap.baseSymbol} / ` : ""}
            Quote {snap.quoteSymbol} ·{" "}
            {shortenAddress(snap.quoteMint, 6)}
            {snap.baseMint ? ` · base ${shortenAddress(snap.baseMint, 6)}` : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {snap.notes.map((n) => (
            <Alert key={n} variant="info">
              {n}
            </Alert>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
