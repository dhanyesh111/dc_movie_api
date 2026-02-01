import { Router } from "express";
import movieRouter from "../movie/movie_router.ts";
import { genreRouter } from "../genre/genre_router.ts";

const appRouter = Router();

appRouter.use("/movies",movieRouter);
appRouter.use("/genre",genreRouter); 
 
export default appRouter;
