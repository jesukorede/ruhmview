This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# Ruhmview — Agent-Powered Animeverse

Watch. Collect. Create. Own your fandom. Ruhmview is a neon cyberpunk animeverse where fans collect INFTs, creators mint assets, and communities watch together in real time — now enhanced with autonomous AI agents.

![innovationlab](https://img.shields.io/badge/innovationlab-3D8BD3)
![hackathon](https://img.shields.io/badge/hackathon-5F43F1)

## ASI Agents Track Fit
- Agents: Concierge (chat), Recommender (tags), Trade (ownership stubs).
- Tech: Next.js, Fastify, Socket.IO, Zustand, Axios, Tailwind; Python uAgents with ASI Chat Protocol.
- Discoverability: Agents publish manifest for Agentverse; compatible with ASI:One.

References:
- Agent Chat Protocol (Innovation Lab Resources): https://innovationlab.fetch.ai/resources/docs/agent-communication/agent-chat-protocol
- ASI:One chatprotocol example: https://uagents.fetch.ai/docs/examples/asi-1
- Agentverse quick deploy (video): https://www.youtube.com/watch?v=5Df7nU8sjS8&t=9s

## Local Setup
Prereqs: Node.js 18+ (Windows), Python 3.10+

Install frontend deps:
```bash
npm install
```

Run frontend:
```bash
npm run dev
```

Run backend:
```bash
cd server && npm run start
```

Frontend: http://localhost:3002  
Backend: http://localhost:4000

## Agents (Python, uAgents)
Install:
```bash
pip install -r agents\requirements.txt
```

Run Concierge Agent:
```bash
python agents\concierge_agent.py
```

Agentverse
- `publish_manifest=True` is enabled.
- Registered on https://agentverse.ai/ with:
  - Concierge Agent: Ruhmview Concierge
  - Address: agent1qfmwr4wdlq2nr358v2ss7wn0vc0z79yxvym4r8ehfndqmfdfgnj55mha5ns
- Enable ASI Chat Protocol; verify discoverability via ASI:One.

## Environment
Set `NEXT_PUBLIC_API_BASE_URL` for production frontend.

## API Routes (Fastify)
- GET `/api/feed`, GET `/api/collections`
- POST `/api/mint`, POST `/api/trade`, POST `/api/recommendations`
- GET `/api/wallet`, GET `/api/assets`

## Roadmap
- Add Recommender/Trade uAgents and optional MeTTa knowledge graphs
- Persist trades/assets in DB
- Security hardening via `@fastify/helmet`, rate limiting
- Agent orchestration and UI agent console

## License
MIT
