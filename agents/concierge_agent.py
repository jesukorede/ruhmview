from uagents import Agent, Context, Protocol
from uagents_core.contrib.protocols.chat import (
    chat_protocol_spec,
    ChatMessage,
    ChatAcknowledgement,
    TextContent,
)

# Configure agent with manifest publishing so Agentverse can index it
agent = Agent(
    name="Ruhmview Concierge",
    seed="ruhmview-concierge-agent-seed",
    port=8001,
    endpoint="http://127.0.0.1:8001/concierge",
    publish_manifest=True,
)

chat_protocol = Protocol(chat_protocol_spec())

@chat_protocol.on_message(model=ChatMessage)
async def handle_chat(ctx: Context, sender: str, msg: ChatMessage):
    # Acknowledge receipt (per ASI Chat Protocol)
    await ctx.reply(ChatAcknowledgement())

    # Extract text content if present and generate a simple response
    content = msg.content
    if isinstance(content, TextContent):
        user_text = content.text.strip()
        reply_text = f"Concierge: got '{user_text}'. Try 'recommend cyberpunk anime'."
    else:
        reply_text = "Concierge: send text content to chat."

    # Send back a ChatMessage with TextContent
    await ctx.send(sender, ChatMessage(content=TextContent(text=reply_text)))

# Include the chat protocol and run
agent.include(chat_protocol)

if __name__ == "__main__":
    agent.run()