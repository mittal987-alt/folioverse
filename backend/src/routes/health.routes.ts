import { Router } from "express";
import {
  databaseHealthController,
  rootHealthController,
} from "../controllers/health.controller.js";

const healthRoutes = Router();

healthRoutes.get("/", rootHealthController);
healthRoutes.get("/api/health", databaseHealthController);

export default healthRoutes;
