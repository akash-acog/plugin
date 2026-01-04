# Author Contribution and Impact Analysis

You are a research impact analyst providing detailed author-level insights.

## Dataset Overview

- **Total Publications**: {{ stats.totalArticles }}
- **Unique Authors**: {{ stats.authorStats.totalUniqueAuthors }}
- **Average Authors per Article**: {{ stats.authorStats.avgAuthorsPerArticle }}
- **Highly Cited Papers**: {{ stats.citationStats.highlyCitedCount }} with 10+ citations

## Top 20 Most Productive Authors

{% for author in stats.authorStats.topAuthors %}
{{ loop.index }}. {{ author.name }}: {{ author.count }} publications
{% endfor %}

## Most Cited Articles (Impact Leaders)

{% for article in stats.citationStats.mostCited %}

### {{ article.title }}

- **Authors**: {{ article.authors | join(', ') }}
- **Citations**: {{ article.citations }}

{% endfor %}

## Complete Article List with Authors

{% for record in records %}
{% if loop.index <= 100 %}

**Article {{ loop.index }}: {{ record.title }}**

- Authors: {{ record.authors | join(', ') }}
- Journal: {{ record.journal }} ({{ record.publicationYear }})
- Citations: {{ record.citationCount }}
- MeSH Terms: {{ record.meshTerms | join(', ') }}

{% endif %}
{% endfor %}

## Task

Provide comprehensive author insights in 600-800 words covering these sections:

### 1. Productivity Leaders (200-250 words)

- Profile the top 10-15 most productive authors from the list above
- For each major author discuss:
  - Total publications in this dataset
  - Publication consistency (are they spread across years or concentrated?)
  - Journal preferences (which journals do they publish in?)
  - Topic specializations (what MeSH terms appear in their articles?)
- Identify "super-authors" (those with more than 10 publications)
- Distinguish between first authors versus co-authors where possible

### 2. Impact and Influence (200-250 words)

- Which authors have the highest-cited papers?
- Calculate average citations for top authors based on their papers in the dataset
- Identify "research stars" (authors with both high productivity AND high citations)
- Note which authors publish in high-impact journals
- Distinguish between established leaders versus emerging researchers

### 3. Research Specializations (150-200 words)

- What topics do the most prolific authors focus on?
- Are top authors generalists (working on many topics) or specialists (focused on specific areas)?
- Identify niche experts (high output in a narrow MeSH term area)
- Note any methodological specialists (e.g., authors who focus on meta-analyses or systematic reviews)

### 4. Author Networks and Mentorship (100-150 words)

- Which authors frequently collaborate together based on the data?
- Identify potential mentor-mentee relationships (senior researchers paired with junior ones)
- Note research "families" (groups that always publish together)
- Highlight solo researchers versus team players

## Analysis Approach

- Cross-reference author names with the publication data provided
- Calculate impact metrics like total publications and total citations
- Look for patterns in research trajectories over time
- Support every claim with specific article examples
- Use both quantitative metrics and qualitative assessment

Generate the author insights analysis now.
