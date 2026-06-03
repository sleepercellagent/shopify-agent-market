import { Router } from "express";
import { issues } from "../data/issues";

const router = Router();

router.get("/", (_req, res) => {
  res.json(issues);
});

export default router;
