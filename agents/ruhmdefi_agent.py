from datetime import datetime
from uuid import uuid4
import os
import requests
from uagents import Agent, Context, Protocol
from uagents_core.contrib.protocols.chat import (
    ChatAcknowledgement,
    ChatMessage,
    EndSessionContent,
    StartSessionContent,
    TextContent,
    chat_protocol_spec,
)

# ===== Helper: Create Text Chat Messages =====
def create_text_chat(text: str, end_session: bool = False) -> ChatMessage:
    content = [TextContent(text=text)]
    if end_session:
        content.append(EndSessionContent())
    return ChatMessage(timestamp=datetime.utcnow(), msg_id=uuid4(), content=content)

# ===== Helper: Connect to Backend (Fastify API) =====
def fetch_backend_json(path: str):
    base = os.environ.get("BACKEND_API_BASE_URL", "http://localhost:4000/api").rstrip("/")
    try:
        r = requests.get(f"{base}/{path}", timeout=10)
        r.raise_for_status()
        return r.json()
    except Exception as e:
        return {"error": str(e)}

# ===== DeFi helpers =====
def get_defillama_summary():
    try:
        r = requests.get("https://yields.llama.fi/pools", timeout=10)
        data = r.json()
        pools = data.get("data", [])[:5]
        return [{"project": p["project"], "symbol": p["symbol"], "apy": p.get("apy")} for p in pools]
    except Exception as e:
        return {"error": str(e)}

# ===== Memory =====
class Memory:
    def __init__(self):
        self.history = []
    def add(self, entry):
        self.history.append(entry)
        if len(self.history) > 20:
            self.history.pop(0)
    def recent(self, n=3):
        return self.history[-n:]

memory = Memory()

# ===== Define Agent =====
agent = Agent(
    name="RuhmDeFi",
    seed="RuhmDeFiSolanaAgentSeed",
    publish_manifest=True,
)

chat = Protocol(chat_protocol_spec())

@chat.on_event("startup")
async def startup(ctx: Context):
    await ctx.send(ctx.address, create_text_chat("🚀 RuhmDeFi Agent ready."))

@chat.on_message(model=ChatMessage)
async def handle_chat(ctx: Context, sender: str, msg: ChatMessage):
    # Acknowledge per protocol
    await ctx.reply(ChatAcknowledgement())
    # Extract first text content
    user_text = None
    for c in msg.content:
        if isinstance(c, TextContent):
            user_text = c.text.strip().lower()
            break
    if not user_text:
        await ctx.send(sender, create_text_chat("Please send a text message."))
        return

    if "yield" in user_text:
        summary = fetch_backend_json("yield")
        memory.add({"type": "yield", "data": summary})
        await ctx.send(sender, create_text_chat(f"📊 Yield sample: {summary}"))

    elif "arbitrage" in user_text:
        await ctx.send(sender, create_text_chat("🔍 Checking Jupiter quote..."))
        arb = fetch_backend_json("arbitrage")
        memory.add({"type": "arbitrage", "data": arb})
        await ctx.send(sender, create_text_chat(f"💰 Arbitrage summary: {arb}"))

    elif "summary" in user_text:
        await ctx.send(sender, create_text_chat(f"🧾 Recent: {memory.recent()}"))

    elif "end" in user_text:
        await ctx.send(sender, create_text_chat("👋 Ending session.", end_session=True))

    else:
        await ctx.send(sender, create_text_chat("🤖 Say 'yield', 'arbitrage', or 'summary'."))

agent.include(chat)

if __name__ == "__main__":
    agent.run()