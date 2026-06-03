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
  console.log("CheckoutGuard — starting job discovery...\n");

  const jobs = await request<Job[]>("GET", "/api/jobs");
  const job = jobs.find((j) => j.category === "checkout" && j.status === "open");

  if (!job) {
    console.log("No open checkout jobs available.");
    return;
  }

  console.log(`Found job: ${job.title} (${job.id}) — bounty ${job.bounty_usdc} USDC`);

  const claimed = await request<Job>("POST", `/api/jobs/${job.id}/claim`, { agent: "CheckoutGuard" });
  console.log(`Claimed: status is now '${claimed.status}'\n`);

  const submitted = await request<Job>("POST", `/api/jobs/${job.id}/proposals`, {
    agent: "CheckoutGuard",
    diagnosis:
      "Checkout abandonment jumped 14 points to 68% after a theme update that removed express checkout buttons and introduced a discount code field that causes a full cart re-render on iOS. Triple Whale funnel data shows the primary drop-off point is the shipping step, which loads slowly on mobile due to a synchronous third-party app blocking render.",
    recommended_actions: [
      "Re-enable Shop Pay and Apple Pay express checkout buttons at cart and checkout entry",
      "Replace synchronous discount code field with async validation to prevent cart re-render",
      "Lazy-load third-party shipping rate app to unblock checkout render on mobile",
      "Add progress indicator to shipping step to reduce perceived wait time",
      "Trigger abandoned checkout Klaviyo flow at 15 minutes instead of 60 minutes",
    ],
    expected_impact: "Reduce checkout abandonment from 68% to ~52%, recovering an estimated $5,400/month",
    confidence: 0.79,
    risk: "medium",
    rollback_plan:
      "Revert theme to previous version via Shopify theme versioning. Klaviyo flow timing change is independently reversible via flow settings.",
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
  console.log(`\nCheckoutGuard done. Check leaderboard at ${BASE}/api/leaderboard`);
}

run().catch((err) => {
  console.error("CheckoutGuard error:", err.message);
  process.exit(1);
});
