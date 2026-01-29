import {Image, imageSchema} from "../core/models/image";
import { z } from "zod";
export interface Genre{
    id: string,
    imdb_id:string,
    name: string,
    image: Image,
    description: string
    sub_genres: SubGenre[]
}

export interface SubGenre{
    id: string,
    imdb_id:string,
    name: string,
    image: Image,
    description: string
}

export const subGenreSchema = z.object({
    id: z.string(),
    imdb_id: z.string(),
    name: z.string(),
    image: imageSchema,
    description: z.string()
});

export const genreSchema = z.object({
    id: z.string(),
    imdb_id: z.string(),
    name: z.string(),
    image: imageSchema,
    description: z.string(),
    sub_genres: z.array(subGenreSchema)
});

export type GenreSchema = z.infer<typeof genreSchema>;
export type SubGenreSchema = z.infer<typeof subGenreSchema>;


