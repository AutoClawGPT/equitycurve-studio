import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DBC_PROGRAM_ID,
  FEATURED_DBC_POOL,
  FEATURED_TOKENIZED_AGENT,
  HWEEN_MINT,
  LINKS,
  MIGRATION_USD_HINT,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
} from "@/lib/constants";

const checklist = [
  "Ship EquityCurve Studio dual-track demo (this app)",
  "Meteora DBC track: equity presets in configs/ + Studio builder + dry-run launch UX",
  "HWEEN is the ONLY featured live Meteora DBC agent/token for this submission",
  "Honest SOL pair note: HWEEN / SOL (WSOL/native SOL quote — intentional)",
  "Live DBC pool DtWYmvq… monitored via DynamicBondingCurveClient",
  "Honest: ClawPump = one token per agent; do not call /launch for HWEEN again",
  "CLAWRENA kept in inventory but NOT featured",
  "Document Token Badge (stock quotes) + ~$750 migration + DAMM v2 only (no RateLimiter)",
  "No secrets in git — CLAWPUMP_API_KEY only via env",
  "README + BUILD_SPEC + /docs submission checklist",
  "pnpm build succeeds; all routes render",
];

export default function DocsPage() {
  return (
    <div className="space-y-8">
      <div>
        <Badge variant="success" className="mb-2">
          Docs
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">
          Stocklana submission checklist
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Dual-track pitch centered on <strong>HWEEN</strong> (live Meteora
          DBC), live facts, and links for judges.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {checklist.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-zinc-300">
                <span className="text-emerald-400">☐</span>
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Track 1 — Meteora DBC</CardTitle>
            <CardDescription>Equity-tuned curves, not memes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-400">
            <p>Program: <code className="text-zinc-200">{DBC_PROGRAM_ID}</code></p>
            <p>Migration threshold hint: ~${MIGRATION_USD_HINT} USD</p>
            <p>DAMM v2 only · fee scheduler · Token Badge for stock quotes</p>
            <p>
              Routes: <Link className="text-emerald-400" href="/studio">/studio</Link>,{" "}
              <Link className="text-emerald-400" href="/studio/presets">/studio/presets</Link>,{" "}
              <Link className="text-emerald-400" href="/launch/dbc">/launch/dbc</Link>,{" "}
              <Link className="text-emerald-400" href="/monitor">/monitor</Link>
            </p>
            <a className="text-emerald-400 hover:underline" href={LINKS.meteoraDbc} target="_blank" rel="noreferrer">
              Meteora DBC docs →
            </a>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Track 2 — HWEEN live Meteora DBC</CardTitle>
            <CardDescription>
              Featured ClawPump agent + live HWEEN/SOL DBC pool
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-400">
            <p>
              Featured token: {FEATURED_TOKENIZED_AGENT.symbol} ·{" "}
              {FEATURED_TOKENIZED_AGENT.name}{" "}
              <a className="text-amber-400 hover:underline" href={FEATURED_TOKENIZED_AGENT.tokenUrl} target="_blank" rel="noreferrer">
                live →
              </a>
            </p>
            <p>
              Agent id:{" "}
              <code className="text-zinc-200">{PRIMARY_LAUNCH_AGENT_ID}</code>
            </p>
            <p>
              Mint:{" "}
              <code className="text-zinc-200">{HWEEN_MINT}</code>
            </p>
            <p>
              Wallet:{" "}
              <code className="text-zinc-200">{FEATURED_TOKENIZED_AGENT.wallet}</code>
            </p>
            <p>
              DBC pool:{" "}
              <code className="text-zinc-200">{FEATURED_DBC_POOL}</code>
            </p>
            <p>
              Pair: {FEATURED_TOKENIZED_AGENT.pairNote}
            </p>
            <p>
              Equity-track quote refs: TSLA {STOCK_QUOTES.TSLA.mint.slice(0, 8)}… · NVDA · AAPL
            </p>
            <p>
              Routes: <Link className="text-emerald-400" href="/launch/clawpump">/launch/clawpump</Link>,{" "}
              <Link className="text-emerald-400" href={`/monitor/${FEATURED_DBC_POOL}`}>/monitor/[HWEEN pool]</Link>,{" "}
              <Link className="text-emerald-400" href="/agents">/agents</Link>
            </p>
            <a className="text-emerald-400 hover:underline" href={LINKS.clawpumpDevs} target="_blank" rel="noreferrer">
              ClawPump developers →
            </a>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>External links</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-sm">
          {Object.entries(LINKS).map(([k, href]) => (
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400"
            >
              {k}
            </a>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Roadmap (out of scope v1)</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-zinc-400">
          Full compliance/KYC, order books, borrowing against stocks,
          PreStocks-only track, mobile apps.
        </CardContent>
      </Card>
    </div>
  );
}
