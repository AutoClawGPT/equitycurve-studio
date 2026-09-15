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
  FEATURED_TOKENIZED_AGENT,
  MIGRATION_USD_HINT,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
  CLAWPUMP_AGENTS,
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
          Issuer + agent console for launching and monitoring{" "}
          <span className="text-emerald-400">equity-like Meteora DBC</span> pools
          quoted in tokenized stocks — plus{" "}
          <span className="text-cyan-400">ClawPump stock-paired</span> agent
          token launches. Working code beats slides.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/studio">
            <Button size="lg">Configure DBC</Button>
          </Link>
          <Link href="/launch/clawpump">
            <Button size="lg" variant="secondary">
              Launch ClawPump
            </Button>
          </Link>
          <Link href="/monitor">
            <Button size="lg" variant="outline">
              Monitor pools
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured live tokenized agent */}
      <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Star className="h-5 w-5 text-amber-400" />
            <Badge variant="warn">Featured tokenized agent</Badge>
            <Badge variant="outline">{FEATURED_TOKENIZED_AGENT.pairNote}</Badge>
          </div>
          <CardTitle className="text-2xl">{FEATURED_TOKENIZED_AGENT.name}</CardTitle>
          <CardDescription>
            Live on ClawPump / pump.fun. Mint{" "}
            <code className="text-zinc-300">
              {shortenAddress(FEATURED_TOKENIZED_AGENT.tokenAddress, 6)}
            </code>
            . Agent id{" "}
            <code className="text-zinc-300">{FEATURED_TOKENIZED_AGENT.id}</code>.
            Use <strong className="text-zinc-200">CLAWRENAi</strong> (
            {shortenAddress(PRIMARY_LAUNCH_AGENT_ID, 4)}) for a{" "}
            <em>new</em> stock-paired launch — not this SOL-paired token.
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
          <Link href="/agents">
            <Button variant="outline">All agents</Button>
          </Link>
          <Link href="/launch/clawpump">
            <Button>New stock-pair launch (CLAWRENAi)</Button>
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
                Track 2 · $5k pool
              </Badge>
            </div>
            <CardTitle>Stocknized Agent on ClawPump</CardTitle>
            <CardDescription>
              Launch an agent token with a stock-paired liquidity pool via
              ClawPump + Meteora. Primary launch agent:{" "}
              {CLAWPUMP_AGENTS.CLAWRENAi.name} (no token yet). Featured live
              token: {FEATURED_TOKENIZED_AGENT.name}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-zinc-400">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Launch agent id{" "}
                <code className="text-zinc-300">{PRIMARY_LAUNCH_AGENT_ID}</code>
              </li>
              <li>pumpQuoteMint = TSLA/NVDA/AAPL from live pump-pairs</li>
              <li>Creator fee 100–300 bps · confirm before paid launch</li>
              <li>API key stays server-side only</li>
            </ul>
            <Link href="/launch/clawpump">
              <Button variant="outline" className="mt-2">
                Launch flow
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
            body: "Detect & surface badge requirements for stock quote mints before opaque failures.",
          },
          {
            icon: Activity,
            title: "Monitor",
            body: "Curve progress %, quote reserve vs ~$750 threshold, fees, migration status.",
          },
          {
            icon: LineChart,
            title: "Live JSON preview",
            body: "Studio builder exports equity-*.dbc.json shaped configs ready for invent / SDK.",
          },
          {
            icon: Rocket,
            title: "Dry-run default",
            body: "ClawPump + DBC launch paths default to dry-run; explicit confirm for paid mainnet.",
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
          Hardcoded stock quote defaults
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
