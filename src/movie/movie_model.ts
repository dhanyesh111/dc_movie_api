import { z } from "zod";

import {  createGenreZodSchema } from "../genre/validation_schema.ts";
import { Genre } from "../genre/genre_model.ts";
import { Rating,ratingSchema } from "../core/models/rating";
import { Person, personSchema } from "../person/person_model";
import { Image,imageSchema } from "../core/models/image";
import { Credit, creditSchema } from "../core/models/credits";

export interface Movie {
  id: string;
  yts_id: string;
  imbd_id: string;
  title: string;
  title_english: string;
  slug: string;
  full_title: string;
  primary_image: Image;
  runtime_seconds: number;
  genres: String[];
  rating: Rating;
  plot: string;
  genre: Genre;
  director: Person;
  actors: string[];
  creators: Credit[];
  release_date: Date;
  images: Image[];

}

export const movieSchema = z.object({
  id: z.string(),
  yts_id: z.string(),
  imbd_id: z.string(),
  title: z.string(),
  full_title: z.string(),
  title_english: z.string(),
  primary_image: imageSchema,
  images: imageSchema.array(),
  plot: z.string(),
  slug: z.string(),
  genre: createGenreZodSchema,
  rating: ratingSchema,
  actors: personSchema.array(),
  director: personSchema.array(),
  creators: creditSchema.array(),
  release_date: z.date(),
  runtime_seconds: z.number(),
});

export type MovieSchema = z.infer<typeof movieSchema>;
