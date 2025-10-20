"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-24 pb-16 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-display text-4xl sm:text-6xl md:text-7xl tracking-wide"
        >
          Watch. Collect. Create. <span className="text-neon-pink">Own your fandom.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mt-6 text-lg max-w-2xl mx-auto text-white/80"
        >
          Ruhmview is the onchain animeverse for the Somnia ecosystem. Watch together,
          collect INFTs, and build communities that own the story.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-10 flex items-center justify-center gap-4"
        >
          <Link href="/home" className="btn-neon">Enter Ruhmverse</Link>
          <Link href="/gallery" className="rounded-full px-6 py-3 border border-white/20 hover:bg-white/10">Explore INFTs</Link>
        </motion.div>
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-neon" />
    </section>
  );
}