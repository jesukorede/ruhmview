import type { Metadata } from "next";
import { Poppins, Inter, Orbitron } from "next/font/google";
import WalletProvider from "@/lib/wallet";
import ConnectButton from "@/components/ConnectButton";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Ruhmview — Animeverse onchain",
  description: "Watch. Collect. Create. Own your fandom.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${inter.variable} ${orbitron.variable} antialiased bg-gradient-neon text-foreground`}>
        <WalletProvider>
          <nav className="sticky top-0 z-50 backdrop-blur bg-black/40 border-b border-white/10">
            <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
              <a href="/" className="font-display text-xl tracking-widest text-neon-pink">Ruhmview</a>
              <div className="flex items-center gap-4">
                <a href="/home" className="hover:text-neon-pink">Home</a>
                <a href="/gallery" className="hover:text-neon-pink">INFT Gallery</a>
                <a href="/watchroom" className="hover:text-neon-pink">Watchroom</a>
                <a href="/studio" className="hover:text-neon-pink">Creator Studio</a>
                <a href="/marketplace" className="hover:text-neon-pink">Marketplace</a>
                <a href="/community" className="hover:text-neon-pink">Community</a>
                <ConnectButton />
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </WalletProvider>
      </body>
    </html>
  );
}
