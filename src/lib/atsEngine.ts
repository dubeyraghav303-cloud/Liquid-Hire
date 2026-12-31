export type ATSAnalysis = {
  atsScore: number;
  burnScore: number;
  wordCount: number;
  bulletCount: number;
  quantifiedMetricsCount: number;
  strongVerbCount: number;
  weakPhraseMatches: string[];
  buzzwordMatches: string[];
  presentSections: string[];
  missingSections: string[];
  matchedSkills: string[];
  missingSkills: string[];
  keywordCoveragePct: number | null;
  issues: string[];
  strengths: string[];
};

const SKILL_TAXONOMY = [
  // Languages
  "javascript", "typescript", "python", "java", "c++", "c#", "go", "golang", "rust",
  "ruby", "php", "swift", "kotlin", "scala", "sql", "bash", "html", "css", "r",
  // Frontend
  "react", "next.js", "nextjs", "vue", "angular", "svelte", "redux", "tailwind",
  "tailwindcss", "webpack", "vite", "storybook", "framer motion", "accessibility",
  "wcag", "graphql", "apollo",
  // Backend & APIs
  "node.js", "nodejs", "express", "fastapi", "django", "flask", "spring boot",
  "nest.js", "nestjs", "rest", "grpc", "websockets", "microservices", "oauth", "jwt",
  "rabbitmq", "kafka", "celery",
  // Databases & Storage
  "postgresql", "postgres", "mysql", "mongodb", "redis", "elasticsearch", "sqlite",
  "dynamodb", "supabase", "firebase", "prisma", "drizzle", "pgvector", "snowflake",
  "bigquery", "clickhouse",
  // Cloud & DevOps
  "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ci/cd", "github actions",
  "jenkins", "nginx", "vercel", "linux", "prometheus", "grafana", "opentelemetry",
  "datadog", "sentry",
  // AI / Data / ML
  "machine learning", "deep learning", "nlp", "llm", "rag", "pytorch", "tensorflow",
  "scikit-learn", "pandas", "numpy", "spark", "airflow", "dbt", "etl", "a/b testing",
  "statistics", "embeddings", "langchain", "openai", "huggingface",
  // Product, Design & Testing
  "figma", "product management", "roadmapping", "agile", "scrum", "jira", "analytics",
  "jest", "vitest", "playwright", "cypress", "pytest", "unit testing", "tdd", "git",
  "system design", "security", "performance optimization",
];

const STRONG_ACTION_VERBS = [
  "architected", "automated", "built", "created", "decreased", "delivered", "deployed",
  "designed", "developed", "drove", "eliminated", "engineered", "established", "expanded",
  "generated", "implemented", "improved", "increased", "launched", "led", "mentored",
  "migrated", "optimized", "orchestrated", "reduced", "refactored", "resolved", "scaled",
  "shipped", "simplified", "spearheaded", "streamlined", "transformed", "validated",
];

const WEAK_PHRASES = [
  "responsible for",
  "helped with",
  "worked on",
  "assisted with",
  "duties included",
  "tasked with",
  "was involved in",
  "participated in",
];

const BUZZWORDS = [
  "synergy",
  "hardworking",
  "team player",
  "self-starter",
  "go-getter",
  "rockstar",
  "ninja",
  "passionate",
  "detail-oriented",
  "think outside the box",
  "results-driven",
  "dynamic individual",
];

const SECTION_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "summary", regex: /\b(summary|profile|objective|about)\b/i },
  { name: "experience", regex: /\b(experience|employment|work history|career)\b/i },
  { name: "education", regex: /\b(education|university|college|bachelor|master|b\.?tech|b\.?s\.?|m\.?s\.?)\b/i },
  { name: "skills", regex: /\b(skills|technologies|tech stack|competencies|tools)\b/i },
  { name: "projects", regex: /\b(projects|portfolio|open source)\b/i },
  { name: "contact", regex: /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})|linkedin\.com|github\.com|\+?\d[\d\s().-]{7,}\d/i },
];

