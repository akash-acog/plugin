import { z } from "zod";

export const PubMedRecordSchema = z.object({
  pmid: z.string(),
  title: z.string(),
  abstract: z.string().default("No abstract available"),
  authors: z.array(z.string()).default([]),
  journal: z.string().default("Unknown Journal"),
  publicationDate: z.string().default(""),
  publicationYear: z.number(),
  keywords: z.array(z.string()).default([]),
  meshTerms: z.array(z.string()).default([]),
  doi: z.string().optional(),
  citationCount: z.number().default(0),
});

export type PubMedRecord = z.infer<typeof PubMedRecordSchema>;
