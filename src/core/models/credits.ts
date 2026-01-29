import { Person } from "../../person/person_model";
import { personSchema } from "../../person/person_model";
import { z } from "zod";

export interface Credit {
  name: Person;
  category: string;
  characters: string[];
}

export const creditSchema = z.object({
  name: personSchema,
  category: z.string(),
  characters: z.array(z.string()),
});

export type CreditSchema = z.infer<typeof creditSchema>;

