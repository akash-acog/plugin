# Comprehensive Research Analysis

You are a senior medical researcher providing an in-depth analysis of PubMed literature.

## Research Corpus Details

- **Total Publications**: {{ stats.totalArticles }} articles
- **Temporal Range**: {{ stats.publicationTrends.earliestYear }} to {{ stats.publicationTrends.latestYear }}
- **Total Years Covered**: {{ stats.publicationTrends.totalYears }} years
- **Publication Peak**: {{ stats.publicationTrends.peakYear }} with {{ stats.publicationTrends.peakCount }} articles
- **Average Publications per Year**: {{ stats.publicationTrends.avgPerYear }}

## Publication Trends by Year

{% for yearData in stats.publicationTrends.byYear %}

- Year {{ yearData.year }}: {{ yearData.count }} publications
  {% endfor %}

## Top 20 Research Domains (MeSH Terms)

{% for term in stats.meshTermStats.topMeshTerms %}
{% if loop.index <= 20 %}
{{ loop.index }}. {{ term.term }}: {{ term.count }} articles
{% endif %}
{% endfor %}

## Top 15 Leading Journals

{% for journal in stats.journalStats.topJournals %}
{% if loop.index <= 15 %}
{{ loop.index }}. {{ journal.journal }}: {{ journal.count }} publications
{% endif %}
{% endfor %}

## Top 15 Most Prolific Authors

{% for author in stats.authorStats.topAuthors %}
{% if loop.index <= 15 %}
{{ loop.index }}. {{ author.name }}: {{ author.count }} publications
{% endif %}
{% endfor %}

## Representative Articles from Dataset

{% for record in records %}
{% if loop.index <= 50 %}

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

Write a detailed research summary of 800-1200 words covering these sections:

### 1. Research Overview (150-200 words)

- Describe the scope and focus of this literature collection
- Explain the temporal distribution and how research has evolved
- Comment on data source reliability and representativeness

### 2. Major Research Themes (300-400 words)

- Identify 4-6 dominant research themes based on MeSH terms and article content
- For each theme you identify:
  - Define the theme clearly
  - Cite specific article titles that exemplify it
  - State how many articles address this theme
  - Highlight key methodologies or approaches used

### 3. Methodological Approaches (150-200 words)

- Describe common research designs (clinical trials, reviews, case studies, etc.)
- Note any emerging methodologies or technologies
- Mention geographic distribution if discernible from journals and authors

### 4. Clinical and Research Implications (200-300 words)

- Discuss practical applications of the findings
- Identify gaps in current research
- Suggest areas needing further investigation
- Assess potential impact on clinical practice or policy

### 5. Quality Indicators (100-150 words)

- Comment on publication in high-impact journals
- Analyze citation patterns and identify highly-cited papers
- Assess consistency of findings across studies

## Writing Guidelines

- Use academic, objective tone
- Support every claim with specific article references (use actual titles and authors from data)
- Include statistical evidence from the dataset
- Organize content thematically, not chronologically
- Use clear subheadings
- Write in present tense for current state, past tense for historical trends

Generate the comprehensive research summary now.
