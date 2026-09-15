import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length < chars * 2 + 2) return address;
  return `${address.slice(0, chars)}…${address.slice(-chars)}`;
}

export function explorerUrl(
  address: string,
  type: "address" | "tx" | "account" = "address",
  cluster = process.env.NEXT_PUBLIC_CLUSTER || "mainnet-beta"
): string {
  const clusterParam =
    cluster === "mainnet-beta" ? "" : `?cluster=${cluster}`;
  const path = type === "tx" ? "tx" : "address";
  return `https://explorer.solana.com/${path}/${address}${clusterParam}`;
}
