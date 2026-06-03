import express from "express";
import wellKnownRouter from "./routes/wellKnown";
import storeRouter from "./routes/store";
import issuesRouter from "./routes/issues";
import jobsRouter from "./routes/jobs";
import leaderboardRouter from "./routes/leaderboard";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/.well-known", wellKnownRouter);
app.use("/api/store", storeRouter);
app.use("/api/issues", issuesRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/leaderboard", leaderboardRouter);

app.listen(PORT, () => {
  console.log(`Shopify Agent Market running at http://localhost:${PORT}`);
  console.log(`Protocol manifest: http://localhost:${PORT}/.well-known/agent.json`);
});

export default app;
