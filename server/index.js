import Fastify from "fastify";
import cors from "@fastify/cors";
import { Server } from "socket.io";
import { pool, initDb } from "./db.js";
const app = Fastify({ logger: false });
await app.register(cors, { origin: "*" });
await initDb();

// In-memory data (stub)
const feed = [
  { id: "drop-1", title: "Neon Shogun — Episode 1", artist: "Aiko", tags: ["cyberpunk", "action"] },
  { id: "drop-2", title: "Synth Sakura — Motion Comic", artist: "Kaze", tags: ["romance", "slice"] },
  { id: "event-1", title: "Community Watch Party — Friday", artist: "Ruhmview", tags: ["event"] },
];

const collections = [
  { id: "inft-1", title: "Neon Blade Scene", description: "Key frame from Episode 1", owner: "0xabc...123", price: 10 },
  { id: "inft-2", title: "Sakura Synth Keyart", description: "Animated poster", owner: "0xdef...456", price: 8 },
  { id: "inft-3", title: "Ruhm Logo", description: "Community badge", owner: null, price: 2 },
];

const trades = [];

// Routes
app.get("/api/feed", async (req, reply) => {
  return feed;
});

app.get("/api/collections", async (req, reply) => {
  return collections;
});

app.post("/api/mint", async (req, reply) => {
  // Asset minting stub for demo; integrate real protocol later
  const { title, price } = req.body || {};
  const id = `mint-${Math.random().toString(36).slice(2, 8)}`;
  collections.push({ id, title: title || "Untitled", description: "Minted via stub", owner: null, price: Number(price) || 0 });
  return { id };
});

app.post("/api/trade", async (req, reply) => {
  const { id, action, address } = req.body || {};
  const item = collections.find((c) => c.id === id);
  if (!item) return reply.code(404).send({ error: "not_found" });
  if (action === "buy" || action === "collect") {
    item.owner = address || item.owner || "0xbuyer...000";
    trades.push({ id, action, address: item.owner, ts: Date.now() });
    try {
      await pool.query(
        "INSERT INTO trades(content_id, action, address, ts) VALUES ($1, $2, $3, $4)",
        [id, action, item.owner, Date.now()]
      );
    } catch (e) {
      app.log?.warn?.({ e }, "db insert trade failed");
    }
  }
  return { id, action };
});

app.post("/api/recommendations", async (req, reply) => {
  // Tiny recommendation: score tags by likes input
  const { likes } = req.body || { likes: {} };
  const sorted = [...feed].sort((a, b) => (score(b, likes) - score(a, likes)));
  return sorted.slice(0, 5);
});

function score(item, likes) {
  const t = item.tags || [];
  return t.reduce((acc, tag) => acc + (likes[tag] || 0), 0);
}

// Wallet & assets (stubs)
app.get("/api/wallet", async (req, reply) => {
  const address = req.query.address || "0xviewer...000";
  const assets = collections.filter((c) => c.owner === address);
  const balance = 100 - assets.reduce((acc, a) => acc + (a.price || 0), 0);
  return { address, balance, assets };
});

app.get("/api/assets", async (req, reply) => {
  const address = req.query.address || "0xviewer...000";
  const assets = collections.filter((c) => c.owner === address);
  return { address, assets };
});

// Socket.IO
const io = new Server(app.server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  socket.data.user = `user-${Math.random().toString(36).slice(2, 6)}`;
  socket.on("join", ({ room }) => { socket.join(room); });
  socket.on("leave", ({ room }) => { socket.leave(room); });
  socket.on("chat", ({ room, text }) => {
    const msg = { id: `${Date.now()}-${Math.random()}`, user: socket.data.user, text, ts: Date.now() };
    io.to(room).emit("chat", msg);
  });
});

// Bridge endpoint → forwards to Concierge Agent (Agentverse/local) or stubs a reply
app.post("/api/agent/concierge", async (req, reply) => {
  const { text, room, address } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    return reply.code(400).send({ error: "missing_text" });
  }
  const agentAddress =
    address ||
    process.env.CONCIERGE_AGENT_ADDRESS ||
    "agent1qfmwr4wdlq2nr358v2ss7wn0vc0z79yxvym4r8ehfndqmfdfgnj55mha5ns";

  let responseText = `Concierge: got '${text.trim()}'. Try 'recommend cyberpunk anime'.`;
  const endpoint = process.env.CONCIERGE_AGENT_HTTP_ENDPOINT;
  if (endpoint) {
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: { type: "text", text: text.trim() } }),
      });
      if (r.ok) {
        const payload = await r.json().catch(() => null);
        if (payload && typeof payload.reply === "string") {
          responseText = payload.reply;
        }
      }
    } catch (err) {
      app.log?.warn?.({ err }, "Concierge forward failed; using stub reply");
    }
  }

  try {
    await pool.query("INSERT INTO interactions(kind, text) VALUES ($1, $2)", ["concierge_reply", responseText]);
  } catch {}

  if (room) {
    const msg = { id: `${Date.now()}-${Math.random()}`, user: "concierge", text: responseText, ts: Date.now() };
    io.to(room).emit("chat", msg);
  }

  return { address: agentAddress, text: text.trim(), reply: responseText };
});

app.post("/api/interaction", async (req, reply) => {
  const { kind, user_addr, text } = req.body || {};
  if (!text) return reply.code(400).send({ error: "missing_text" });
  try {
    await pool.query(
      "INSERT INTO interactions(kind, user_addr, text) VALUES ($1, $2, $3)",
      [kind || "chat", user_addr || null, text]
    );
    return { ok: true };
  } catch (e) {
    return reply.code(500).send({ error: "db_error" });
  }
});

// Basic DeFi endpoints for the agent
app.get("/api/yield", async (req, reply) => {
  try {
    const r = await fetch("https://yields.llama.fi/pools");
    const json = await r.json();
    const pools = Array.isArray(json?.data) ? json.data.slice(0, 10) : [];
    return { count: pools.length, sample: pools.map((p) => ({ project: p.project, symbol: p.symbol, apy: p.apy })) };
  } catch (e) {
    return reply.code(502).send({ error: "llama_fetch_failed" });
  }
});

app.get("/api/arbitrage", async (req, reply) => {
  try {
    const url =
      "https://quote-api.jup.ag/v6/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=1000000";
    const r = await fetch(url);
    const json = await r.json();
    const summary = { outAmount: json?.outAmount ?? 0, contextSlot: json?.contextSlot ?? null };
    await pool.query("INSERT INTO arbitrage_logs(summary) VALUES ($1)", [summary]);
    return { jupiter: summary };
  } catch (e) {
    return reply.code(502).send({ error: "jupiter_fetch_failed" });
  }
});

const PORT = process.env.PORT || 4000;
await app.listen({ port: PORT, host: "0.0.0.0" });
console.log(`Ruhmview backend on http://localhost:${PORT}`);