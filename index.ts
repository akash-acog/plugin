import {
  PluginBase,
  Bundle,
  OutputFormat,
  CSVParser,
  XMLParser,
  StatisticsHelper,
} from "@aganitha/report-framework";
import type { PubMedRecord } from "./schemas.js";
import type { PubMedStatistics } from "./types.js";
import { RecordNormalizer } from "./normalizer.js";
import { PubMedAPI } from "./api.js";

export default class PubMedPlugin extends PluginBase {
  readonly id = "aganitha.pubmed-research";
  readonly version = "2.0.0";
  readonly name = "PubMed Research";
  readonly description =
    "PubMed medical literature analysis with author networks and research trends";

  readonly inputs = [
    {
      name: "filePath",
      label: "Data File Path",
      type: "file" as const,
      required: false,
      description: "Path to CSV or XML file containing PubMed data",
    },
    {
      name: "journal",
      label: "Journal Name",
      type: "string" as const,
      required: false,
      description: "Search by journal name (e.g., Nature, Science)",
    },
    {
      name: "keywords",
      label: "Search Keywords",
      type: "string" as const,
      required: false,
      description: "Search terms (e.g., cancer immunotherapy)",
    },
    {
      name: "maxResults",
      label: "Max Results",
      type: "number" as const,
      required: false,
      description:
        "Maximum number of records to fetch (default: 100, max: 50000)",
    },
    // {
    //   name: "apiKey",
    //   label: "NCBI API Key",
    //   type: "string" as const,
    //   required: false,
    //   description: "Optional NCBI API key for higher rate limits",
    // },
  ];

  readonly outputFormats: OutputFormat[] = ["html", "pdf"];

  private normalizer = new RecordNormalizer();
  private api = new PubMedAPI();

  getSpecifications() {
    return {
      regular: {
        inputs: [
          { path: "samples.main", name: "records" },
          { path: "stats", name: "stats" },
        ],
        prompts: [
          {
            file: "summary.prompt.md",
            name: "summary_md",
            inputs: ["records", "stats"],
          },
          {
            file: "key-findings.prompt.md",
            name: "key_findings",
            inputs: ["records", "stats"],
          },
          {
            file: "research-summary.prompt.md",
            name: "research_summary",
            inputs: ["records", "stats"],
          },
          {
            file: "research-trends.prompt.md",
            name: "research_trends_md",
            inputs: ["records", "stats"],
          },
          {
            file: "collaboration.prompt.md",
            name: "collaboration_md",
            inputs: ["records", "stats"],
          },
          {
            file: "author-insights.prompt.md",
            name: "author_insights",
            inputs: ["records", "stats"],
          },
        ],
        template: { file: "report.mdx.njk", type: "mdx" as const },
      },
    };
  }

  getPromptsDir(): string {
    return "/shared/report-framework/plugins/pubmed/prompts";
  }

  getTemplatesDir(): string {
    return "/shared/report-framework/plugins/pubmed/templates";
  }

  protected validateInputs(inputs: Record<string, any>) {
    const hasFile =
      inputs.filePath &&
      typeof inputs.filePath === "string" &&
      inputs.filePath.trim();
    const hasAPI = inputs.journal || inputs.keywords;

    if (!hasFile && !hasAPI) {
      return {
        valid: false,
        errors: [
          "Must provide either filePath OR API search parameters (journal or keywords)",
        ],
      };
    }

    if (hasFile && hasAPI) {
      return {
        valid: false,
        errors: [
          "Cannot use both file upload and API search in the same request",
        ],
      };
    }

    return { valid: true };
  }

  protected async loadData(inputs: Record<string, any>): Promise<any[]> {
    const hasFile =
      inputs.filePath &&
      typeof inputs.filePath === "string" &&
      inputs.filePath.trim();

    if (hasFile) {
      const filePath = inputs.filePath.trim();
      const isXML = filePath.endsWith(".xml");

      if (isXML) {
        const result = await XMLParser.read(filePath);
        return result.PubmedArticleSet?.PubmedArticle || [];
      } else {
        return CSVParser.read(filePath);
      }
    } else {
      return await this.api.fetchFromAPI(inputs);
    }
  }