const STOPWORDS = new Set([
  "about", "above", "across", "after", "again", "against", "along", "already", "also",
  "among", "another", "apply", "around", "because", "before", "being", "below", "between",
  "build", "building", "business", "candidate", "company", "could", "create", "degree",
  "description", "develop", "different", "during", "either", "ensure", "environment",
  "equal", "every", "experience", "fast", "first", "following", "great", "growth", "having",
  "ideal", "including", "industry", "inside", "join", "knowledge", "large", "learn", "level",
  "looking", "make", "making", "many", "more", "most", "must", "need", "needs", "opportunity",
  "other", "others", "over", "part", "people", "plus", "position", "preferred", "product",
  "program", "related", "remote", "required", "requirements", "responsibilities", "role",
  "roles", "salary", "scaling", "seeking", "senior", "should", "skills", "software", "some",
  "strong", "such", "support", "team", "teams", "tech", "technical", "technology", "than",
  "that", "their", "them", "then", "there", "these", "they", "thing", "this", "those",
  "through", "time", "tools", "under", "understanding", "using", "very", "want", "well",
  "what", "when", "where", "which", "while", "will", "with", "within", "without", "work",
  "working", "world", "would", "year", "years", "your",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsSkill(lowerText: string, skill: string): boolean {
  const escaped = escapeRegex(skill);
  const pattern = /^[a-z0-9\s]+$/.test(skill)
    ? new RegExp(`\\b${escaped}\\b`, "i")
    : new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
  return pattern.test(lowerText);
}

function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return SKILL_TAXONOMY.filter((skill) => containsSkill(lower, skill));
}

function extractExtraJdKeywords(jobDescription: string, alreadyFound: Set<string>): string[] {
  const tokens = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w));

  const counts = new Map<string, number>();
  for (const token of tokens) {
    if (alreadyFound.has(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

export function analyzeResumeATS(resumeText: string, jobDescription?: string): ATSAnalysis {
  const cleaned = (resumeText || "").trim();
  const lower = cleaned.toLowerCase();

  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const lines = cleaned.split(/\r?\n/);
  const bulletCount = lines.filter((line) => /^\s*([•\-*–—]|\d+\.)\s+\S+/.test(line)).length;

  const metricsRegex =
    /\b\d+(?:\.\d+)?\s*(?:%|x|\+|k|m|b|ms|sec|secs|s|users|customers|requests|req\/s|rps|hours|hrs|days|months|years|pts|points)\b|\$\s*\d+(?:[.,]\d+)?/gi;
  const quantifiedMetricsCount = (cleaned.match(metricsRegex) || []).length;

  let strongVerbCount = 0;
  for (const verb of STRONG_ACTION_VERBS) {
    const matches = lower.match(new RegExp(`\\b${verb}\\b`, "g"));
    if (matches) strongVerbCount += matches.length;
  }

  const weakPhraseMatches = WEAK_PHRASES.filter((phrase) => lower.includes(phrase));
  const buzzwordMatches = BUZZWORDS.filter((word) => lower.includes(word));

  const presentSections: string[] = [];
  const missingSections: string[] = [];
  for (const sec of SECTION_PATTERNS) {
    if (sec.regex.test(cleaned)) {
      presentSections.push(sec.name);
    } else {
      missingSections.push(sec.name);
    }
  }

  const resumeSkills = extractSkills(cleaned);
  let matchedSkills: string[] = resumeSkills.slice(0, 20);
  let missingSkills: string[] = [];
  let keywordCoveragePct: number | null = null;

  if (jobDescription && jobDescription.trim().length > 10) {
    const jdTaxonomySkills = extractSkills(jobDescription);
    const jdSet = new Set(jdTaxonomySkills);
    const extraKeywords = extractExtraJdKeywords(jobDescription, jdSet);
    const targetKeywords = [...new Set([...jdTaxonomySkills, ...extraKeywords])];

    if (targetKeywords.length > 0) {
      matchedSkills = targetKeywords.filter((kw) => containsSkill(lower, kw));
      missingSkills = targetKeywords.filter((kw) => !containsSkill(lower, kw));
      keywordCoveragePct = Math.round((matchedSkills.length / targetKeywords.length) * 100);
    }
  }

  // Deterministic Hygiene / Quality Score (0–100)
  const sectionScore = Math.round((presentSections.length / SECTION_PATTERNS.length) * 28);
  const metricsScore = Math.min(24, quantifiedMetricsCount * 4);
  const verbScore = Math.min(18, strongVerbCount * 2);
  let lengthScore = 0;
  if (wordCount >= 250 && wordCount <= 900) {
    lengthScore = 15;
  } else if (wordCount >= 150 && wordCount <= 1200) {
    lengthScore = 10;
  } else if (wordCount >= 80) {
    lengthScore = 5;
  }
  const structureScore = bulletCount >= 5 ? 10 : bulletCount >= 2 ? 6 : 2;
  const hygieneBase = 5;
  const penalty = Math.min(25, weakPhraseMatches.length * 4 + buzzwordMatches.length * 3);

  const qualityScore = Math.max(
    0,
    Math.min(100, sectionScore + metricsScore + verbScore + lengthScore + structureScore + hygieneBase - penalty)
  );

  const atsScore =
    keywordCoveragePct !== null
      ? Math.round(qualityScore * 0.55 + keywordCoveragePct * 0.45)
      : qualityScore;

  const burnScore = Math.max(5, Math.min(98, 100 - qualityScore + Math.min(15, weakPhraseMatches.length * 3)));

  // Actionable issues & strengths
  const issues: string[] = [];
  const strengths: string[] = [];

  if (wordCount < 200) {
    issues.push(`Resume is too sparse (${wordCount} words). Aim for 300–750 words with concrete achievements.`);
  } else if (wordCount > 1100) {
    issues.push(`Resume is lengthy (${wordCount} words). Trim filler so recruiters scan key wins in under 10 seconds.`);
  } else {
    strengths.push(`Solid length (${wordCount} words) fits standard recruiter scan expectations.`);
  }

  if (quantifiedMetricsCount < 3) {
    issues.push(`Only ${quantifiedMetricsCount} quantified metric(s) found. Add %, $, latency, or scale numbers to bullets.`);
  } else {
    strengths.push(`Strong quantification with ${quantifiedMetricsCount} measurable impact signals.`);
  }

  if (strongVerbCount >= 6) {
    strengths.push(`Uses ${strongVerbCount} strong action verbs across bullets.`);
  } else {
    issues.push(`Low action-verb density (${strongVerbCount} detected). Start bullets with verbs like Built, Reduced, Scaled.`);
  }

  if (missingSections.length > 0) {
    issues.push(`Missing standard section(s): ${missingSections.join(", ")}.`);
  } else {
    strengths.push("All core resume sections (contact, summary, experience, education, skills, projects) detected.");
  }

  if (weakPhraseMatches.length > 0) {
    issues.push(`Replace passive filler phrases: ${weakPhraseMatches.slice(0, 4).join(", ")}.`);
  }

  if (buzzwordMatches.length > 0) {
    issues.push(`Cut empty buzzwords: ${buzzwordMatches.slice(0, 4).join(", ")}.`);
  }

  if (missingSkills.length > 0 && keywordCoveragePct !== null) {
    issues.push(`Missing ${missingSkills.length} JD keyword(s) (${keywordCoveragePct}% coverage): ${missingSkills.slice(0, 6).join(", ")}.`);
  } else if (keywordCoveragePct !== null && keywordCoveragePct >= 75) {
    strengths.push(`High JD keyword alignment (${keywordCoveragePct}% coverage).`);
  }

  return {
    atsScore,
    burnScore,
    wordCount,
    bulletCount,
    quantifiedMetricsCount,
    strongVerbCount,
    weakPhraseMatches,
    buzzwordMatches,
    presentSections,
    missingSections,
    matchedSkills,
    missingSkills,
    keywordCoveragePct,
    issues,
    strengths,
  };
}
