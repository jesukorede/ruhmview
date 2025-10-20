"use client";
import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { postConcierge } from "@/lib/api";

type ChatMessage = { id: string; user: string; text: string; ts: number };

export default function WatchroomPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const socketRef = useRef<ReturnType<typeof getSocket> | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    socket.emit("join", { room: "general" });
    socket.on("chat", (msg: ChatMessage) => setMessages((m) => [...m, msg]));
    return () => {
      socket.off("chat");
      socket.emit("leave", { room: "general" });
    };
  }, []);

  const sendMessage = () => {
    if (!input.trim()) return;
    socketRef.current?.emit("chat", { room: "general", text: input });
    setInput("");
  };

  const askConcierge = async () => {
    const text = input.trim() || "help";
    setInput("");
    try {
      await postConcierge({ text, room: "general" });
      // The server broadcasts the concierge reply to "general"; our socket listener appends it.
    } catch (e) {
      console.error("Concierge request failed", e);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        <div className="aspect-video rounded-xl border border-white/10 bg-black/60 overflow-hidden">
          <video className="w-full h-full" controls poster="/next.svg">
            <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
        <div className="mt-4 flex gap-3">
          <button className="rounded-full px-4 py-2 border border-neon-blue/50 hover:bg-neon-blue/20" onClick={() => { setInput("🔥"); sendMessage(); }}>Drop Emoji</button>
          <button className="rounded-full px-4 py-2 border border-neon-purple/50 hover:bg-neon-purple/20">Sticker</button>
          <button className="rounded-full px-4 py-2 border border-neon-pink/50 hover:bg-neon-pink/20">Mini-INFT</button>
        </div>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-lg font-semibold">Live Chat</h3>
        <div className="mt-3 h-72 overflow-y-auto space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="text-sm">
              <span className="text-white/60">{m.user}:</span> {m.text}
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 rounded-md bg-black/40 border border-white/10 px-3 py-2" placeholder="Type a message" />
          <button onClick={sendMessage} className="btn-neon">Send</button>
          <button onClick={askConcierge} className="rounded-md border border-neon-blue/50 px-3 py-2 hover:bg-neon-blue/20">Ask Concierge</button>
        </div>
      </div>
    </div>
  );
}