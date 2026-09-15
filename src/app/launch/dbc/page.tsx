"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { TokenBadgeBanner } from "@/components/token-badge-banner";
import { DBC_PROGRAM_ID } from "@/lib/constants";
import { EQUITY_CONFIGS } from "@/lib/presets";
import { buildDbcPoolCreateStub } from "@/lib/dbc";
import { explorerUrl, shortenAddress } from "@/lib/utils";

export default function DbcLaunchPage() {
  const { publicKey, connected } = useWallet();
  const [symbol, setSymbol] = useState<keyof typeof EQUITY_CONFIGS>("TSLA");
  const [baseLabel, setBaseLabel] = useState("AGENT");
  const [dryRun, setDryRun] = useState(true);
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof buildDbcPoolCreateStub>
  > | null>(null);
  const [loading, setLoading] = useState(false);

  const config = EQUITY_CONFIGS[symbol];
  const creator = publicKey?.toBase58() || "WALLET_NOT_CONNECTED";

  const preview = useMemo(
    () => ({
      programId: DBC_PROGRAM_ID,
      quote: config.quoteSymbol,
      quoteMint: config.quoteMint,
      baseLabel,
      creator,
      dryRun,
      requiresTokenBadge: config.dbcConfig.requiresTokenBadge,
      migrationOption: config.dbcConfig.migration.migrationOption,
    }),
    [config, baseLabel, creator, dryRun]
  );

  async function build() {
    setLoading(true);
    try {
      const stub = await buildDbcPoolCreateStub({
        config,
        baseMintLabel: baseLabel,
        creator,
        dryRun,
      });
      setResult(stub);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="success" className="mb-2">
            Meteora DBC pool create
          </Badge>
          <h1 className="text-3xl font-bold text-zinc-50">Launch · DBC</h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">
            Dry-run default. Real SDK import + transaction builder stubs.
            Connect wallet to prepare signing; full submit needs funded wallet,
            stock quote inventory, and Token Badge.
          </p>
        </div>
        <WalletMultiButton />
      </div>

      <TokenBadgeBanner required={config.dbcConfig.requiresTokenBadge} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pool create UX</CardTitle>
            <CardDescription>
              {connected
                ? `Connected ${shortenAddress(creator)}`
                : "Wallet disconnected — dry-run still works"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Equity preset quote</Label>
              <Select
                value={symbol}
                onChange={(e) =>
                  setSymbol(e.target.value as keyof typeof EQUITY_CONFIGS)
                }
              >
                {Object.keys(EQUITY_CONFIGS).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Base token label</Label>
              <Input
                value={baseLabel}
                onChange={(e) => setBaseLabel(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="drydbc"
                type="checkbox"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
              <Label htmlFor="drydbc" className="normal-case tracking-normal">
                Dry-run (recommended)
              </Label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={build} disabled={loading}>
                {loading ? "Building…" : "Build create stub"}
              </Button>
              <Link href="/studio">
                <Button variant="outline">Edit in Studio</Button>
              </Link>
              <Link href="/monitor">
                <Button variant="secondary">Monitor</Button>
              </Link>
            </div>
            {!dryRun && (
              <Alert variant="warn">
                STUB: Turning off dry-run does not yet submit on-chain txs. Wire
                wallet.signTransaction after createConfig/createPool builders
                return real VersionedTransactions.
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Intent preview</CardTitle>
            <CardDescription>
              Explorer:{" "}
              <a
                className="text-emerald-400 hover:underline"
                href={explorerUrl(DBC_PROGRAM_ID)}
                target="_blank"
                rel="noreferrer"
              >
                DBC program
              </a>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] text-emerald-300/90">
              {JSON.stringify(preview, null, 2)}
            </pre>
            {result && (
              <div className="space-y-3">
                {result.warnings.map((w) => (
                  <Alert key={w} variant="warn">
                    {w}
                  </Alert>
                ))}
                <ol className="space-y-2 text-sm text-zinc-300">
                  {result.steps.map((s) => (
                    <li
                      key={s.step}
                      className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{s.step}</span>
                        <Badge variant={s.status === "ready" ? "success" : "outline"}>
                          {s.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">{s.detail}</p>
                    </li>
                  ))}
                </ol>
                <pre className="max-h-64 overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] text-zinc-400">
                  {JSON.stringify(result.payloadPreview, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
