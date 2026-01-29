import { Router } from "express";
import {createMovie,
    updateMovie,
    deleteMovie,
    getMovie,
    getMovies} from "./movie_controller.ts";

const movieRouter = Router();

movieRouter.get("/", (req, res) => getMovie(req, res));
movieRouter.post("/", (req, res) => createMovie(req, res));
movieRouter.patch("/", (req, res) => updateMovie(req, res));
movieRouter.delete("/", (req, res) => deleteMovie(req, res));

export default movieRouter;
