"use client";
import { useState } from "react";
import { postMint } from "@/lib/api";

export default function CreatorStudioPage() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const submit = async () => {
    setStatus("Minting...");
    try {
      const res = await postMint({ title, price });
      setStatus(`Minted: ${res.id}`);
    } catch (e) {
      setStatus("Mint failed (stub)");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h2 className="font-display text-3xl">Creator Studio</h2>
      <p className="mt-2 text-white/70">Upload scenes, mint INFTs, and link to Somnia ID.</p>
      <div className="mt-6 space-y-3">
        <input className="w-full rounded-md bg-black/40 border border-white/10 px-3 py-2" placeholder="Scene title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="w-full rounded-md bg-black/40 border border-white/10 px-3 py-2" placeholder="Price (SOM)" value={price} onChange={(e) => setPrice(e.target.value)} />
        <button onClick={submit} className="btn-neon">Mint INFT</button>
        {status && <p className="text-sm text-white/70">{status}</p>}
      </div>
    </div>
  );
}