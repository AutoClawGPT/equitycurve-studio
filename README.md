# EquityCurve Studio

**Stocklana dual-track product** — issuer + agent console for:

1. **Best Use of Meteora DBC ($5k)** — equity-tuned Dynamic Bonding Curve configs for tokenized stock quotes (not memecoins), with Studio builder, presets, dry-run pool create UX, and monitor views.
2. **HWEEN featured live Meteora DBC ($5k pool)** — **HWEEN** (Halloween Ai Agents) is the launched ClawPump token with a **live** Meteora DBC pool **HWEEN / SOL** (WSOL/native SOL quote — intentional). Not a second mint; CLAWRENA is inventory only.

Working code beats slides. ClawPump allows **one token per agent**; HWEEN already has a mint + DBC pool, so we do **not** call `/launch` for a second mint.

## Dual-track pitch

| Track | What ships | Primary demo path |
| --- | --- | --- |
| Meteora DBC (equity) | `configs/equity-*.dbc.json`, `/studio`, `/launch/dbc`, `/monitor` | TSLA/NVDA/AAPL quote · DAMM v2 · fee scheduler · Token Badge UX · ~$750 migration |
| HWEEN live DBC | `/launch/clawpump`, `/agents`, `/monitor/[pool]`, server proxy API | **HWEEN only** — mint `2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A` · DBC pool `DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM` · HWEEN/SOL |

### Why equity-like vs meme curve

Memecoins use steep early curves and sniper-friendly short discovery. Equity-like assets need slower multi-segment / mid-price discovery, decaying anti-snipe fees via **fee scheduler (not RateLimiter)**, graduation sized to real USD liquidity in the stock quote (~$750+), and ≥10% LP permanently locked on **DAMM v2** migration.

### Live facts (not secrets)

