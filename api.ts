import { HttpClient, XMLParser } from "@aganitha/report-framework";

export class PubMedAPI {
  private readonly baseUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";

  async fetchFromAPI(inputs: Record<string, any>): Promise<any[]> {
    const maxResults =
      typeof inputs.maxResults === "string"
        ? parseInt(inputs.maxResults, 10)
        : inputs.maxResults ?? 100;
    console.log(inputs);
    console.log(maxResults, "----------------", inputs.maxResults);
    const apiKey = typeof inputs.apiKey === "string" ? inputs.apiKey : "";

    let pmidList: string[] = [];

    if (inputs.pmid && typeof inputs.pmid === "string") {
      pmidList = inputs.pmid
        .split(",")
        .map((id: string) => id.trim())
        .filter((id: string) => id.length > 0);
      console.log(`📌 Using ${pmidList.length} provided PMIDs`);
    } else {
      const searchTerm = inputs.journal || inputs.keywords;
      if (searchTerm) {
        console.log(`🔎 Searching PubMed for: "${searchTerm}"`);
        pmidList = await this.eSearch(searchTerm, maxResults, apiKey);
      }
    }

    if (pmidList.length === 0) {
      console.log("⚠️  No PMIDs found");
      return [];
    }

    console.log(`\n📥 Fetching ${pmidList.length} full records...`);
    const records = await this.batchEFetch(pmidList, apiKey);
    return records;
  }

  private async eSearch(
    query: string,
    maxResults: number,
    apiKey: string
  ): Promise<string[]> {
    const retmax = Math.min(maxResults, 100000);

    try {
      const currentYear = new Date().getFullYear();
      const fiveYearsAgo = currentYear - 5;
      const dateFilteredQuery = `(${query}) AND ${fiveYearsAgo}:${currentYear}[pdat]`;

      const url = new URL(this.baseUrl + "esearch.fcgi");
      url.searchParams.append("db", "pubmed");
      url.searchParams.append("term", dateFilteredQuery);
      url.searchParams.append("retmax", retmax.toString());
      url.searchParams.append("retmode", "json");
      url.searchParams.append("usehistory", "y");
      if (apiKey) url.searchParams.append("api_key", apiKey);

      console.log(`🔍 Query: (${query}) [${fiveYearsAgo}-${currentYear}]`);

      await HttpClient.sleep(500);

      const response = await HttpClient.fetchWithRetry(url.toString(), {
        timeout: 30000,
        retries: 3,
      });

      if (!response.ok) {
        console.warn(
          `ESearch HTTP error: ${response.status} ${response.statusText}`
        );
        return [];
      }

      const text = await response.text();

      try {
        const data = JSON.parse(text);
        const ids = data.esearchresult?.idlist || [];
        const count = data.esearchresult?.count || 0;
        console.log(
          `   ✓ Found ${ids.length} results (${count} total available)`
        );
        return ids;
      } catch (parseError) {
        const result = await XMLParser.parseString(text);
        const ids = result.eSearchResult?.IdList?.[0]?.Id || [];
        console.log(`   ✓ Found ${ids.length} results`);
        return ids.map((id: any) =>
          typeof id === "string" ? id : String(id[0])
        );
      }
    } catch (error) {
      const err = error as Error;
      console.error(`ESearch error: ${err.message}`);
      return [];
    }
  }

  private async batchEFetch(
    pmidList: string[],
    apiKey: string
  ): Promise<any[]> {
    const batchSize = 200;
    const allRecords: any[] = [];

    for (let i = 0; i < pmidList.length; i += batchSize) {
      const batch = pmidList.slice(i, i + batchSize);
      const batchNum = Math.floor(i / batchSize) + 1;
      const totalBatches = Math.ceil(pmidList.length / batchSize);

      console.log(
        `Fetching batch ${batchNum}/${totalBatches} (${batch.length} records)...`
      );

      try {
        const records = await this.eFetchBatch(batch, apiKey);
        allRecords.push(...records);
        console.log(
          `  ✓ Successfully fetched ${records.length} records from batch ${batchNum}`
        );
      } catch (error) {
        const err = error as Error;
        console.warn(`  ✗ Failed to fetch batch ${batchNum}: ${err.message}`);
      }

      if (i + batchSize < pmidList.length) {
        await HttpClient.sleep(apiKey ? 500 : 1000);
      }
    }

    console.log(
      `Total records fetched: ${allRecords.length}/${pmidList.length}`
    );
    return allRecords;
  }

  private async eFetchBatch(
    pmidBatch: string[],
    apiKey: string
  ): Promise<any[]> {
    try {
      const idList = pmidBatch.join(",");
      const url = new URL(this.baseUrl + "efetch.fcgi");
      url.searchParams.append("db", "pubmed");
      url.searchParams.append("id", idList);
      url.searchParams.append("rettype", "abstract");
      url.searchParams.append("retmode", "xml");
      if (apiKey) url.searchParams.append("api_key", apiKey);

      const delay = apiKey ? 150 : 400;
      await HttpClient.sleep(delay);

      const response = await HttpClient.fetchWithRetry(url.toString(), {
        timeout: 60000,
        retries: 3,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const text = await response.text();

      if (!text || text.trim().length === 0) {
        throw new Error("Empty response from PubMed API");
      }

      const result = await XMLParser.parseString(text, {
        explicitArray: true,
        mergeAttrs: false,
        trim: true,
      });

      const articles = result.PubmedArticleSet?.PubmedArticle || [];
      if (articles.length === 0) {
        console.warn(
          `Warning: EFetch returned 0 articles for ${pmidBatch.length} PMIDs`
        );
      }
      return articles;
    } catch (error) {
      const err = error as Error;
      console.error(`EFetch batch error: ${err.message}`);
      throw error;
    }
  }
}
