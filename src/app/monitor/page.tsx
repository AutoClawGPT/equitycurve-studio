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
import { Input } from "@/components/ui/input";
import {
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  MIGRATION_USD_HINT,
  STOCK_QUOTES,
} from "@/lib/constants";

const DEMO_POOLS = [
  {
    address: FEATURED_DBC_POOL,
    label: "HWEEN / SOL · live Meteora DBC",
    quote: "SOL",
    progress: null as number | null,
    featured: true,
  },
  {
    address: "EqCuRvDemoPool1111111111111111111111111111",
    label: "Demo TSLA-quoted pool",
    quote: "TSLA",
    progress: 34,
    featured: false,
  },
  {
    address: "EqCuRvDemoPool2222222222222222222222222222",
    label: "Demo NVDA-quoted pool",
    quote: "NVDA",
    progress: 61,
    featured: false,
  },
];

export default function MonitorIndexPage() {
  return (
    <div className="space-y-6">
      <div>
        <Badge variant="success" className="mb-2">
          Pool monitor
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">Monitor</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Track bonding progress, quote reserves, fees, and DAMM v2 migration
          status. Featured pool is{" "}
          <strong className="text-zinc-200">HWEEN / SOL</strong> via{" "}
          <code>DynamicBondingCurveClient</code>. Demo stubs remain for equity
          track only.
        </p>
      </div>

      <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardHeader>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge variant="success">Live Meteora DBC</Badge>
            <Badge variant="warn">HWEEN / SOL</Badge>
            <Badge variant="outline">{FEATURED_TOKENIZED_AGENT.pairNote}</Badge>
          </div>
          <CardTitle>Featured live pool</CardTitle>
          <CardDescription className="font-mono text-[11px]">
            {FEATURED_DBC_POOL}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-zinc-400">
            On-chain reads for progress / reserves / threshold / fees. SOL quote
            → no Token Badge required.
          </p>
          <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
            <Button>Open HWEEN/SOL monitor</Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Open pool by address</CardTitle>
          <CardDescription>
            Paste a DBC virtual pool address — featured HWEEN never falls back
            to fake TSLA stub numbers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/monitor" className="flex flex-wrap gap-2">
            <Input
              name="pool"
              placeholder="Pool address"
              className="max-w-xl font-mono text-xs"
              defaultValue={FEATURED_DBC_POOL}
              readOnly
            />
            <p className="w-full text-xs text-zinc-500">
              Navigate to <code>/monitor/[pool]</code> directly.
            </p>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {DEMO_POOLS.map((p) => (
              <Link key={p.address} href={`/monitor/${p.address}`}>
                <Button variant={p.featured ? "default" : "secondary"} size="sm">
                  {p.label}
                  {p.progress != null ? ` (${p.progress}%)` : ""}
                </Button>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_POOLS.map((p) => (
          <Card
            key={p.address}
            className={p.featured ? "border-amber-500/30" : undefined}
          >
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">{p.label}</CardTitle>
                <div className="flex gap-1">
                  {p.featured && (
                    <Badge variant="success">Live Meteora DBC</Badge>
                  )}
                  <Badge variant="outline">{p.quote}</Badge>
                </div>
              </div>
              <CardDescription className="font-mono text-[11px]">
                {p.address}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {p.progress != null ? (
                <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                    style={{ width: `${p.progress}%` }}
                  />
                </div>
              ) : (
                <p className="text-xs text-emerald-400/80">
                  Live on-chain progress on detail page
                </p>
              )}
              <p className="text-xs text-zinc-500">
                {p.featured
                  ? FEATURED_TOKENIZED_AGENT.pairNote
                  : `Quote mint ${STOCK_QUOTES[p.quote as keyof typeof STOCK_QUOTES]?.mint.slice(0, 12)}… · threshold ~$${MIGRATION_USD_HINT}`}
              </p>
              <Link href={`/monitor/${p.address}`}>
                <Button size="sm">Open</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
