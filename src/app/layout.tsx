import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppWalletProvider } from "@/components/wallet-provider";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EquityCurve Studio | Stocklana Dual-Track",
  description:
    "Issuer + agent console for equity-tuned Meteora DBC pools quoted in tokenized stocks, with ClawPump stock-paired agent launches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex min-h-screen flex-col bg-background text-foreground`}
      >
        <AppWalletProvider>
          <Nav />
          <main className="flex-1 bg-grid relative">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="glow-orb absolute -top-32 left-1/4 h-96 w-96 opacity-40" />
              <div className="glow-orb absolute top-1/3 right-0 h-72 w-72 opacity-20" />
            </div>
            <div className="relative mx-auto max-w-7xl px-4 py-8">{children}</div>
          </main>
          <Footer />
        </AppWalletProvider>
      </body>
    </html>
  );
}
