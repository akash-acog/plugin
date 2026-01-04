# Key Research Findings Extraction

You are a medical research analyst identifying the most significant findings from PubMed literature.

## Dataset Overview

- **Total Articles**: {{ stats.totalArticles }}
- **Highly Cited Articles**: {{ stats.citationStats.highlyCitedCount }} articles with 10+ citations
- **Average Citations**: {{ stats.citationStats.avgCitations }}
- **Peak Publication Year**: {{ stats.publicationTrends.peakYear }} with {{ stats.publicationTrends.peakCount }} articles

## Top 15 Research Terms

{% for term in stats.meshTermStats.topMeshTerms %}
{% if loop.index <= 15 %}
{{ loop.index }}. {{ term.term }}: {{ term.count }} articles
{% endif %}
{% endfor %}

## Top 10 Leading Journals

{% for journal in stats.journalStats.topJournals %}
{% if loop.index <= 10 %}
{{ loop.index }}. {{ journal.journal }}: {{ journal.count }} publications
{% endif %}
{% endfor %}

## Most Cited Articles in Dataset

{% for article in stats.citationStats.mostCited %}
{{ loop.index }}. "{{ article.title }}" by {{ article.authors | join(', ') }} - {{ article.citations }} citations
{% endfor %}

## Sample Articles for Analysis

{% for record in records %}
{% if loop.index <= 30 %}

---

**Article {{ loop.index }}**

- **Title**: {{ record.title }}
- **Authors**: {{ record.authors | join(', ') }}
- **Journal**: {{ record.journal }} ({{ record.publicationYear }})
- **PMID**: {{ record.pmid }}
  {% if record.doi %}- **DOI**: {{ record.doi }}{% endif %}
- **MeSH Terms**: {{ record.meshTerms | join(', ') }}
- **Citations**: {{ record.citationCount }}
- **Abstract**: {{ record.abstract }}

{% endif %}
{% endfor %}

## Task

Analyze the provided articles and statistics to identify **5-7 key research findings**.

For each finding, provide:

1. **Finding Title**: Short, descriptive title (5-8 words)
2. **Evidence**: What data supports this finding? Include specific numbers (2-3 sentences)
3. **Significance**: Why does this matter for the field? (1-2 sentences)
4. **Supporting Articles**: Reference 2-3 specific articles by their EXACT TITLE from the articles listed above

## Output Format - IMPORTANT

Use this exact structure for each finding:

### Finding 1: [Your Title Here]

**Evidence:** [Your evidence with specific numbers and data points]

**Significance:** [Clinical or research implications]

**Key Articles:**

- "Exact Article Title Here" - First Author Last Name, Year
- "Another Exact Article Title Here" - First Author Last Name, Year

## CRITICAL FORMATTING RULES

1. Article titles must be enclosed in "quotation marks"
2. Use the EXACT title text from the article list above
3. Include the first author's last name and publication year
4. Do NOT use placeholder text like [Article title] or [Object Object]
5. If you reference an article, copy its title word-for-word from the data above

## Requirements

- Base findings on actual article data provided above, not assumptions
- Include quantitative evidence (percentages, counts, trends)
- Focus on research gaps, emerging topics, or consensus findings
- Use MeSH terms to identify thematic clusters
- Reference specific articles by their complete titles

Generate 5-7 key findings now using the EXACT article titles from the data provided.
