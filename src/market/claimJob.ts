import { AgentJob } from "../types";

export function claimJob(job: AgentJob, agentName: string): { success: boolean; error?: string } {
  if (job.status !== "open") {
    return { success: false, error: `Job is already ${job.status}` };
  }
  job.status = "claimed";
  job.claimed_by = agentName;
  return { success: true };
}
