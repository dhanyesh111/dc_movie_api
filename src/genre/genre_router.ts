import { Router } from "express";
import { validate } from "../core/middle_ware/validation.ts";
import { createGenreZodSchema } from "./validation_schema.ts";
import {createCategory, createGenre,  deleteCategory, deleteGenre,  getGenre,  getAllCategories,updateCategory, updateGenre, } from "./genre_controller.ts";
import { get } from "mongoose";
import { createCategoryZodSchema } from "./validation_schema.ts";
import { getCategory } from "./genre_controller.ts";
const genreRouter = Router();
genreRouter.get("/",getGenre);
genreRouter.post("/",validate(createGenreZodSchema),createGenre);
genreRouter.patch("/",updateGenre);
genreRouter.delete("/",deleteGenre);

const categoryRouter = Router();
categoryRouter.get("/",getAllCategories);
categoryRouter.post("/",validate(createCategoryZodSchema),createCategory);
categoryRouter.patch("/",updateCategory);
categoryRouter.delete("/",deleteCategory);



export { genreRouter,categoryRouter };