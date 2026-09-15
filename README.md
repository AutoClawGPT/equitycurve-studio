# EquityCurve Studio

**Stocklana dual-track product** — issuer + agent console for:

1. **Best Use of Meteora DBC ($5k)** — equity-tuned Dynamic Bonding Curve configs for tokenized stock quotes (not memecoins), with Studio builder, presets, dry-run pool create UX, and monitor views.
2. **Stocknized Agent on ClawPump ($5k pool)** — launch a **stock-paired** agent token via ClawPump Partner API (`pumpQuoteMint` = TSLA/NVDA/AAPL xStocks), with agent dashboard.

Working code beats slides. Dry-run by default; paid launches require explicit `confirm: true`.

## Dual-track pitch

| Track | What ships | Primary demo path |
| --- | --- | --- |
| Meteora DBC | `configs/equity-*.dbc.json`, `/studio`, `/launch/dbc`, `/monitor` | TSLA/NVDA/AAPL quote · DAMM v2 · fee scheduler · Token Badge UX · ~$750 migration |
| ClawPump | `/launch/clawpump`, `/agents`, server proxy API | **CLAWRENAi** for *new* stock-pair launch; featured live token **CLAWRENA** (`7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene`) |

### Why equity-like vs meme curve

Memecoins use steep early curves and sniper-friendly short discovery. Equity-like assets need slower multi-segment / mid-price discovery, decaying anti-snipe fees via **fee scheduler (not RateLimiter)**, graduation sized to real USD liquidity in the stock quote (~$750+), and ≥10% LP permanently locked on **DAMM v2** migration.

### Live facts (not secrets)

- **Featured tokenized agent:** CLAWRENA · mint `7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene` · [clawpump.tech token page](https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene) · agent `c117ac54-5e58-45a7-bbc1-49947f63ae95` · pump.fun CLAWRENA/SOL
- **New stock-pair launch agent:** CLAWRENAi · `ad3b3401-2a15-4cd0-bdf5-05dd7fb4dcfb` · wallet `y3E4zpej4wLZrH5pBUbeLcYA1kV9vyemmbiqb3pcsf9` (no token yet)
- Other tokens: 17 August `4LHKqqRqnjePrYzy4dtEVwvPF5B2q4zhKsPkY1QANJ4C`, Ansem Claw Cli `5PL9mE7V1g9XyZhb3UhFxjLRncTEUPWD4FCSWx8FSWhK`
- TSLA `XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB` (8 dec) · NVDA `Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` · AAPL `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp`
- DBC program `dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN`
- Stock quotes need **Token Badge** awareness; migration ~$750 USD; **DAMM v2 only**; **no RateLimiter**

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
| `CLAWPUMP_EXECUTE` | scripts | `1` only with `--execute --confirm` for gated ClawPump path |
| `NEXT_PUBLIC_SOLANA_RPC` | client | Wallet / reads |
| `SOLANA_RPC` | server | Optional server RPC |
| `NEXT_PUBLIC_CLUSTER` | client | `mainnet-beta` default |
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
pnpm pipeline:clawpump # ClawPump self-funded stock-pair dry-run
pnpm pipeline:dbc     # Meteora DBC equity config + SDK dry-run
```

## Automated Pipeline

Honest **ClawPump vs DBC** split:

| Track | What the pipeline does | What it does *not* do |
| --- | --- | --- |
| **ClawPump** | `scripts/clawpump-stock-launch.mjs` — `GET agents/{id}`, `GET pump-pairs`, `GET/POST launch/self-funded` with `pumpQuoteMint` (default TSLA) + fee bps | Does **not** create Meteora DBC configs/pools. No invented ClawPump DBC-create endpoints. |
| **Meteora DBC** | `scripts/dbc-equity-dry-run.mjs` — validate `configs/equity-*.dbc.json`, construct `DynamicBondingCurveClient` against RPC | Does **not** send mainnet txs (no private key required). Stock quotes need Token Badge + ~$750 migration hint. |

Run the full dry-run chain (validate → ClawPump → DBC) and write a report:

```bash
# requires CLAWPUMP_API_KEY in .env.local
pnpm pipeline
# → artifacts/stocklana-pipeline-report.json
```

Execute gates (paid / signing) stay off unless you deliberately set them:

- ClawPump paid path: `CLAWPUMP_EXECUTE=1` **and** `--execute --confirm` (script still does not auto-pay; preflight only by default)
- DBC: `DBC_EXECUTE=1` + optional `SOLANA_PRIVATE_KEY` only logs that signing would be available — dry-run script still refuses mainnet txs

Live status (no secrets): `GET /api/pipeline/stocklana`

## Routes

- `/` — dual-track landing + featured CLAWRENA
- `/studio` — DBC equity config builder + live JSON
- `/studio/presets` — named presets + checked-in configs
- `/launch/clawpump` — agent + stock quote + fee bps + confirm gate
- `/launch/dbc` — DBC pool create UX (dry-run default, wallet connect)
- `/monitor` · `/monitor/[pool]` — progress UI (SDK/RPC stubs OK)
- `/agents` — ClawPump agents (CLAWRENA featured)
- `/docs` — Stocklana checklist + links

### API (server)

- `GET /api/clawpump/agents`
- `GET /api/clawpump/agents/[id]`
- `GET /api/clawpump/pump-pairs`
- `POST /api/clawpump/launch` — proxies to ClawPump; requires `confirm: true` for paid; key never sent to browser
- `GET /api/health`
- `GET /api/pipeline/stocklana` — dual-track automation status (no secrets)

## ClawPump stock-pair launch

1. Set `CLAWPUMP_API_KEY` in `.env.local`
2. Open `/launch/clawpump` — default agent CLAWRENAi
3. Pick TSLA/NVDA/AAPL from pump-pairs
4. Keep dry-run on to preview payload
5. For paid launch: uncheck dry-run + check confirm → server sends `confirm: true` path only when body includes `confirm: true` and `dryRun` is false

Custom pairs cannot use metaplexGenesis (ClawPump constraint).

## DBC config deploy

1. Tune in `/studio` or start from `configs/equity-tsla.dbc.json`
2. Verify Token Badge for quote mint (`deriveTokenBadgeAddress` / `client.state.getTokenBadge`)
3. Fill feeClaimer / leftoverReceiver / creator before mainnet
4. `/launch/dbc` dry-run builds SDK-aware stubs; wire wallet signing for live submit
5. Prefer [meteora-invent](https://github.com/MeteoraAg/meteora-invent) CLI for ops when needed

Mainnet needs a funded wallet **and** stock quote inventory.

## Security

- `CLAWPUMP_API_KEY` only in server route handlers via `process.env`
- Paid launch gated on explicit `confirm: true`
- No keys in repo, client bundles, or README

## Stocklana submission checklist

See in-app `/docs` or:

1. Dual-track demo URL + this README
2. Equity DBC presets checked in
3. ClawPump stock-pair flow with confirm gate
4. Feature CLAWRENA; launch path CLAWRENAi
5. Token Badge + $750 + DAMM v2 documented
6. `pnpm build` green; no secrets in git

## Roadmap (out of scope v1)

Full compliance/KYC, order books, borrowing against stocks, PreStocks-only track, mobile apps.
