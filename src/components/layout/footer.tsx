import { LINKS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-900 bg-zinc-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          EquityCurve Studio — Meteora DBC + ClawPump stock-paired agent launches for Stocklana.
        </p>
        <div className="flex flex-wrap gap-3">
          <a className="hover:text-emerald-400" href={LINKS.meteoraDbc} target="_blank" rel="noreferrer">
            Meteora DBC
          </a>
          <a className="hover:text-emerald-400" href={LINKS.clawpumpDevs} target="_blank" rel="noreferrer">
            ClawPump API
          </a>
          <a className="hover:text-emerald-400" href="/docs">
            Submission checklist
          </a>
        </div>
      </div>
    </footer>
  );
}
