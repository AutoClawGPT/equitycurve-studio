"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { TokenBadgeBanner } from "@/components/token-badge-banner";
import { STOCK_QUOTES, MIGRATION_USD_HINT, DBC_PROGRAM_ID } from "@/lib/constants";
import {
  EQUITY_CONFIGS,
  configToForm,
  formToConfig,
  type StudioFormState,
} from "@/lib/presets";

export default function StudioPage() {
  const [form, setForm] = useState<StudioFormState>(() =>
    configToForm(EQUITY_CONFIGS.TSLA)
  );

  const config = useMemo(() => formToConfig(form), [form]);
  const lockedPct =
    form.partnerPermanentLockedLiquidityPercentage +
    form.creatorPermanentLockedLiquidityPercentage;
  const distTotal =
    form.partnerLiquidityPercentage +
    form.creatorLiquidityPercentage +
    form.partnerPermanentLockedLiquidityPercentage +
    form.creatorPermanentLockedLiquidityPercentage;

  function set<K extends keyof StudioFormState>(key: K, value: StudioFormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function loadSymbol(sym: keyof typeof EQUITY_CONFIGS) {
    setForm(configToForm(EQUITY_CONFIGS[sym]));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="success" className="mb-2">
            DBC equity config builder
          </Badge>
          <h1 className="text-3xl font-bold text-zinc-50">Studio</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">
            Tune equity-like DBC params. Live JSON preview matches{" "}
            <code>configs/equity-*.dbc.json</code>. DAMM v2 only · fee scheduler ·
            no RateLimiter · migration ~${MIGRATION_USD_HINT} USD.
          </p>
        </div>
        <Link href="/studio/presets">
          <Button variant="outline">Browse presets</Button>
        </Link>
      </div>

      <TokenBadgeBanner required={form.requiresTokenBadge} present={null} />

      {(lockedPct < 10 || distTotal !== 100 || form.migrationOption !== 1) && (
        <Alert variant="warn">
          {form.migrationOption !== 1 && (
            <p>migrationOption must be 1 (DAMM v2) for new configs.</p>
          )}
          {lockedPct < 10 && (
            <p>Permanent LP lock is {lockedPct}% — DAMM v2 needs ≥10%.</p>
          )}
          {distTotal !== 100 && (
            <p>Liquidity distribution totals {distTotal}% (should be 100%).</p>
          )}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Parameters</CardTitle>
            <CardDescription>
              Program {DBC_PROGRAM_ID.slice(0, 12)}…
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(EQUITY_CONFIGS) as Array<keyof typeof EQUITY_CONFIGS>).map(
                (sym) => (
                  <Button
                    key={sym}
                    size="sm"
                    variant={form.quoteSymbol === sym ? "default" : "secondary"}
                    onClick={() => loadSymbol(sym)}
                  >
                    Load {sym}
                  </Button>
                )
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Quote symbol</Label>
                <Select
                  value={form.quoteSymbol}
                  onChange={(e) => {
                    const sym = e.target.value as keyof typeof STOCK_QUOTES;
                    const q = STOCK_QUOTES[sym];
                    if (q) {
                      set("quoteSymbol", q.symbol);
                      set("quoteMint", q.mint);
                      set("tokenQuoteDecimal", q.decimals);
                      set("requiresTokenBadge", true);
                    }
                  }}
                >
                  {Object.values(STOCK_QUOTES).map((q) => (
                    <option key={q.mint} value={q.symbol}>
                      {q.symbol} — {q.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Quote mint</Label>
                <Input
                  value={form.quoteMint}
                  onChange={(e) => set("quoteMint", e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label>buildCurveMode</Label>
                <Select
                  value={String(form.buildCurveMode)}
                  onChange={(e) => set("buildCurveMode", Number(e.target.value))}
                >
                  <option value="2">2 — mid-price / multi-segment</option>
                  <option value="4">4 — gradual discovery</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>migrationOption (DAMM v2 = 1)</Label>
                <Select
                  value={String(form.migrationOption)}
                  onChange={(e) => set("migrationOption", Number(e.target.value))}
                >
                  <option value="1">1 — DAMM v2</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Initial market cap</Label>
                <Input
                  type="number"
                  value={form.initialMarketCap}
                  onChange={(e) => set("initialMarketCap", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Migration market cap</Label>
                <Input
                  type="number"
                  value={form.migrationMarketCap}
                  onChange={(e) =>
                    set("migrationMarketCap", Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Starting fee bps</Label>
                <Input
                  type="number"
                  value={form.startingFeeBps}
                  onChange={(e) => set("startingFeeBps", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Ending fee bps</Label>
                <Input
                  type="number"
                  value={form.endingFeeBps}
                  onChange={(e) => set("endingFeeBps", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Fee periods</Label>
                <Input
                  type="number"
                  value={form.numberOfPeriod}
                  onChange={(e) => set("numberOfPeriod", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Fee duration (sec)</Label>
                <Input
                  type="number"
                  value={form.totalDuration}
                  onChange={(e) => set("totalDuration", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>% supply on migration</Label>
                <Input
                  type="number"
                  value={form.percentageSupplyOnMigration}
                  onChange={(e) =>
                    set("percentageSupplyOnMigration", Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Creator trading fee %</Label>
                <Input
                  type="number"
                  value={form.creatorTradingFeePercentage}
                  onChange={(e) =>
                    set("creatorTradingFeePercentage", Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Partner LP %</Label>
                <Input
                  type="number"
                  value={form.partnerLiquidityPercentage}
                  onChange={(e) =>
                    set("partnerLiquidityPercentage", Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Creator LP %</Label>
                <Input
                  type="number"
                  value={form.creatorLiquidityPercentage}
                  onChange={(e) =>
                    set("creatorLiquidityPercentage", Number(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Partner permanent lock %</Label>
                <Input
                  type="number"
                  value={form.partnerPermanentLockedLiquidityPercentage}
                  onChange={(e) =>
                    set(
                      "partnerPermanentLockedLiquidityPercentage",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Creator permanent lock %</Label>
                <Input
                  type="number"
                  value={form.creatorPermanentLockedLiquidityPercentage}
                  onChange={(e) =>
                    set(
                      "creatorPermanentLockedLiquidityPercentage",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Migration USD hint</Label>
                <Input
                  type="number"
                  value={form.migrationQuoteThresholdUsdHint}
                  onChange={(e) =>
                    set(
                      "migrationQuoteThresholdUsdHint",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  id="dynfee"
                  type="checkbox"
                  checked={form.dynamicFeeEnabled}
                  onChange={(e) => set("dynamicFeeEnabled", e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <Label htmlFor="dynfee" className="normal-case tracking-normal">
                  Dynamic fee enabled
                </Label>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  id="badge"
                  type="checkbox"
                  checked={form.requiresTokenBadge}
                  onChange={(e) => set("requiresTokenBadge", e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <Label htmlFor="badge" className="normal-case tracking-normal">
                  Requires Token Badge
                </Label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/launch/dbc">
                <Button>Continue to DBC launch</Button>
              </Link>
              <Button
                variant="secondary"
                onClick={() => {
                  void navigator.clipboard.writeText(
                    JSON.stringify(config, null, 2)
                  );
                }}
              >
                Copy JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Live JSON preview</CardTitle>
            <CardDescription>
              Equity-tuned · quote {form.quoteSymbol} · lock {lockedPct}%
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="max-h-[640px] overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] leading-relaxed text-emerald-300/90">
              {JSON.stringify(config, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
