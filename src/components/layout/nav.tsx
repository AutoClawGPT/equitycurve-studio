"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { cn } from "@/lib/utils";
import { Activity, Bot, BookOpen, LineChart, Rocket, Sparkles } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/studio", label: "Studio", icon: LineChart },
  { href: "/studio/presets", label: "Presets", icon: BookOpen },
  { href: "/launch/clawpump", label: "ClawPump", icon: Rocket },
  { href: "/launch/dbc", label: "DBC Launch", icon: Rocket },
  { href: "/monitor", label: "Monitor", icon: Activity },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/docs", label: "Docs", icon: BookOpen },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-black font-bold text-sm">
            EC
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-zinc-50">EquityCurve Studio</div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">
              Stocklana dual-track
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 overflow-x-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="wallet-adapter-button-trigger-wrap">
          <WalletMultiButton />
        </div>
      </div>

      <div className="flex lg:hidden gap-1 overflow-x-auto px-4 pb-3">
        {links.map(({ href, label }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1 text-xs",
                active
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-zinc-900 text-zinc-400"
              )}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
