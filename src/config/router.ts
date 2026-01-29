import { Router } from "express";
import movieRouter from "../movie/movie_router.ts";

const appRouter = Router();

appRouter.use("/movies",movieRouter);

export default appRouter;
