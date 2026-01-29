import { Date } from "mongoose";
import { Image } from "../core/models/image";
import { MeterRanking } from "../core/models/meter_rating";
import { z } from "zod";
import { imageSchema } from "../core/models/image";
import { meterRankingSchema } from "../core/models/meter_rating";

export interface Person {
  id: string;
  displayName: string;
  alternativeNames: string[];
  primaryImage: Image;
  primaryProfessions: string[];
  biography: string;
  heightCm: number;
  birthName: string;
  birthDate: Date;
  birthLocation: string;
  deathDate?: Date;
  deathLocation?: string;
  deathReason?: string;
  meterRanking: MeterRanking;
}

export const personSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  alternativeNames: z.array(z.string()),
  primaryImage: imageSchema,
  primaryProfessions: z.array(z.string()),
  biography: z.string(),
  heightCm: z.number(),
  birthName: z.string(),
  birthDate: z.date(),
  birthLocation: z.string(),
  deathDate: z.date().optional(),
  deathLocation: z.string().optional(),
  deathReason: z.string().optional(),
  meterRanking: meterRankingSchema,
});

export type PersonSchema = z.infer<typeof personSchema>;