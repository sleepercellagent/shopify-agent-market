import { Router } from "express";
import { getLeaderboard } from "../market/scoreAgent";

const router = Router();

router.get("/", (_req, res) => {
  res.json(getLeaderboard());
});

export default router;
