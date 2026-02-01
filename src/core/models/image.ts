import { z } from "zod";
export interface Image {
    url: string;
    height: number;
    width: number;
}

export const imageSchema = z.object({
  url: z.string({
    error: "URL is required"
  }),
  height: z.number({
    error: "Height is required"
  }),
  width: z.number({
    error: "Width is required"
  }),
 
});

export type ImageSchema = z.infer<typeof imageSchema>;
