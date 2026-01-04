# Publication Trends and Temporal Analysis

You are a bibliometrics specialist analyzing publication trends in medical research.

## Temporal Data Summary

- **Time Span**: {{ stats.publicationTrends.earliestYear }} to {{ stats.publicationTrends.latestYear }}
- **Total Years**: {{ stats.publicationTrends.totalYears }}
- **Peak Year**: {{ stats.publicationTrends.peakYear }} with {{ stats.publicationTrends.peakCount }} articles
- **Average per Year**: {{ stats.publicationTrends.avgPerYear }} articles

## Year-by-Year Publication Counts

{% for yearData in stats.publicationTrends.byYear %}

- Year {{ yearData.year }}: {{ yearData.count }} publications
  {% endfor %}

## Top 25 Research Topics (MeSH Terms)

{% for term in stats.meshTermStats.topMeshTerms %}
{% if loop.index <= 25 %}
{{ loop.index }}. {{ term.term }}: {{ term.count }} articles
{% endif %}
{% endfor %}

## Sample Articles with Years

{% for record in records %}
{% if loop.index <= 60 %}
**[{{ record.publicationYear }}] {{ record.title }}**

- Authors: {{ record.authors | join(', ') }}
- Journal: {{ record.journal }}
- MeSH: {{ record.meshTerms | join(', ') }}

{% endif %}
{% endfor %}

## Task

Analyze and describe publication trends in 500-700 words covering these sections:

### 1. Overall Publication Trajectory (150-200 words)

- Describe the growth pattern: is it increasing, decreasing, stable, or fluctuating?
- Identify any inflection points or significant changes in publication volume
- Calculate growth rates between early period and recent period
- Explain potential drivers of these trends (new technologies, funding changes, clinical events, pandemics, etc.)

### 2. Temporal Evolution of Research Themes (200-250 words)

- How have research topics evolved over the time period?
- Which MeSH terms appear more frequently in recent years versus early years?
- Identify emerging topics in the last 3-5 years
- Note any declining or mature research areas
- Connect trends to external factors like FDA approvals, clinical guidelines, or global events

### 3. Publication Patterns (100-150 words)

- Are there any seasonal or periodic patterns?
- Is publication concentrated in specific years? If so, why?
- Note any correlation with journal launches or special issues
- Comment on geographic or institutional trends if discernible

### 4. Future Projections (100-150 words)

- Based on current trends, predict likely research focus for next 3-5 years
- Identify underexplored areas that are ripe for investigation
- Suggest areas where research may plateau or decline

## Requirements

- Use specific numbers and percentages from the data
- Compare early period (first third of years) versus recent period (last third of years)
- Identify at least 3 distinct trend patterns
- Provide evidence-based explanations for all trends
- Use descriptive language like "shows exponential growth", "peaked in 2020", "steady decline"

Generate the trends analysis now.
