# EchoDesk AI – Backend

> Intelligent L1 Support Deflection + Ticket Management | IBM Hackathon 2026

---

## Architecture

```
src/
├── config/          # DB + env (no logic)
├── modules/
│   ├── analyze/     # THE BRAIN – orchestrates the whole flow
│   ├── ticket/      # Ticket CRUD (model + service + controller + routes)
│   └── ai/          # ISOLATED AI layer (LLM + copilot + prompts)
├── middleware/      # error | validate | rateLimit
├── utils/           # timeout | fallback | logger (pure functions)
└── routes/          # Central route registry
```

**Rule**: Controllers are thin. Services hold logic. AI is isolated. Utils are pure.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Fill in MONGO_URI and OPENAI_API_KEY

# 3. Seed the database
npm run seed

# 4. Start the server
npm start        # production
npm run dev      # development (auto-restart)
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Analyze a message → deflect or escalate |
| `GET`  | `/api/tickets` | List all tickets + stats |
| `POST` | `/api/tickets/:id/resolve` | Resolve a ticket |
| `GET`  | `/api/ping` | Health check |
| `GET`  | `/health` | Uptime info |

### POST /api/analyze

**Body**: `{ "message": "Where is my refund?" }`

**Response (escalated)**:
```json
{
  "deflected": false,
  "analysis": { "severity": "HIGH", "category": "Billing", "emotion": "Angry", ... },
  "ticket": { "id": "tkt_005", "status": "Open", ... },
  "copilot": { "summary": "...", "replyDraft": "...", "suggestedAction": "...", ... }
}
```

**Response (deflected L1)**:
```json
{
  "deflected": true,
  "analysis": { "severity": "LOW", "isL1": true, ... },
  "autoReply": "Please use the Forgot Password link on the login page."
}
```

---

## Deflection Logic

```
isL1 === true  AND  severity === "LOW"  →  deflected (no DB write)
anything else                           →  escalated (ticket created)
```

> HIGH + Angry users **never** deflect. This is intentional.

---

## Testing

```bash
# Unit tests (no network/DB needed – instant)
npm run test:unit

# Integration tests (requires server on :5000)
npm run test

# Both
npm run test:all
```

**Demo line for judges**:
> *"We validated our backend using end-to-end integration tests covering AI failure, DB disconnection, deflection logic, timeout SLA, and rate limiting."*

---

## Demo Inputs (Memorize These)

| Input | Result |
|-------|--------|
| `"Where is my refund?"` | HIGH + Angry → escalated → ticket + copilot |
| `"My account is hacked and I'm angry"` | HIGH + Angry → escalated |
| `"How to reset password"` | LOW + isL1 → **deflected** (no DB write) |
| `"Hi"` | LOW + isL1 → **deflected** |

---

## Resilience

| Failure | Behavior |
|---------|----------|
| AI timeout (>4s) | Returns clean fallback JSON immediately |
| AI API error | Returns clean fallback JSON |
| DB connection down | Server stays up, returns fallback |
| DB write failure | Returns fallback, ticket saved in memory |
| Copilot failure | Ignored (best-effort), ticket response still returned |
| Any uncaught error | Global error middleware → 200 + fallback |

> **HTTP 500 never appears in demo.** Every error path returns 200.
