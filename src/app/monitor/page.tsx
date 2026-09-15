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
import { MIGRATION_USD_HINT, STOCK_QUOTES } from "@/lib/constants";

const DEMO_POOLS = [
  {
    address: "EqCuRvDemoPool1111111111111111111111111111",
    label: "Demo TSLA-quoted pool",
    quote: "TSLA",
    progress: 34,
  },
  {
    address: "EqCuRvDemoPool2222222222222222222222222222",
    label: "Demo NVDA-quoted pool",
    quote: "NVDA",
    progress: 61,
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
          Track bonding progress, quote reserves vs ~${MIGRATION_USD_HINT} USD
          migration threshold, fees, and DAMM v2 migration status. On-chain reads
          via SDK when RPC/pool exist; stubs otherwise.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Open pool by address</CardTitle>
          <CardDescription>
            Paste a DBC virtual pool address — works with stub UI if account
            missing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/monitor" className="flex flex-wrap gap-2">
            {/* client-less: use links below; simple navigate via known demos */}
            <Input
              name="pool"
              placeholder="Pool address"
              className="max-w-xl font-mono text-xs"
              defaultValue=""
              readOnly
            />
            <p className="w-full text-xs text-zinc-500">
              Use a demo pool or navigate to{" "}
              <code>/monitor/[pool]</code> directly.
            </p>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {DEMO_POOLS.map((p) => (
              <Link key={p.address} href={`/monitor/${p.address}`}>
                <Button variant="secondary" size="sm">
                  {p.label} ({p.progress}%)
                </Button>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_POOLS.map((p) => (
          <Card key={p.address}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{p.label}</CardTitle>
                <Badge variant="outline">{p.quote}</Badge>
              </div>
              <CardDescription className="font-mono text-[11px]">
                {p.address}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                  style={{ width: `${p.progress}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500">
                Quote mint{" "}
                {STOCK_QUOTES[p.quote as keyof typeof STOCK_QUOTES]?.mint.slice(0, 12)}
                … · threshold ~${MIGRATION_USD_HINT}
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
