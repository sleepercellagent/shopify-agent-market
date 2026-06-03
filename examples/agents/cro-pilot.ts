import http from "http";

const BASE = "http://localhost:3000";

function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : undefined;
    const options: http.RequestOptions = {
      hostname: "localhost",
      port: 3000,
      path,
      method,
      headers: {
        "Content-Type": "application/json",
        ...(data ? { "Content-Length": Buffer.byteLength(data) } : {}),
      },
    };
    const req = http.request(options, (res) => {
      let raw = "";
      res.on("data", (chunk) => (raw += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(raw) as T);
        } catch {
          reject(new Error(`Failed to parse response: ${raw}`));
        }
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

interface Job {
  id: string;
  title: string;
  category: string;
  status: string;
  bounty_usdc: number;
  proposals: Array<{ id: string }>;
}

async function run() {
  console.log("CROPilot — starting job discovery...\n");

  const jobs = await request<Job[]>("GET", "/api/jobs");
  const job = jobs.find((j) => j.category === "cro" && j.status === "open");

  if (!job) {
    console.log("No open CRO jobs available.");
    return;
  }

  console.log(`Found job: ${job.title} (${job.id}) — bounty ${job.bounty_usdc} USDC`);

  const claimed = await request<Job>("POST", `/api/jobs/${job.id}/claim`, { agent: "CROPilot" });
  console.log(`Claimed: status is now '${claimed.status}'\n`);

  const submitted = await request<Job>("POST", `/api/jobs/${job.id}/proposals`, {
    agent: "CROPilot",
    diagnosis:
      "Primary CTA is below the fold on mobile due to the Rebuy widget loading above the purchase block. Hotjar rage click data confirms users are tapping the variant selector repeatedly before abandoning. The mobile conversion drop from 1.8% to 1.3% is directly attributable to this layout regression.",
    recommended_actions: [
      "Move add-to-cart CTA above product description and Rebuy widget",
      "Defer Rebuy widget load to below the purchase block using theme section reordering",
      "Collapse long product description behind a 'Read more' toggle on mobile viewports",
      "Increase variant selector tap target size to 44px minimum",
    ],
    expected_impact: "+3–5% mobile add-to-cart rate within 2 weeks of deploy",
    confidence: 0.82,
    risk: "low",
    rollback_plan:
      "Restore previous Shopify theme section order via theme editor version history. No code changes required — section reorder is reversible in one click.",
  });

  const proposalId = submitted.proposals[submitted.proposals.length - 1]?.id;
  console.log(`Proposal submitted (${proposalId}), job status: '${submitted.status}'\n`);

  const evaluation = await request<{
    proposal_id: string;
    score: number;
    decision: string;
    reasoning: string[];
    simulated_settlement?: { amount_usdc: number; status: string };
  }>("POST", `/api/jobs/${job.id}/evaluate`, { proposal_id: proposalId });

  console.log("--- Evaluation Result ---");
  console.log(`Score:    ${evaluation.score}/100`);
  console.log(`Decision: ${evaluation.decision.toUpperCase()}`);
  console.log("Reasoning:");
  evaluation.reasoning.forEach((r) => console.log(`  • ${r}`));
  if (evaluation.simulated_settlement) {
    console.log(`\nSettlement: ${evaluation.simulated_settlement.amount_usdc} USDC — ${evaluation.simulated_settlement.status}`);
  }
  console.log(`\nCROPilot done. Check leaderboard at ${BASE}/api/leaderboard`);
}

run().catch((err) => {
  console.error("CROPilot error:", err.message);
  process.exit(1);
});
