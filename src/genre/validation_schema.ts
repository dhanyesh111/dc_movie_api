import { z } from "zod";
import { imageSchema } from "../core/models/image.ts"; 
import { is } from "zod/locales";

export const subGenreSchema = z.object({

    imdb_id: z.string({
      error: "IMDB id is required",
    }),
    name: z.string({
      error: "Genre name is required",
    }),
    image: imageSchema,
    description: z.string({
      error: "Description is required",
    }),

});
export const createGenreZodSchema = z.object({
body: z.object({
    imdb_id: z.string({
      error: "IMDB id is required",
    }),
    name: z.string({
      error: "Genre name is required",
    }),
    image: imageSchema,
    description: z.string({
      error: "Description is required",
    }),
    similar_genres: z.array(subGenreSchema, {
      error: "Similar genres are required",
    }).optional(),
    is_subGenre: z.boolean().optional(),

})
});

export const createCategoryZodSchema = z.object({
body: z.object({
    name: z.string({
      error: "Category name is required",
    }),
    genre: z.array(createGenreZodSchema.shape.body, {
      error: "Genres are required",
    }),  
})
});