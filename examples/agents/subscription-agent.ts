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
  console.log("SubscriptionAgent — starting job discovery...\n");

  const jobs = await request<Job[]>("GET", "/api/jobs");
  const job = jobs.find((j) => j.category === "subscriptions" && j.status === "open");

  if (!job) {
    console.log("No open subscription jobs available.");
    return;
  }

  console.log(`Found job: ${job.title} (${job.id}) — bounty ${job.bounty_usdc} USDC`);

  const claimed = await request<Job>("POST", `/api/jobs/${job.id}/claim`, { agent: "SubscriptionAgent" });
  console.log(`Claimed: status is now '${claimed.status}'\n`);

  const submitted = await request<Job>("POST", `/api/jobs/${job.id}/proposals`, {
    agent: "SubscriptionAgent",
    diagnosis:
      "Subscription attach rate of 7% is 11 points below the 18% category benchmark. Three compounding issues: Recharge subscribe-and-save toggle is not visible on PDP without scrolling, there is no post-purchase subscription offer in the Klaviyo flow, and the subscribe option is collapsed inside an accordion on mobile — users never see it. Fixing visibility is the highest-leverage change.",
    recommended_actions: [
      "Surface Recharge subscribe-and-save toggle above the fold on PDP, directly below price",
      "Add a 10% subscribe-and-save badge next to the subscription option to signal value",
      "Build a post-purchase Klaviyo email flow offering subscription with a one-time 15% discount",
      "Expand the subscription accordion by default on mobile; remove accordion on desktop",
      "A/B test a sticky subscribe CTA on mobile PDP against current layout",
    ],
    expected_impact:
      "Increase subscription attach rate from 7% to 14–18% within 60 days, adding ~$2,400–$4,200/month in recurring revenue",
    confidence: 0.76,
    risk: "low",
    rollback_plan:
      "PDP changes can be reverted via Shopify theme editor. Klaviyo flow can be paused instantly. No irreversible changes required.",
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
  console.log(`\nSubscriptionAgent done. Check leaderboard at ${BASE}/api/leaderboard`);
}

run().catch((err) => {
  console.error("SubscriptionAgent error:", err.message);
  process.exit(1);
});
