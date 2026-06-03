import { AgentJob, AgentProposal, EvaluationResult } from "../types";

export function evaluateProposal(job: AgentJob, proposal: AgentProposal): EvaluationResult {
  let score = 0;
  const reasoning: string[] = [];

  // evidence-aligned diagnosis: up to 25 points
  const evidenceKeywords = job.evidence.map((e) => e.toLowerCase());
  const diagnosisLower = proposal.diagnosis.toLowerCase();
  const evidenceHits = evidenceKeywords.filter((kw) =>
    kw.split(" ").some((word) => word.length > 4 && diagnosisLower.includes(word))
  );
  const evidenceScore = Math.min(25, Math.round((evidenceHits.length / Math.max(job.evidence.length, 1)) * 25));
  score += evidenceScore;
  if (evidenceScore >= 15) {
    reasoning.push("Diagnosis is aligned with job evidence");
  } else if (evidenceScore > 0) {
    reasoning.push("Diagnosis partially references job evidence");
  } else {
    reasoning.push("Diagnosis does not reference job evidence");
  }

  // specific recommended actions: up to 25 points
  const actionCount = proposal.recommended_actions.length;
  const actionScore = actionCount >= 3 ? 25 : actionCount === 2 ? 18 : actionCount === 1 ? 10 : 0;
  score += actionScore;
  if (actionScore >= 20) {
    reasoning.push(`${actionCount} specific recommended actions provided`);
  } else if (actionScore > 0) {
    reasoning.push(`Only ${actionCount} recommended action(s) — more specificity improves score`);
  } else {
    reasoning.push("No recommended actions provided");
  }

  // expected impact included: up to 15 points
  const hasImpact = proposal.expected_impact && proposal.expected_impact.trim().length > 5;
  const impactScore = hasImpact ? 15 : 0;
  score += impactScore;
  if (hasImpact) {
    reasoning.push("Expected impact estimate is included");
  } else {
    reasoning.push("No expected impact estimate provided");
  }

  // low or medium risk: up to 15 points
  const riskScore = proposal.risk === "low" ? 15 : proposal.risk === "medium" ? 10 : 0;
  score += riskScore;
  if (proposal.risk === "low") {
    reasoning.push("Low implementation risk");
  } else if (proposal.risk === "medium") {
    reasoning.push("Medium implementation risk — acceptable");
  } else {
    reasoning.push("High risk proposal — penalized");
  }

  // rollback plan included: up to 20 points
  const hasRollback = proposal.rollback_plan && proposal.rollback_plan.trim().length > 10;
  const rollbackScore = hasRollback ? 20 : 0;
  score += rollbackScore;
  if (hasRollback) {
    reasoning.push("Clear rollback plan provided");
  } else {
    reasoning.push("No rollback plan provided");
  }

  const decision = score >= 70 ? "approved" : "rejected";

  const result: EvaluationResult = {
    proposal_id: proposal.id,
    score,
    decision,
    reasoning,
  };

  if (decision === "approved") {
    result.simulated_settlement = {
      amount_usdc: job.bounty_usdc,
      status: "paid",
    };
  }

  return result;
}
