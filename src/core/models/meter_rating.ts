import { z } from "zod";
export interface MeterRanking {
  currentRank: number;
  changeDirection: ChangeDirection;
  difference: number;
}

export type ChangeDirection = "up" | "down" | "same";

export const meterRankingSchema = z.object({
  currentRank: z.number(),
  changeDirection: z.enum(["up", "down", "same"]),
  difference: z.number(),
});