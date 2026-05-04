import { Router } from "express";
import { authRouter } from "./auth.routes";
import { tasksRouter } from "./tasks.routes";
import { chatRouter } from "./chat.routes";
import { gamesRouter } from "./games.routes";
import { roomRouter } from "./room.routes";
import { analyticsRouter } from "./analytics.routes";
import { petRouter } from "./pet.routes";
import { rewardsRouter } from "./rewards.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/tasks", tasksRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/games", gamesRouter);
apiRouter.use("/room", roomRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/pet", petRouter);
apiRouter.use("/rewards", rewardsRouter);

