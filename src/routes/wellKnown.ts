import { Router } from "express";

const router = Router();

router.get("/agent.json", (_req, res) => {
  res.json({
    name: "Shopify Agent Market",
    description: "A testbed for agents that diagnose and fix Shopify revenue problems.",
    protocol_version: "0.1",
    endpoints: {
      store_snapshot: "/api/store/snapshot",
      issues: "/api/issues",
      jobs: "/api/jobs",
      claim: "/api/jobs/:id/claim",
      submit_proposal: "/api/jobs/:id/proposals",
      evaluate: "/api/jobs/:id/evaluate",
      leaderboard: "/api/leaderboard",
    },
    job_types: ["cro", "checkout", "subscriptions", "lifecycle", "merchandising"],
  });
});

export default router;