  protected async transformData(
    data: any[],
    inputs: Record<string, any>
  ): Promise<PubMedRecord[]> {
    const normalized = this.normalizer.normalize(data);
    return normalized.slice(0, 500);
  }

  protected async computeStatistics(
    data: PubMedRecord[],
    inputs: Record<string, any>
  ): Promise<PubMedStatistics> {
    return {
      totalArticles: data.length,
      publicationTrends: this.calculatePublicationTrends(data),
      journalStats: this.calculateJournalStats(data),
      authorStats: this.calculateAuthorStats(data),
      meshTermStats: this.calculateMeshTermStats(data),
    };
  }

  protected async buildBundle(
    data: PubMedRecord[],
    stats: PubMedStatistics,
    inputs: Record<string, any>
  ): Promise<Bundle> {
    const hasFile =
      inputs.filePath &&
      typeof inputs.filePath === "string" &&
      inputs.filePath.trim();
    const dataSource = hasFile ? inputs.filePath : "PubMed API Search";

    return {
      datasetName: "pubmed-research",
      samples: { main: data },
      stats,
      metadata: {
        totalRecords: data.length,
        ingestedAt: new Date().toISOString(),
        source: dataSource,
        searchParams: !hasFile
          ? {
              journal: inputs.journal,
              keywords: inputs.keywords,
            }
          : null,
        pluginId: this.id,
        pluginVersion: this.version,
      },
    };
  }

  private calculatePublicationTrends(records: PubMedRecord[]) {
    const byYear = StatisticsHelper.countBy(records, (r) => r.publicationYear);

    const years = Object.keys(byYear)
      .map(Number)
      .sort((a, b) => a - b);
    const earliest = years[0] || new Date().getFullYear();
    const latest = years[years.length - 1] || new Date().getFullYear();

    const byYearArray = years.map((year) => ({ year, count: byYear[year] }));
    const peakEntry = byYearArray.sort((a, b) => b.count - a.count)[0];

    return {
      earliestYear: earliest,
      latestYear: latest,
      totalYears: latest - earliest + 1,
      byYear: byYearArray,
      peakYear: peakEntry?.year || latest,
      peakCount: peakEntry?.count || 0,
      avgPerYear: records.length / (latest - earliest + 1 || 1),
    };
  }

  private calculateJournalStats(records: PubMedRecord[]) {
    const topJournals = StatisticsHelper.topN(
      records.map((r) => r.journal),
      15
    );

    return {
      totalUniqueJournals: new Set(records.map((r) => r.journal)).size,
      topJournals: topJournals.map((t) => ({
        journal: t.item,
        count: t.count,
      })),
    };
  }

  private calculateAuthorStats(records: PubMedRecord[]) {
    const allAuthors = records.flatMap((r) => r.authors);
    const topAuthors = StatisticsHelper.topN(allAuthors, 20);

    const totalAuthors = allAuthors.length;
    const multiAuthorCount = records.filter((r) => r.authors.length > 1).length;
    const maxAuthors = Math.max(...records.map((r) => r.authors.length), 0);

    return {
      totalUniqueAuthors: new Set(allAuthors).size,
      avgAuthorsPerArticle: StatisticsHelper.average(
        records.map((r) => r.authors.length)
      ),
      maxAuthorsPerArticle: maxAuthors,
      multiAuthorArticles: multiAuthorCount,
      topAuthors: topAuthors.map((t) => ({ name: t.item, count: t.count })),
    };
  }

  private calculateMeshTermStats(records: PubMedRecord[]) {
    const allMeshTerms = records.flatMap((r) => r.meshTerms);
    const topMeshTerms = StatisticsHelper.topN(allMeshTerms, 20);

    return {
      totalUniqueMeshTerms: new Set(allMeshTerms).size,
      topMeshTerms: topMeshTerms.map((t) => ({ term: t.item, count: t.count })),
    };
  }
}