- **ONLY featured token/agent:** HWEEN · Halloween Ai Agents · mint `2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A` · [clawpump.tech token page](https://clawpump.tech/tokens/2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A) · agent `bcd2f8a1-5336-4dea-a29a-459591b058e7` · wallet `6e1sNJe58xFUAk8QaevmPGxV4iN5dcGhkmEZSoFNnFFU`
- **Live Meteora DBC pool:** `DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM` · pair **HWEEN / SOL** (WSOL/native SOL quote — intentional) · program `dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN`
- **CLAWRENA** remains in `CLAWPUMP_AGENTS` / inventory but is **NOT featured** for this submission
- Equity-track quotes: TSLA `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` (8 dec) · NVDA `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` · AAPL `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp`
- Stock quotes need **Token Badge** awareness; SOL quote (HWEEN) does **not**. Migration ~$750 USD hint; **DAMM v2 only**; **no RateLimiter**

## Stack

- Next.js 15 App Router · TypeScript · Tailwind CSS v4 · shadcn-style UI
- `@solana/wallet-adapter-react` + UI · `@solana/web3.js`
- `@meteora-ag/dynamic-bonding-curve-sdk` ^1.5.12
- pnpm

## Setup

```bash
pnpm install
cp .env.example .env.local
# set CLAWPUMP_API_KEY=cpk_… (server only)
pnpm dev
```

### Env

| Variable | Where | Purpose |
| --- | --- | --- |
| `CLAWPUMP_API_KEY` | server only | Bearer for `https://clawpump.tech/api/v1/*` |
| `CLAWPUMP_EXECUTE` | scripts | reserved; script still skips `/launch` for HWEEN (already minted) |
| `NEXT_PUBLIC_SOLANA_RPC` | client | Wallet / reads |
| `SOLANA_RPC` | server | Optional server RPC |
| `NEXT_PUBLIC_CLUSTER` | client | `mainnet-beta` default |
| `NEXT_PUBLIC_FEATURED_POOL` | client/server | Optional override; defaults to HWEEN DBC pool `DtWYmvq…` |
| `SOLANA_PRIVATE_KEY` | scripts (optional) | Signing availability log only; dry-run default |
| `DBC_EXECUTE` | scripts | Intent flag; `dbc-equity-dry-run` still refuses mainnet txs |

**Never commit secrets.** `.env.example` has empty placeholders only.

## Scripts

```bash
pnpm dev              # Next dev
pnpm build            # production build
pnpm start            # start production server
pnpm lint             # eslint
pnpm configs:validate # validate equity-*.dbc.json shape
pnpm pipeline         # full Stocklana dual-track dry-run automation
pnpm pipeline:clawpump # HWEEN status + live DBC dry-run/status (no paid launch)
pnpm pipeline:dbc     # Meteora DBC equity config + SDK dry-run
```

## Automated Pipeline

Honest **HWEEN / ClawPump vs DBC** split:

| Track | What the pipeline does | What it does *not* do |
| --- | --- | --- |
| **HWEEN / ClawPump** | `scripts/clawpump-stock-launch.mjs` — `GET agents/{HWEEN}`, `GET pump-pairs`, dry-run/status for live HWEEN/SOL DBC | Does **not** POST `/launch` for a second mint. Does **not** invent ClawPump DBC-create endpoints. |
| **Meteora DBC** | `scripts/dbc-equity-dry-run.mjs` — validate `configs/equity-*.dbc.json`, construct `DynamicBondingCurveClient` against RPC; monitor uses real pool reads for HWEEN | Does **not** send mainnet txs (no private key required). |

Run the full dry-run chain (validate → HWEEN status → DBC) and write a report:

```bash
# requires CLAWPUMP_API_KEY in .env.local
pnpm pipeline
# → artifacts/stocklana-pipeline-report.json
```

Live status (no secrets): `GET /api/pipeline/stocklana`

## Routes

- `/` — dual-track landing + featured HWEEN
- `/studio` — DBC equity config builder + live JSON
- `/studio/presets` — named presets + checked-in configs
- `/launch/clawpump` — HWEEN mint + live DBC pool status (paid new launch refused)
- `/launch/dbc` — DBC pool create UX (dry-run default, wallet connect)
- `/monitor` · `/monitor/[pool]` — Live Meteora DBC badge; HWEEN/SOL branding for featured pool; SDK on-chain reads
- `/agents` — HWEEN featured; CLAWRENA + others inventory only
- `/docs` — Stocklana checklist + links

### API (server)

- `GET /api/clawpump/agents`
- `GET /api/clawpump/agents/[id]`
- `GET /api/clawpump/pump-pairs`
- `POST /api/clawpump/launch` — still proxied for completeness; **hard-refuses paid re-launch for HWEEN** (dry-run/status only)
- `GET /api/health`
- `GET /api/pipeline/stocklana` — dual-track automation status (no secrets); featured = HWEEN + `dbcPool` + SOL `pairNote`

## HWEEN live DBC

1. Set `CLAWPUMP_API_KEY` in `.env.local` (optional for UI fallbacks)
2. Open `/launch/clawpump` — defaults to HWEEN (already minted)
3. Open `/monitor/DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM` for on-chain progress
4. Do **not** expect a second ClawPump mint on this agent

## DBC config deploy (equity track)

1. Tune in `/studio` or start from `configs/equity-tsla.dbc.json`
2. Verify Token Badge for stock quote mint (`deriveTokenBadgeAddress` / `client.state.getTokenBadge`)
3. Fill feeClaimer / leftoverReceiver / creator before mainnet
4. `/launch/dbc` dry-run builds SDK-aware stubs; wire wallet signing for live submit
5. Prefer [meteora-invent](https://github.com/MeteoraAg/meteora-invent) CLI for ops when needed

Mainnet equity pools need a funded wallet **and** stock quote inventory.

## Security

- `CLAWPUMP_API_KEY` only in server route handlers via `process.env`
- Paid launch gated on explicit `confirm: true` (and hard-refused for already-tokenized HWEEN)
- No keys in repo, client bundles, or README

## Stocklana submission checklist

See in-app `/docs`, `BUILD_SPEC.md`, or:

1. Dual-track demo URL + this README
2. Equity DBC presets checked in
3. HWEEN featured live Meteora DBC; honest SOL pair note (no second mint)
4. Token Badge + $750 + DAMM v2 documented
5. `pnpm build` green; no secrets in git

## Roadmap (out of scope v1)

Full compliance/KYC, order books, borrowing against stocks, PreStocks-only track, mobile apps.
