"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import {
  FEE_BPS_DEFAULT,
  FEE_BPS_MAX,
  FEE_BPS_MIN,
  FEATURED_TOKENIZED_AGENT,
  PRIMARY_LAUNCH_AGENT_ID,
  STOCK_QUOTES,
} from "@/lib/constants";
import { shortenAddress } from "@/lib/utils";
import type { ClawPumpAgent, PumpPair } from "@/lib/clawpump";

type AgentRow = ClawPumpAgent & { source?: string };

export default function ClawPumpLaunchPage() {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [pairs, setPairs] = useState<PumpPair[]>([]);
  const [agentId, setAgentId] = useState<string>(PRIMARY_LAUNCH_AGENT_ID);
  const [quoteMint, setQuoteMint] = useState<string>(STOCK_QUOTES.TSLA.mint);
  const [feeBps, setFeeBps] = useState(FEE_BPS_DEFAULT);
  const [confirm, setConfirm] = useState(false);
  const [dryRun, setDryRun] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<string>("");

  useEffect(() => {
    async function load() {
      try {
        const [aRes, pRes] = await Promise.all([
          fetch("/api/clawpump/agents"),
          fetch("/api/clawpump/pump-pairs"),
        ]);
        const aJson = await aRes.json();
        const pJson = await pRes.json();
        const agentList: AgentRow[] = aJson.agents || aJson.data || [];
        setAgents(agentList);
        setMeta(
          [
            aJson.fallback ? "agents: fallback" : "agents: live",
            pJson.fallback ? "pairs: fallback" : "pairs: live",
          ].join(" · ")
        );
        const pairList: PumpPair[] = pJson.pairs || pJson.data || [];
        setPairs(pairList.length ? pairList : Object.values(STOCK_QUOTES));
        if (agentList.length && !agentList.find((a) => a.id === agentId)) {
          const preferred =
            agentList.find((a) => a.id === PRIMARY_LAUNCH_AGENT_ID) ||
            agentList[0];
          if (preferred?.id) setAgentId(preferred.id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    }
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const payload = useMemo(
    () => ({
      agentId,
      pumpQuoteMint: quoteMint,
      pumpCreatorFeeBps: feeBps,
      confirm: !dryRun && confirm,
      dryRun,
    }),
    [agentId, quoteMint, feeBps, confirm, dryRun]
  );

  const selectedAgent = agents.find((a) => a.id === agentId);

  async function onLaunch() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      if (!dryRun && !confirm) {
        throw new Error("Set confirm checkbox for paid launch (confirm: true).");
      }
      const res = await fetch("/api/clawpump/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          confirm: !dryRun && confirm,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || json.message || `HTTP ${res.status}`);
      }
      setResult(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge className="mb-2 bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
          ClawPump stock-paired launch
        </Badge>
        <h1 className="text-3xl font-bold text-zinc-50">Launch · ClawPump</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Default agent <strong className="text-zinc-200">CLAWRENAi</strong> for
          a <em>new</em> stock-paired token. Featured live tokenized agent{" "}
          <Link href="/agents" className="text-amber-400 hover:underline">
            {FEATURED_TOKENIZED_AGENT.name}
          </Link>{" "}
          already has mint{" "}
          <code className="text-zinc-300">
            {shortenAddress(FEATURED_TOKENIZED_AGENT.tokenAddress)}
          </code>{" "}
          (SOL pair) — do not re-launch it here.
        </p>
        {meta && <p className="mt-2 text-xs text-zinc-600">{meta}</p>}
      </div>

      <Alert variant="info">
        Dry-run is on by default. Paid mainnet launch requires unchecking dry-run
        and checking <strong>confirm: true</strong>. API key never leaves the
        server.
      </Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Launch parameters</CardTitle>
            <CardDescription>Fee bps {FEE_BPS_MIN}–{FEE_BPS_MAX}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Agent</Label>
              <Select value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                {agents.length === 0 && (
                  <option value={PRIMARY_LAUNCH_AGENT_ID}>CLAWRENAi (default)</option>
                )}
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name || a.displayName || a.id}
                    {a.tokenAddress ? " · has token" : " · no token"}
                    {a.id === PRIMARY_LAUNCH_AGENT_ID ? " · recommended" : ""}
                  </option>
                ))}
              </Select>
              {selectedAgent?.tokenAddress && (
                <p className="text-xs text-amber-400">
                  This agent already has token {shortenAddress(String(selectedAgent.tokenAddress))}.
                  Prefer CLAWRENAi for a new stock-pair launch.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Stock quote (pumpQuoteMint)</Label>
              <Select
                value={quoteMint}
                onChange={(e) => setQuoteMint(e.target.value)}
              >
                {pairs.map((p) => {
                  const mint = String(p.mint || p.address || "");
                  const sym = String(p.symbol || mint.slice(0, 6));
                  return (
                    <option key={mint} value={mint}>
                      {sym} — {mint.slice(0, 8)}…
                    </option>
                  );
                })}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Creator fee (bps)</Label>
              <Input
                type="number"
                min={FEE_BPS_MIN}
                max={FEE_BPS_MAX}
                value={feeBps}
                onChange={(e) => setFeeBps(Number(e.target.value))}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="dry"
                type="checkbox"
                checked={dryRun}
                onChange={(e) => {
                  setDryRun(e.target.checked);
                  if (e.target.checked) setConfirm(false);
                }}
                className="h-4 w-4 accent-emerald-500"
              />
              <Label htmlFor="dry" className="normal-case tracking-normal">
                Dry-run (no paid launch)
              </Label>
            </div>

            {!dryRun && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
                <input
                  id="confirm"
                  type="checkbox"
                  checked={confirm}
                  onChange={(e) => setConfirm(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-rose-500"
                />
                <Label htmlFor="confirm" className="normal-case tracking-normal text-rose-200">
                  I confirm a paid mainnet ClawPump launch (sends confirm: true to the
                  server proxy).
                </Label>
              </div>
            )}

            <Button
              onClick={onLaunch}
              disabled={loading || (!dryRun && !confirm)}
              variant={!dryRun ? "danger" : "default"}
            >
              {loading ? "Working…" : dryRun ? "Preview / dry-run" : "Launch (paid)"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payload preview</CardTitle>
            <CardDescription>POST /api/clawpump/launch</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="overflow-auto rounded-xl border border-zinc-800 bg-black/50 p-4 text-[11px] text-cyan-300/90">
              {JSON.stringify(payload, null, 2)}
            </pre>
            {error && <Alert variant="danger">{error}</Alert>}
            {result != null && (
              <pre className="max-h-80 overflow-auto rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-[11px] text-emerald-200">
                {JSON.stringify(result, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
