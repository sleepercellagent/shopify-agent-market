import { Router, Request, Response } from "express";
import { jobs } from "../data/jobs";
import { claimJob } from "../market/claimJob";
import { evaluateProposal } from "../market/evaluateProposal";
import { recordAgentScore } from "../market/scoreAgent";
import { AgentProposal } from "../types";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(jobs);
});

router.get("/:id", (req: Request, res: Response) => {
  const job = jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

router.post("/:id/claim", (req: Request, res: Response) => {
  const job = jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const { agent } = req.body;
  if (!agent) {
    res.status(400).json({ error: "agent name is required" });
    return;
  }
  const result = claimJob(job, agent);
  if (!result.success) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.json(job);
});

router.post("/:id/proposals", (req: Request, res: Response) => {
  const job = jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  if (job.status !== "claimed") {
    res.status(409).json({ error: `Cannot submit proposal — job status is '${job.status}'. Claim the job first.` });
    return;
  }
  const { agent, diagnosis, recommended_actions, expected_impact, confidence, risk, rollback_plan } = req.body;
  if (!agent || !diagnosis || !recommended_actions || !expected_impact || !rollback_plan) {
    res.status(400).json({ error: "Missing required proposal fields: agent, diagnosis, recommended_actions, expected_impact, rollback_plan" });
    return;
  }
  const proposal: AgentProposal = {
    id: `proposal_${Date.now()}`,
    agent,
    diagnosis,
    recommended_actions,
    expected_impact,
    confidence: confidence ?? 0.5,
    risk: risk ?? "medium",
    rollback_plan,
    submitted_at: new Date().toISOString(),
  };
  job.proposals.push(proposal);
  job.status = "submitted";
  res.json(job);
});

router.post("/:id/evaluate", (req: Request, res: Response) => {
  const job = jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const { proposal_id } = req.body;
  if (!proposal_id) {
    res.status(400).json({ error: "proposal_id is required" });
    return;
  }
  const proposal = job.proposals.find((p) => p.id === proposal_id);
  if (!proposal) {
    res.status(404).json({ error: "Proposal not found" });
    return;
  }
  const evaluation = evaluateProposal(job, proposal);
  if (evaluation.decision === "approved") {
    job.status = "paid";
    recordAgentScore(proposal.agent, job.bounty_usdc, evaluation.score);
  } else {
    job.status = "rejected";
  }
  res.json(evaluation);
});

export default router;
