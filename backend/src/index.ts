import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import "./config/database.js";
import { stationRoutes } from "./routes/stationRoutes.js";
import { HttpError } from "./utils/httpError.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.use("/api", stationRoutes);

// Express 5 transmet ici les erreurs levées dans les routes, y compris async.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Erreur interne du serveur." });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
