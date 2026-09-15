import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DBC_PROGRAM_ID,
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_MINT,
  MIGRATION_USD_HINT,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
} from "@/lib/constants";
import { Activity, ExternalLink, LineChart, Rocket, Shield, Star } from "lucide-react";
import { shortenAddress } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-6 pt-4">
        <Badge variant="success">Stocklana dual-track · mainnet-oriented</Badge>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
          EquityCurve Studio
        </h1>
        <p className="max-w-2xl text-lg text-zinc-400">
          Issuer + agent console built around{" "}
          <span className="text-amber-400">HWEEN</span> — the featured live
          Meteora DBC agent/token — plus{" "}
          <span className="text-emerald-400">equity-like Meteora DBC</span>{" "}
          presets. Working code beats slides.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/studio">
            <Button size="lg">Configure DBC</Button>
          </Link>
          <Link href="/launch/clawpump">
            <Button size="lg" variant="secondary">
              HWEEN live agent
            </Button>
          </Link>
          <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
            <Button size="lg" variant="outline">
              Monitor HWEEN/SOL
            </Button>
          </Link>
        </div>
      </section>

      {/* Primary: HWEEN */}
      <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Star className="h-5 w-5 text-amber-400" />
            <Badge variant="warn">Featured · HWEEN</Badge>
            <Badge variant="success">Live Meteora DBC</Badge>
            <Badge variant="outline">{FEATURED_TOKENIZED_AGENT.pairNote}</Badge>
          </div>
          <CardTitle className="text-2xl">
            {FEATURED_TOKENIZED_AGENT.name} ({FEATURED_TOKENIZED_AGENT.symbol})
          </CardTitle>
          <CardDescription>
            Live on ClawPump with a Meteora DBC pool. Mint{" "}
            <code className="text-zinc-300">
              {shortenAddress(HWEEN_MINT, 6)}
            </code>
            . Wallet{" "}
            <code className="text-zinc-300">
              {shortenAddress(FEATURED_TOKENIZED_AGENT.wallet, 4)}
            </code>
            . Agent id{" "}
            <code className="text-zinc-300">{PRIMARY_LAUNCH_AGENT_ID}</code>.
            DBC pool{" "}
            <code className="text-zinc-300">
              {shortenAddress(FEATURED_DBC_POOL, 6)}
            </code>
            . ClawPump allows <strong className="text-zinc-200">one token per
            agent</strong> — we do not call <code>/launch</code> for a second
            mint. Pair is intentionally{" "}
            <strong className="text-zinc-200">HWEEN / SOL</strong> (WSOL/native
            SOL quote).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a
            href={FEATURED_TOKENIZED_AGENT.tokenUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="secondary">
              View on ClawPump <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </a>
          <Link href={`/monitor/${FEATURED_DBC_POOL}`}>
            <Button>Open DBC monitor</Button>
          </Link>
          <Link href="/agents">
            <Button variant="outline">Agents</Button>
          </Link>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="border-emerald-500/20">
          <CardHeader>
            <div className="mb-2 flex items-center gap-2">
              <LineChart className="h-5 w-5 text-emerald-400" />
              <Badge variant="success">Track 1 · $5k</Badge>
            </div>
            <CardTitle>Best Use of Meteora DBC</CardTitle>
            <CardDescription>
              Equity-tuned Dynamic Bonding Curve for tokenized stocks — not
              memecoins. Fee scheduler (no RateLimiter), DAMM v2 migration, ≥10%
              LP lock, Token Badge awareness.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-zinc-400">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Presets: ThinlyTradedEquity, BlueChipDiscovery, IPOStyleGradual,
                IndexBasketQuote
              </li>
              <li>Quote mints: TSLA / NVDA / AAPL xStocks (8 decimals)</li>
              <li>
                Graduation sized for ~${MIGRATION_USD_HINT}+ USD in stock quote
              </li>
              <li>
                Program{" "}
                <code className="text-zinc-300">
                  {DBC_PROGRAM_ID.slice(0, 8)}…
                </code>
              </li>
            </ul>
            <Link href="/studio">
              <Button variant="outline" className="mt-2">
                Open Studio
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-cyan-500/20">
          <CardHeader>
            <div className="mb-2 flex items-center gap-2">
              <Rocket className="h-5 w-5 text-cyan-400" />
              <Badge className="bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
                Track 2 · featured live DBC
              </Badge>
            </div>
            <CardTitle>HWEEN live Meteora DBC</CardTitle>
            <CardDescription>
              Primary agent/token is{" "}
              <strong className="text-zinc-200">HWEEN</strong> (already
              minted) with live pool{" "}
              <strong className="text-zinc-200">HWEEN / SOL</strong> — not a
              second ClawPump mint; CLAWRENA is inventory only.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-zinc-400">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Agent id{" "}
                <code className="text-zinc-300">{PRIMARY_LAUNCH_AGENT_ID}</code>
              </li>
              <li>
                Mint{" "}
                <code className="text-zinc-300">
                  {shortenAddress(HWEEN_MINT, 6)}
                </code>
              </li>
              <li>
                DBC pool{" "}
                <code className="text-zinc-300">
                  {shortenAddress(FEATURED_DBC_POOL, 6)}
                </code>
              </li>
              <li>No /launch for a second mint on this agent</li>
            </ul>
            <Link href="/launch/clawpump">
              <Button variant="outline" className="mt-2">
                Open HWEEN status
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Shield,
            title: "Token Badge UX",
            body: "Detect & surface badge requirements for stock quote mints before opaque failures. SOL quote (HWEEN) needs no badge.",
          },
          {
            icon: Activity,
            title: "Monitor",
            body: "Live Meteora DBC progress via DynamicBondingCurveClient — HWEEN/SOL featured pool.",
          },
          {
            icon: LineChart,
            title: "Live JSON preview",
            body: "Studio builder exports equity-*.dbc.json shaped configs ready for invent / SDK.",
          },
          {
            icon: Rocket,
            title: "Honest constraints",
            body: "One ClawPump mint per agent. HWEEN is live — paid re-launch refused; dry-run/status only.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="mb-2 h-5 w-5 text-emerald-400" />
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription>{body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-zinc-500">
          Hardcoded stock quote defaults (equity track)
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.values(STOCK_QUOTES)
            .filter((q) => ["TSLA", "NVDA", "AAPL"].includes(q.symbol))
            .map((q) => (
              <Card key={q.mint}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-zinc-50">
                      {q.symbol}
                    </span>
                    <Badge variant="outline">{q.decimals} dec</Badge>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{q.name}</p>
                  <p className="mt-2 break-all font-mono text-[11px] text-zinc-400">
                    {q.mint}
                  </p>
                </CardContent>
              </Card>
            ))}
        </div>
      </section>
    </div>
  );
}
