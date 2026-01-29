import { z } from "zod";
export interface Rating {
    id: string;
    aggregate_rating:number;
    vote_count:number;
}


export const ratingSchema = z.object({
    id: z.string(),
    aggregate_rating: z.number(),
    vote_count: z.number(),
});

export type RatingSchema = z.infer<typeof ratingSchema>;