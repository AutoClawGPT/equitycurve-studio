# EquityCurve Studio

**Stocklana dual-track product** — issuer + agent console for:

1. **Best Use of Meteora DBC ($5k)** — equity-tuned Dynamic Bonding Curve configs for tokenized stock quotes (not memecoins), with Studio builder, presets, dry-run pool create UX, and monitor views.
2. **CLAWRENA stock-paired liquidity ($5k pool)** — **CLAWRENA** is the launched ClawPump token. Stock track = create/monitor **Meteora** liquidity for CLAWRENA quoted in a stock mint (TSLA/NVDA/…) — **not** launching a new token on another agent.

Working code beats slides. ClawPump allows **one token per agent**; CLAWRENA already has a mint, so we do **not** call `/launch` for a second mint.

## Dual-track pitch

| Track | What ships | Primary demo path |
| --- | --- | --- |
| Meteora DBC | `configs/equity-*.dbc.json`, `/studio`, `/launch/dbc`, `/monitor` | TSLA/NVDA/AAPL quote · DAMM v2 · fee scheduler · Token Badge UX · ~$750 migration |
| CLAWRENA | `/launch/clawpump`, `/agents`, server proxy API | **CLAWRENA only** — mint `7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene` · Meteora CLAWRENA×stock pairing plan |

### Why equity-like vs meme curve

Memecoins use steep early curves and sniper-friendly short discovery. Equity-like assets need slower multi-segment / mid-price discovery, decaying anti-snipe fees via **fee scheduler (not RateLimiter)**, graduation sized to real USD liquidity in the stock quote (~$750+), and ≥10% LP permanently locked on **DAMM v2** migration.

### Live facts (not secrets)

- **ONLY primary token/agent:** CLAWRENA · mint `7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene` · [clawpump.tech token page](https://clawpump.tech/tokens/7pkqvfHe6WREhvZ1ergfXtz3F6MQfXCfcAZiumCt6Ene) · agent `c117ac54-5e58-45a7-bbc1-49947f63ae95` · wallet `7mxJGKLmznGDx1pUMXxgQzfJxZfjRZdTDNK9q245C1e2` · pump.fun CLAWRENA/SOL
- **Stock track:** Meteora pool design CLAWRENA quoted in TSLA/NVDA/AAPL — not a second ClawPump mint; not another agent
- Other agents may appear in API inventory only; they are **not** the Stocklana primary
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
| `CLAWPUMP_EXECUTE` | scripts | reserved; script still skips `/launch` for CLAWRENA (already minted) |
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
pnpm pipeline:clawpump # CLAWRENA status + Meteora stock-pair plan dry-run
pnpm pipeline:dbc     # Meteora DBC equity config + SDK dry-run
```

## Automated Pipeline

Honest **CLAWRENA / ClawPump vs DBC** split:

| Track | What the pipeline does | What it does *not* do |
| --- | --- | --- |
| **CLAWRENA / ClawPump** | `scripts/clawpump-stock-launch.mjs` — `GET agents/{CLAWRENA}`, `GET pump-pairs`, dry-run Meteora CLAWRENA×stock pairing plan | Does **not** POST `/launch` for a second mint. Does **not** invent ClawPump DBC-create endpoints. |
| **Meteora DBC** | `scripts/dbc-equity-dry-run.mjs` — validate `configs/equity-*.dbc.json`, construct `DynamicBondingCurveClient` against RPC | Does **not** send mainnet txs (no private key required). Stock quotes need Token Badge + ~$750 migration hint. |

Run the full dry-run chain (validate → CLAWRENA status/plan → DBC) and write a report:

```bash
# requires CLAWPUMP_API_KEY in .env.local
pnpm pipeline
# → artifacts/stocklana-pipeline-report.json
```

Live status (no secrets): `GET /api/pipeline/stocklana`

## Routes

- `/` — dual-track landing + primary CLAWRENA
- `/studio` — DBC equity config builder + live JSON
- `/studio/presets` — named presets + checked-in configs
- `/launch/clawpump` — CLAWRENA mint + stock quote picker → Meteora pairing plan (paid new launch hidden for tokenized agents)
- `/launch/dbc` — DBC pool create UX (dry-run default, wallet connect)
- `/monitor` · `/monitor/[pool]` — progress UI (SDK/RPC stubs OK)
- `/agents` — CLAWRENA featured; others inventory only
- `/docs` — Stocklana checklist + links

### API (server)

- `GET /api/clawpump/agents`
- `GET /api/clawpump/agents/[id]`
- `GET /api/clawpump/pump-pairs`
- `POST /api/clawpump/launch` — still proxied for completeness; UI disables paid launch for agents that already have tokens (esp. CLAWRENA)
- `GET /api/health`
- `GET /api/pipeline/stocklana` — dual-track automation status (no secrets)

## CLAWRENA stock-pair plan

1. Set `CLAWPUMP_API_KEY` in `.env.local`
2. Open `/launch/clawpump` — defaults to CLAWRENA (already minted)
3. Pick TSLA/NVDA/AAPL for the **Meteora** pairing plan
4. Use `/studio` equity presets with that quote mint
5. Do **not** expect a second ClawPump mint on this agent

## DBC config deploy

1. Tune in `/studio` or start from `configs/equity-tsla.dbc.json`
2. Verify Token Badge for quote mint (`deriveTokenBadgeAddress` / `client.state.getTokenBadge`)
3. Fill feeClaimer / leftoverReceiver / creator before mainnet
4. `/launch/dbc` dry-run builds SDK-aware stubs; wire wallet signing for live submit
5. Prefer [meteora-invent](https://github.com/MeteoraAg/meteora-invent) CLI for ops when needed

Mainnet needs a funded wallet **and** stock quote inventory.

## Security

- `CLAWPUMP_API_KEY` only in server route handlers via `process.env`
- Paid launch gated on explicit `confirm: true` (and UI-hidden for already-tokenized CLAWRENA)
- No keys in repo, client bundles, or README

## Stocklana submission checklist

See in-app `/docs` or:

1. Dual-track demo URL + this README
2. Equity DBC presets checked in
3. CLAWRENA primary; Meteora stock-pair plan (no second mint)
4. Token Badge + $750 + DAMM v2 documented
5. `pnpm build` green; no secrets in git

## Roadmap (out of scope v1)

Full compliance/KYC, order books, borrowing against stocks, PreStocks-only track, mobile apps.
