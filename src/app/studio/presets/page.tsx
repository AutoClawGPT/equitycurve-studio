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
import { NAMED_PRESETS } from "@/lib/constants";
import { listEquityConfigs } from "@/lib/presets";

export default function PresetsPage() {
  const equityFiles = listEquityConfigs();

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="success" className="mb-2">
          Equity presets
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">Studio Presets</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Named equity discovery profiles plus checked-in{" "}
          <code>configs/equity-*.dbc.json</code> quote variants (TSLA / NVDA /
          AAPL).
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
          Named discovery profiles
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {NAMED_PRESETS.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{p.name}</CardTitle>
                  <Badge variant="outline">mode {p.buildCurveMode}</Badge>
                </div>
                <CardDescription>{p.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-zinc-400">
                <p>
                  Quote hint: <span className="text-zinc-200">{p.quoteHint}</span>
                </p>
                <p>
                  Fee scheduler: {p.startingFeeBps} → {p.endingFeeBps} bps
                </p>
                <Link href={`/studio?preset=${p.id}`}>
                  <Button size="sm" variant="secondary">
                    Open in Studio
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
          Checked-in equity-*.dbc.json
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {equityFiles.map((cfg) => (
            <Card key={cfg.id} className="border-emerald-500/15">
              <CardHeader>
                <CardTitle>{cfg.quoteSymbol} quote</CardTitle>
                <CardDescription>
                  configs/equity-{cfg.quoteSymbol.toLowerCase()}.dbc.json
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-zinc-400">
                <p className="break-all font-mono">{cfg.quoteMint}</p>
                <p>
                  Curve mode {cfg.dbcConfig.buildCurveMode} · migration mcap{" "}
                  {cfg.dbcConfig.migrationMarketCap.toLocaleString()} · badge{" "}
                  {cfg.dbcConfig.requiresTokenBadge ? "required" : "n/a"}
                </p>
                <p className="text-zinc-500">{cfg.designRationale?.vsMeme?.slice(0, 120)}…</p>
                <Link href="/studio">
                  <Button size="sm" className="mt-2">
                    Load in Studio
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
