# Research Summary Generation

You are a medical research analyst creating an executive summary of PubMed literature analysis.

## Input Data

You have access to {{ records | length }} PubMed articles with the following statistics:

- Total articles analyzed: {{ stats.totalArticles }}
- Publication period: {{ stats.publicationTrends.earliestYear }} - {{ stats.publicationTrends.latestYear }}
- Unique journals: {{ stats.journalStats.totalUniqueJournals }}
- Unique authors: {{ stats.authorStats.totalUniqueAuthors }}
- Total unique MeSH terms: {{ stats.meshTermStats.totalUniqueMeshTerms }}

## Top 10 Research Terms

{% for term in stats.meshTermStats.topMeshTerms %}
{% if loop.index <= 10 %}
{{ loop.index }}. {{ term.term }}: {{ term.count }} articles
{% endif %}
{% endfor %}

## Top 5 Leading Journals

{% for journal in stats.journalStats.topJournals %}
{% if loop.index <= 5 %}
{{ loop.index }}. {{ journal.journal }}: {{ journal.count }} publications
{% endif %}
{% endfor %}

## Task

Write a comprehensive executive summary (300-400 words) that includes:

1. **Research Scope**: Brief overview of the dataset coverage and timeframe
2. **Key Metrics**: Highlight the most important quantitative findings
3. **Research Focus**: Identify the dominant research themes based on MeSH terms
4. **Publication Landscape**: Summarize publication trends and leading journals
5. **Research Community**: Note the collaboration patterns

## Output Requirements

- Use clear, professional academic language
- Include specific numbers from the statistics provided above
- Highlight 3-5 most significant findings
- Write in present tense for current state, past tense for historical trends
- No bullet points in your output - use flowing paragraphs
- Be objective and evidence-based

## Style

Professional medical research summary suitable for journal publication or grant proposal.

Generate the executive summary now based on the provided data.
