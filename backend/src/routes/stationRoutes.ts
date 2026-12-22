import { Router } from "express";
import { listFuels, searchStations } from "../controllers/stationController.js";

export const stationRoutes = Router();

stationRoutes.get("/fuels", listFuels);
stationRoutes.get("/stations", searchStations);
