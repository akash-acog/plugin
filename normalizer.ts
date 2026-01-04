import { PubMedRecordSchema, type PubMedRecord } from "./schemas.js";
import type { NormalizationStats } from "./types.js";

export class RecordNormalizer {
  private stats: NormalizationStats = {
    total: 0,
    success: 0,
    skipped: 0,
    skipReasons: {},
  };

  normalize(rawRecords: any[]): PubMedRecord[] {
    console.log(`\n📊 Normalizing ${rawRecords.length} raw records...`);

    this.resetStats(rawRecords.length);

    const normalized = rawRecords
      .map((record, index) => this.normalizeRecord(record, index))
      .filter((record): record is PubMedRecord => record !== null);

    this.logSummary();
    return normalized;
  }

  private normalizeRecord(record: any, index: number): PubMedRecord | null {
    try {
      const pmid = this.extractPMID(record);
      const title = this.extractTitle(record);

      if (!pmid || !/^\d+$/.test(pmid)) {
        this.skip("Invalid or missing PMID");
        return null;
      }

      if (!title) {
        this.skip(`Missing title (PMID: ${pmid})`);
        return null;
      }

      const result = {
        pmid,
        title,
        abstract: this.extractAbstract(record),
        authors: this.extractAuthors(record),
        journal: this.extractJournal(record),
        publicationDate: "",
        publicationYear: this.extractPublicationYear(record),
        keywords: [],
        meshTerms: this.extractMeshTerms(record),
        doi: this.extractDOI(record),
        citationCount: parseInt(record.citationCount) || 0,
      };

      const validated = PubMedRecordSchema.parse(result);

      this.stats.success++;
      if (this.stats.success <= 3) {
        console.log(
          `  ✓ Record ${this.stats.success}: ${
            validated.pmid
          } - ${validated.title.substring(0, 50)}...`
        );
      }

      return validated;
    } catch (error) {
      const err = error as Error;
      this.skip(err.message.substring(0, 100));
      return null;
    }
  }

  private extractPMID(record: any): string | null {
    if (record?.MedlineCitation?.[0]?.PMID) {
      const pmidData = record.MedlineCitation[0].PMID;

      if (Array.isArray(pmidData) && pmidData.length > 0) {
        const firstElement = pmidData[0];
        if (typeof firstElement === "string") {
          return firstElement.trim();
        } else if (
          typeof firstElement === "object" &&
          firstElement !== null &&
          "_" in firstElement
        ) {
          return String(firstElement._).trim();
        } else if (typeof firstElement === "number") {
          return String(firstElement);
        } else {
          return String(firstElement).trim();
        }
      } else if (typeof pmidData === "string") {
        return pmidData.trim();
      }
    }

    if (record.pmid) {
      return String(record.pmid).trim();
    }

    return null;
  }

  private extractTitle(record: any): string | null {
    if (record?.MedlineCitation?.[0]?.Article?.[0]?.ArticleTitle) {
      const titleArray = record.MedlineCitation[0].Article[0].ArticleTitle;
      const title = Array.isArray(titleArray) ? titleArray[0] : titleArray;
      return String(title).trim();
    }

    if (record.title) {
      return String(record.title).trim();
    }

    return null;
  }

  private extractAbstract(record: any): string {
    if (
      record?.MedlineCitation?.[0]?.Article?.[0]?.Abstract?.[0]?.AbstractText
    ) {
      const abstractTextArray =
        record.MedlineCitation[0].Article[0].Abstract[0].AbstractText;

      if (Array.isArray(abstractTextArray)) {
        return abstractTextArray
          .map((a: any) => {
            if (typeof a === "object" && a !== null && "_" in a) {
              return String(a._);
            }
            if (typeof a === "string") {
              return a;
            }
            return "";
          })
          .filter((text: string) => text.length > 0)
          .join(" ");
      } else if (
        typeof abstractTextArray === "object" &&
        abstractTextArray !== null &&
        "_" in abstractTextArray
      ) {
        return String(abstractTextArray._);
      } else if (typeof abstractTextArray === "string") {
        return abstractTextArray;
      }
    }

    if (record.abstract) {
      return String(record.abstract);
    }

    return "No abstract available";
  }

  private extractJournal(record: any): string {
    if (record?.MedlineCitation?.[0]?.Article?.[0]?.Journal?.[0]?.Title) {
      const journalArray =
        record.MedlineCitation[0].Article[0].Journal[0].Title;
      const journal = Array.isArray(journalArray)
        ? journalArray[0]
        : journalArray;
      return String(journal);
    }

    if (record.journal) {
      return String(record.journal);
    }

    return "Unknown Journal";
  }

