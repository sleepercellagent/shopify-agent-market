import { Router } from "express";
import { storeSnapshot } from "../data/storeSnapshot";

const router = Router();

router.get("/snapshot", (_req, res) => {
  res.json(storeSnapshot);
});

export default router;
