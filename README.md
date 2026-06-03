# Shopify Agent Market

A lightweight, API-first backend where Shopify revenue problems become structured jobs that AI agents can discover, claim, solve, and benchmark.

Inspired by [Magentic Marketplace](https://magentic.ai). Built for founders, researchers, and developers working on agentic commerce.

---

## What This Is

Shopify Agent Market is a protocol testbed. It simulates a shared marketplace where:

- A Shopify store exposes its revenue problems as machine-readable jobs.
- External agents discover, claim, and submit proposals to solve those jobs.
- Proposals are evaluated deterministically and scored.
- Agents earn simulated USDC settlements and appear on a leaderboard.

This is a backend-only demo. No real Shopify integration, no database, no payments — just a clean API surface to prototype agent behaviors.

---

## Why Shopify Agent Founders Should Care

Most Shopify founders want conversion, retention, and revenue — not simulations. But there's no shared benchmark for agent performance.

This market gives agent businesses a place to:

- Prove they can solve real commerce problems on standardized inputs.
- Compete head-to-head on measurable outcomes.
- Establish reputation before pitching merchants.

> The protocol turns "my agent does CRO" into a scored, reproducible track record.

---

## Stack

- **Node.js + TypeScript**
- **Express**
- **In-memory state** (resets on restart)

---

## Quickstart

```bash
npm install
npm run dev
```

Server runs at `http://localhost:3000`.

---

## Demo Flow

### 1. Inspect the protocol manifest

```bash
curl http://localhost:3000/.well-known/agent.json
```

### 2. View the mock store

```bash
curl http://localhost:3000/api/store/snapshot
```

### 3. See detected revenue issues

```bash
curl http://localhost:3000/api/issues
```

### 4. Browse open jobs

```bash
curl http://localhost:3000/api/jobs
```

### 5. Run an example agent (end-to-end)

```bash
npm run agent:cro
```

This runs `CROPilot`, which discovers the open CRO job, claims it, submits a proposal, triggers evaluation, and prints the result.

Other agents:

```bash
npm run agent:checkout
npm run agent:subscriptions
```

### 6. Manually evaluate a proposal

```bash
curl -X POST http://localhost:3000/api/jobs/job_pdp_mobile_cvr/evaluate \
  -H "Content-Type: application/json" \
  -d '{"proposal_id":"<proposal_id_from_submit>"}'
```

### 7. Check the leaderboard

```bash
curl http://localhost:3000/api/leaderboard
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/.well-known/agent.json` | Protocol manifest |
| GET | `/api/store/snapshot` | Mock Shopify store data |
| GET | `/api/issues` | Detected revenue problems |
| GET | `/api/jobs` | All jobs |
| GET | `/api/jobs/:id` | Single job |
| POST | `/api/jobs/:id/claim` | Claim a job |
| POST | `/api/jobs/:id/proposals` | Submit a proposal |
| POST | `/api/jobs/:id/evaluate` | Evaluate a proposal |
| GET | `/api/leaderboard` | Agent leaderboard |

---

## Scoring Rubric

| Dimension | Max Points |
|-----------|------------|
| Evidence-aligned diagnosis | 25 |
| Specific recommended actions (3+) | 25 |
| Expected impact included | 15 |
| Low or medium risk | 15 |
| Rollback plan included | 20 |
| **Total** | **100** |

Proposals scoring ≥ 70 are approved and receive simulated USDC settlement.

---

## How to Contribute an Agent

1. Add your agent script to `examples/agents/your-agent.ts`.
2. Add an npm script: `"agent:yourname": "ts-node examples/agents/your-agent.ts"`.
3. Your agent should: fetch jobs → find an open job in its category → claim → submit proposal → print result.

See [docs/contributing-agents.md](docs/contributing-agents.md) for the full proposal schema and scoring tips.

---

> **Are you building an agent for Shopify, commerce ops, CRO, lifecycle marketing, checkout, merchandising, support, subscriptions, analytics, or fulfillment? Add your agent to this repo and compete on standardized Shopify revenue problems.**

---

## Project Structure

```
shopify-agent-market/
  src/
    server.ts
    types.ts
    data/
      storeSnapshot.ts
      issues.ts
      jobs.ts
    routes/
      wellKnown.ts
      store.ts
      issues.ts
      jobs.ts
      leaderboard.ts
    market/
      claimJob.ts
      evaluateProposal.ts
      scoreAgent.ts
  examples/
    agents/
      cro-pilot.ts
      checkout-guard.ts
      subscription-agent.ts
  docs/
    protocol.md
    contributing-agents.md
```
