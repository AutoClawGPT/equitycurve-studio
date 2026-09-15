# EquityCurve Studio — BUILD_SPEC

## Featured live Meteora DBC (ONLY)

| Field | Value |
| --- | --- |
| Symbol | **HWEEN** (Halloween Ai Agents) |
| Mint | `2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A` |
| Token page | https://clawpump.tech/tokens/2PbF5H67CWNwqLz67Nsqd9puP8qFkqJF5xaiobCkau6A |
| Agent id | `bcd2f8a1-5336-4dea-a29a-459591b058e7` |
| Agent name | Halloween Ai Agents |
| Wallet | `6e1sNJe58xFUAk8QaevmPGxV4iN5dcGhkmEZSoFNnFFU` |
| DBC pool | `DtWYmvqE6G3ybKYCWbQTk9Nb9tcGjATuKUBpsBC33JoM` |
| Pair | **HWEEN / SOL** (WSOL/native SOL quote — intentional) |
| DBC program | `dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN` |

CLAWRENA (`7pkqvf…`) remains in `CLAWPUMP_AGENTS` / inventory with `featured: false` — **not** the submission featured path.

## Constants

- `FEATURED_TOKENIZED_AGENT` → HWEEN with all fields above
- `PRIMARY_LAUNCH_AGENT_ID` → HWEEN agent id
- Exports: `HWEEN_MINT`, `HWEEN_DBC_POOL`, `FEATURED_DBC_POOL` (optional `NEXT_PUBLIC_FEATURED_POOL` override)

## Monitor / SDK

- `readPoolMonitor` uses `DynamicBondingCurveClient` from `@meteora-ag/dynamic-bonding-curve-sdk`
- Source `"on-chain"` when pool decodes; SOL quote → `quoteSymbol: "SOL"`, `tokenBadgeRequired: false`
- **Never** return fake TSLA stub numbers when the HWEEN pool address is requested
- Graceful empty SOL-branded fallback only if account missing / RPC fails

## Launch policy

- `POST /api/clawpump/launch` and `scripts/clawpump-stock-launch.mjs` refuse paid re-launch for HWEEN
- Dry-run / status only — no paid launches, no on-chain writes from this app

## Honesty

- No API keys or private keys in code
- Honest SOL pair note everywhere featured UI/docs mention the pool
- Equity stock-quote track remains separate (TSLA/NVDA/AAPL presets)
