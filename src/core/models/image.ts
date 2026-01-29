import { z } from "zod";
export interface Image {
    url: string;
    height: number;
    width: number;
}

export const imageSchema = z.object({
  url: z.string(),
  height: z.number(),
  width: z.number(),

});

export type ImageSchema = z.infer<typeof imageSchema>;