  private extractPublicationYear(record: any): number {
    const currentYear = new Date().getFullYear();

    if (
      record?.MedlineCitation?.[0]?.Article?.[0]?.Journal?.[0]
        ?.JournalIssue?.[0]?.PubDate?.[0]?.Year
    ) {
      const yearArray =
        record.MedlineCitation[0].Article[0].Journal[0].JournalIssue[0]
          .PubDate[0].Year;
      const yearStr = Array.isArray(yearArray) ? yearArray[0] : yearArray;
      const parsed = parseInt(String(yearStr));
      return isNaN(parsed) ? currentYear : parsed;
    }

    if (record.publicationYear) {
      const parsed = parseInt(String(record.publicationYear));
      return isNaN(parsed) ? currentYear : parsed;
    }

    return currentYear;
  }

  private extractAuthors(record: any): string[] {
    if (record?.MedlineCitation?.[0]?.Article?.[0]?.AuthorList?.[0]?.Author) {
      const authorList = Array.isArray(
        record.MedlineCitation[0].Article[0].AuthorList[0].Author
      )
        ? record.MedlineCitation[0].Article[0].AuthorList[0].Author
        : [record.MedlineCitation[0].Article[0].AuthorList[0].Author];

      return authorList
        .map((auth: any) => {
          const lastNameArray = auth.LastName;
          const firstNameArray = auth.ForeName || auth.Initials;

          const lastName = Array.isArray(lastNameArray)
            ? lastNameArray[0]
            : lastNameArray || "";
          const firstName = Array.isArray(firstNameArray)
            ? firstNameArray[0]
            : firstNameArray || "";

          return `${lastName}${firstName ? ", " + firstName : ""}`.trim();
        })
        .filter((name: string) => name.length > 0);
    }

    if (record.authors) {
      return Array.isArray(record.authors) ? record.authors : [record.authors];
    }

    return [];
  }

  private extractDOI(record: any): string | undefined {
    if (record?.PubmedData?.[0]?.ArticleIdList?.[0]?.ArticleId) {
      const articleIds = Array.isArray(
        record.PubmedData[0].ArticleIdList[0].ArticleId
      )
        ? record.PubmedData[0].ArticleIdList[0].ArticleId
        : [record.PubmedData[0].ArticleIdList[0].ArticleId];

      const doiObj = articleIds.find((id: any) => {
        const idType =
          id.$ && typeof id.$ === "object" && "IdType" in id.$
            ? id.$.IdType
            : id.IdType;
        return idType === "doi";
      });

      if (doiObj) {
        if (typeof doiObj === "string") {
          return doiObj;
        } else if (
          typeof doiObj === "object" &&
          doiObj !== null &&
          "_" in doiObj
        ) {
          return String(doiObj._);
        } else {
          return String(doiObj);
        }
      }
    }

    if (record.doi) {
      return String(record.doi);
    }

    return undefined;
  }

  private extractMeshTerms(record: any): string[] {
    if (record?.MedlineCitation?.[0]?.MeshHeadingList?.[0]?.MeshHeading) {
      const meshList = Array.isArray(
        record.MedlineCitation[0].MeshHeadingList[0].MeshHeading
      )
        ? record.MedlineCitation[0].MeshHeadingList[0].MeshHeading
        : [record.MedlineCitation[0].MeshHeadingList[0].MeshHeading];

      return meshList
        .map((m: any) => {
          const descriptorArray = m.DescriptorName;

          if (Array.isArray(descriptorArray) && descriptorArray.length > 0) {
            const descriptor = descriptorArray[0];

            if (typeof descriptor === "object" && descriptor !== null) {
              if ("_" in descriptor) {
                return String(descriptor._).trim();
              }
              const values = Object.values(descriptor).filter(
                (v) => typeof v === "string"
              );
              if (values.length > 0) {
                return (values[0] as string).trim();
              }
            } else if (typeof descriptor === "string") {
              return descriptor.trim();
            }
          }
          return null;
        })
        .filter((t: any): t is string => t !== null && t !== "[object Object]");
    }

    if (record.meshTerms) {
      return Array.isArray(record.meshTerms)
        ? record.meshTerms
        : [record.meshTerms];
    }

    return [];
  }

  private resetStats(total: number): void {
    this.stats = {
      total,
      success: 0,
      skipped: 0,
      skipReasons: {},
    };
  }

  private skip(reason: string): void {
    this.stats.skipped++;
    this.stats.skipReasons[reason] = (this.stats.skipReasons[reason] || 0) + 1;
  }

  private logSummary(): void {
    console.log(`\n📊 Normalization Summary:`);
    console.log(`  ✓ Success: ${this.stats.success} records`);
    console.log(`  ✗ Skipped: ${this.stats.skipped} records`);

    if (
      this.stats.skipped > 0 &&
      Object.keys(this.stats.skipReasons).length > 0
    ) {
      console.log(`\n⚠️  Skip Reasons:`);
      Object.entries(this.stats.skipReasons)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach(([reason, count]) => {
          console.log(`  - ${reason}: ${count}`);
        });
    }
  }
}
