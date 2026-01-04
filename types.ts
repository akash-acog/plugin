export interface NormalizationStats {
  total: number;
  success: number;
  skipped: number;
  skipReasons: Record<string, number>;
}

export interface PublicationTrends {
  earliestYear: number;
  latestYear: number;
  totalYears: number;
  byYear: Array<{ year: number; count: number }>;
  peakYear: number;
  peakCount: number;
  avgPerYear: number;
}

export interface JournalStats {
  totalUniqueJournals: number;
  topJournals: Array<{ journal: string; count: number }>;
}

export interface AuthorStats {
  totalUniqueAuthors: number;
  avgAuthorsPerArticle: number;
  maxAuthorsPerArticle: number;
  multiAuthorArticles: number;
  topAuthors: Array<{ name: string; count: number }>;
}

export interface MeshTermStats {
  totalUniqueMeshTerms: number;
  topMeshTerms: Array<{ term: string; count: number }>;
}

export interface PubMedStatistics {
  totalArticles: number;
  publicationTrends: PublicationTrends;
  journalStats: JournalStats;
  authorStats: AuthorStats;
  meshTermStats: MeshTermStats;
}
