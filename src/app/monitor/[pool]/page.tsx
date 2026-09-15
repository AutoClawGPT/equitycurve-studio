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
import { MIGRATION_USD_HINT } from "@/lib/constants";

export default async function MonitorPoolPage({
  params,
}: {
  params: Promise<{ pool: string }>;
}) {
  const { pool } = await params;
  const snap = await readPoolMonitor(pool);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge
            variant={snap.source === "on-chain" ? "success" : "warn"}
            className="mb-2"
          >
            {snap.source === "on-chain" ? "On-chain read" : "Stub progress UI"}
          </Badge>
          <h1 className="text-3xl font-bold text-zinc-50">Pool monitor</h1>
          <p className="mt-1 font-mono text-xs text-zinc-500">
            {snap.poolAddress}
          </p>
        </div>
        <div className="flex gap-2">
          <a href={explorerUrl(pool)} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              Explorer
            </Button>
          </a>
          <Link href="/monitor">
            <Button variant="secondary" size="sm">
              All pools
            </Button>
          </Link>
        </div>
      </div>

      <TokenBadgeBanner
        required={snap.tokenBadgeRequired}
        present={snap.tokenBadgePresent}
      />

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
            vs threshold {snap.migrationThreshold} (~$
            {snap.migrationThresholdUsd || MIGRATION_USD_HINT} USD hint)
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Fees collected (quote)</CardDescription>
            <CardTitle className="text-3xl">{snap.feesCollectedQuote}</CardTitle>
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
            Quote {snap.quoteSymbol} ·{" "}
            {shortenAddress(snap.quoteMint, 6)}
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
