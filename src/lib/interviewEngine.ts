export type InterviewHistoryItem = {
  role: "user" | "model" | "system" | "assistant";
  content: string;
};

export type StageKey = "intro" | "resume_drill" | "technical" | "behavioral" | "closing";

export const STAGES: Array<{ key: StageKey; label: string; hint: string }> = [
  {
    key: "intro",
    label: "INTRO & BACKGROUND",
    hint: "Focus on a crisp 60s pitch, relevant experience, and motivation.",
  },
  {
    key: "resume_drill",
    label: "RESUME DEEP-DIVE",
    hint: "Quantify impact, explain your personal contribution, and note trade-offs.",
  },
  {
    key: "technical",
    label: "TECHNICAL / PROBLEM SOLVING",
    hint: "Think aloud, cover edge cases, complexity, and architecture trade-offs.",
  },
  {
    key: "behavioral",
    label: "BEHAVIORAL (STAR)",
    hint: "Structure with Situation, Task, Action, and measurable Result.",
  },
  {
    key: "closing",
    label: "WRAP-UP & Q&A",
    hint: "Summarize your fit and ask sharp, role-specific questions.",
  },
];

type QuestionEntry = {
  prompt: string;
  keywords: string[];
  ideal: string;
};

const QUESTION_BANK: Record<string, Record<StageKey, QuestionEntry>> = {
  frontend: {
    intro: {
      prompt:
        "Give a concise intro covering your frontend experience and the UI project you are most proud of.",
      keywords: ["react", "typescript", "ui", "performance", "accessibility", "impact"],
      ideal:
        "Highlight years/focus in frontend, one shipped product with measurable metrics, and why this role fits.",
    },
    resume_drill: {
      prompt:
        "Walk through the trickiest UI performance or accessibility issue from your resume and how you measured the fix.",
      keywords: ["lcp", "cls", "inp", "wcag", "aria", "lighthouse", "profiler", "metrics"],
      ideal:
        "Explain root cause, profiling tool used, concrete code fix, and quantified before/after result.",
    },
    technical: {
      prompt:
        "How do you diagnose and eliminate unnecessary re-renders in a large React application?",
      keywords: ["memo", "usememo", "usecallback", "profiler", "state", "context", "virtualization"],
      ideal:
        "Discuss React DevTools Profiler, colocalizing state, context splitting, memoization trade-offs, and virtualization.",
    },
    behavioral: {
      prompt:
        "Tell me about a time you disagreed with a designer or backend engineer on a UI spec. How did you resolve it?",
      keywords: ["situation", "task", "action", "result", "trade-off", "user", "prototype"],
      ideal: "Use STAR to show empathy, user/data-backed compromise, and clean shipped outcome.",
    },
    closing: {
      prompt:
        "We are wrapping up. What is one technical standard you always champion on a frontend team, and what questions do you have for us?",
      keywords: ["testing", "accessibility", "performance", "design system", "quality"],
      ideal:
        "State a clear engineering standard and ask thoughtful questions about product, architecture, or team cadence.",
    },
  },
  backend: {
    intro: {
      prompt:
        "Give a brief introduction highlighting the backend systems, scale, and APIs you have owned.",
      keywords: ["api", "database", "latency", "scale", "distributed", "production"],
      ideal: "State core stack, traffic/data scale handled, and one reliability or performance win.",
    },
    resume_drill: {
      prompt:
        "Describe a production outage or latency spike you debugged. How did you isolate the root cause and prevent it from recurring?",
      keywords: ["metrics", "tracing", "logs", "query", "index", "timeout", "postmortem"],
      ideal:
        "Walk through observability signals, root cause, mitigation, permanent fix, and alerting added.",
    },
    technical: {
      prompt:
        "Design a rate limiter for a multi-instance API service. What trade-offs exist between fixed window, sliding window, and token bucket?",
      keywords: ["redis", "token bucket", "sliding window", "atomic", "burst", "429", "distributed"],
      ideal:
        "Compare algorithms, explain shared atomic state (Redis/Lua), burst handling, and Retry-After responses.",
    },
    behavioral: {
      prompt:
        "Tell me about a time you had to ship under a tight deadline while protecting reliability or security.",
      keywords: ["situation", "task", "action", "result", "trade-off", "rollback", "monitoring"],
      ideal: "Show clear scope prioritization using STAR, risk mitigations, and post-launch follow-up.",
    },
    closing: {
      prompt:
        "Before we close, what makes a backend codebase maintainable after two years of growth, and what would you like to ask me?",
      keywords: ["tests", "observability", "contracts", "migrations", "simplicity"],
      ideal:
        "Highlight clarity, automated tests, schema discipline, and ask concrete questions about infra/on-call.",
    },
  },
  fullstack: {
    intro: {
      prompt:
        "Introduce yourself and highlight an end-to-end product feature you took from database schema to live UI.",
      keywords: ["frontend", "backend", "database", "api", "users", "shipped"],
      ideal: "Briefly cover stack breadth, ownership across layers, and measurable user outcome.",
    },
    resume_drill: {
      prompt:
        "Pick one project from your resume and explain the biggest architectural trade-off you made between speed of delivery and scalability.",
      keywords: ["trade-off", "schema", "caching", "auth", "latency", "iteration"],
      ideal:
        "Articulate both options clearly, why you chose one, and how you would evolve it at 10x scale.",
    },
    technical: {
      prompt:
        "How do you keep client validation, API contracts, and database schemas in sync across a full-stack application?",
      keywords: ["zod", "schema", "types", "openapi", "migration", "rls", "validation"],
      ideal:
        "Cover single source of truth schemas, generated types, transactional migrations, and defense-in-depth auth.",
    },
    behavioral: {
      prompt: "Describe a time you picked up an unfamiliar part of the stack to unblock a release.",
      keywords: ["situation", "task", "action", "result", "learned", "shipped"],
      ideal: "Use STAR to show ownership, fast learning strategy, and successful team outcome.",
    },
    closing: {
      prompt:
        "As we wrap up, what kind of full-stack engineering challenge excites you most right now, and what questions do you have?",
      keywords: ["ownership", "product", "architecture", "users", "impact"],
      ideal:
        "Connect strengths to team goals and ask sharp questions about roadmap and engineering culture.",
    },
  },
  data: {
    intro: {
      prompt:
        "Introduce yourself and share a data or ML project that produced a measurable business outcome.",
      keywords: ["sql", "python", "model", "pipeline", "metric", "impact"],
      ideal: "Summarize domain focus, tooling, validation rigor, and quantified lift or savings.",
    },
    resume_drill: {
      prompt:
        "How did you validate the analysis or model from your most recent project before stakeholders relied on it?",
      keywords: ["baseline", "metric", "validation", "test", "bias", "confidence", "lift"],
      ideal:
        "Cover baseline comparison, cross-validation/holdout/experimentation, and assumption checks.",
    },
    technical: {
      prompt:
        "How would you detect and recover from silent data quality regressions or drift in a daily ETL pipeline?",
      keywords: ["schema", "null", "distribution", "freshness", "alert", "idempotent", "backfill"],
      ideal:
        "Detail schema contracts, freshness/null/drift checks, alerting, and idempotent backfill strategy.",
    },
    behavioral: {
      prompt:
        "Tell me about a time your data contradicted a stakeholder's intuition. How did you communicate it?",
      keywords: ["situation", "task", "action", "result", "stakeholder", "visual", "decision"],
      ideal:
        "Use STAR to show objectivity, clear storytelling, and how the team reached a better decision.",
    },
    closing: {
      prompt:
        "We are wrapping up. What distinguishes great data teams from dashboard factories, and what questions do you have?",
      keywords: ["decision", "reliability", "experimentation", "impact", "ownership"],
      ideal:
        "Tie analytics directly to decisions and experimentation, and ask about data maturity and priorities.",
    },
  },
  product: {
    intro: {
      prompt:
        "Give a sharp 60-second intro focused on the products you have shipped and how you measure success.",
      keywords: ["roadmap", "users", "metrics", "growth", "launch", "impact"],
      ideal: "State product domain, ownership scope, and 1-2 KPI outcomes.",
    },
    resume_drill: {
      prompt:
        "Walk through a product bet you led that underperformed. What did you learn and change afterward?",
      keywords: ["hypothesis", "metric", "feedback", "pivot", "learning", "iteration"],
      ideal: "Show intellectual honesty, root-cause diagnosis, and concrete process improvement.",
    },
    technical: {
      prompt:
        "A core activation metric dropped 15% week-over-week after a release. How do you investigate and prioritize next steps?",
      keywords: ["funnel", "segment", "cohort", "rollback", "hypothesis", "experiment", "impact"],
      ideal:
        "Start with telemetry sanity check, segment users, check release diff, talk to users, and prioritize fixes.",
    },
    behavioral: {
      prompt:
        "Tell me about a time you pushed back on a high-priority executive or customer request using evidence.",
      keywords: ["situation", "task", "action", "result", "trade-off", "alignment", "data"],
      ideal: "Frame with STAR, quantify opportunity cost, and show cross-functional alignment.",
    },
    closing: {
      prompt:
        "To close out, what is your framework for deciding what NOT to build, and what questions do you have for us?",
      keywords: ["prioritization", "impact", "cost", "strategy", "focus"],
      ideal: "Offer a clear prioritization lens and ask about product strategy and success criteria.",
    },
  },
  general: {
    intro: {
      prompt:
        "Give a concise 60-second introduction highlighting your background, strongest projects, and why you are targeting this role.",
      keywords: ["experience", "project", "impact", "role", "skills", "goal"],
      ideal:
        "Keep it crisp: present role/focus, 1-2 quantified achievements, and clear alignment with the target role.",
    },
    resume_drill: {
      prompt:
        "Pick the highest-impact bullet on your resume and walk through what problem existed, what you personally did, and what changed.",
      keywords: ["problem", "action", "metric", "result", "trade-off", "impact"],
      ideal: "Separate individual contribution from team effort and quantify the outcome.",
    },
    technical: {
      prompt:
        "Describe a complex problem you solved recently where there was no obvious right answer. How did you evaluate options?",
      keywords: ["options", "trade-off", "constraints", "decision", "validation", "risk"],
      ideal:
        "Compare alternatives against constraints, explain evaluation criteria, and note lessons learned.",
    },
    behavioral: {
      prompt:
        "Tell me about a time you disagreed with a teammate on an important decision. How did you resolve it?",
      keywords: ["situation", "task", "action", "result", "evidence", "compromise", "outcome"],
      ideal:
        "Use STAR to show active listening, evidence-based resolution, and healthy collaboration.",
    },
    closing: {
      prompt:
        "We are wrapping up. What is the single biggest value you will bring in your first 90 days, and what questions do you have for us?",
      keywords: ["impact", "learning", "execution", "ownership", "team"],
      ideal: "Give a grounded 90-day focus and ask thoughtful role-specific questions.",
    },
  },
};

const STAR_MARKERS: Record<string, string[]> = {
  situation: ["when i", "at my", "during", "last year", "on a project", "we faced", "situation", "context"],
  task: ["goal", "task", "needed to", "responsible", "objective", "challenge", "problem was"],
  action: [
    "i built",
    "i led",
    "i designed",
    "i implemented",
    "i worked",
    "i created",
    "i refactored",
    "action",
    "decided to",
    "proposed",
  ],
  result: [
    "result",
    "reduced",
    "increased",
    "improved",
    "saved",
    "launched",
    "shipped",
    "%",
    "percent",
    "outcome",
    "users",
  ],
};

export function classifyRole(jobRole: string): string {
  const lower = (jobRole || "").toLowerCase();
  if (["frontend", "front-end", "react", "ui engineer", "web developer"].some((k) => lower.includes(k))) {
    return "frontend";
  }
  if (
    ["backend", "back-end", "api", "systems", "platform", "infrastructure", "devops"].some((k) =>
      lower.includes(k)
    )
  ) {
    return "backend";
  }
  if (["full stack", "fullstack", "full-stack", "software engineer"].some((k) => lower.includes(k))) {
    return "fullstack";
  }
  if (["data", "ml", "machine learning", "ai engineer", "analytics"].some((k) => lower.includes(k))) {
    return "data";
  }
  if (["product", "pm ", "program manager"].some((k) => lower.includes(k))) {
    return "product";
  }
  return "general";
}

export function getStageInfo(userTurnCount: number) {
  const idx = Math.max(0, Math.min(STAGES.length - 1, userTurnCount));
  const stage = STAGES[idx];
  return {
    stage: stage.key,
    stage_label: stage.label,
    stage_index: idx,
    total_stages: STAGES.length,
    rubric_hint: stage.hint,
  };
}

function getQuestionEntry(jobRole: string, userTurnCount: number): QuestionEntry {
  const category = classifyRole(jobRole);
  const stageInfo = getStageInfo(userTurnCount);
  const bank = QUESTION_BANK[category] || QUESTION_BANK.general;
  return bank[stageInfo.stage] || QUESTION_BANK.general[stageInfo.stage];
}

export function getFallbackQuestion(jobRole: string, userTurnCount: number): string {
  return getQuestionEntry(jobRole, userTurnCount).prompt;
}

export function buildStageInstruction(jobRole: string, userTurnCount: number): string {
  const info = getStageInfo(userTurnCount);
  const entry = getQuestionEntry(jobRole, userTurnCount);
  return (
    `\n\nCurrent Interview Stage (${info.stage_index + 1}/${info.total_stages}): ${info.stage_label}.\n` +
    `Stage Rubric Focus: ${info.rubric_hint}\n` +
    `Suggested Rubric Keywords to Probe: ${entry.keywords.join(", ")}.\n` +
    `Guide the candidate through this stage naturally in under 3 sentences.`
  );
}

export function escapeXmlTags(text: string): string {
  return (text || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function pairQA(history: InterviewHistoryItem[]): Array<{ question: string; answer: string }> {
  const pairs: Array<{ question: string; answer: string }> = [];
  let lastQuestion = "";
  for (const item of history) {
    if (item.role === "system") continue;
    const content = (item.content || "").trim();
    if (!content) continue;
    if (item.role === "model" || item.role === "assistant") {
      lastQuestion = content;
    } else {
      pairs.push({
        question: lastQuestion || "Introduce yourself and your background.",
        answer: content,
      });
      lastQuestion = "";
    }
  }
  return pairs;
}

export function deterministicGradeInterview(history: InterviewHistoryItem[], jobRole: string) {
  const pairs = pairQA(history);
  if (pairs.length === 0) {
    return {
      score: 0,
      summary:
        "Interview ended before any candidate answers were recorded. Complete at least 3–5 questions to receive a detailed evaluation.",
      json_report: [] as Array<{
        question: string;
        user_answer: string;
        score: number;
        feedback: string;
        ideal_answer: string;
      }>,
    };
  }

  const category = classifyRole(jobRole);
  const bank = QUESTION_BANK[category] || QUESTION_BANK.general;
  let totalScore10 = 0;

  const questionReports = pairs.map(({ question, answer }, idx) => {
    const lowerAns = answer.toLowerCase();
    const wordCount = (answer.match(/\b\w+\b/g) || []).length;
    const stageKey = STAGES[Math.min(idx, STAGES.length - 1)].key;
    const entry = bank[stageKey] || QUESTION_BANK.general[stageKey];

    const matchedKw = entry.keywords.filter((kw) => lowerAns.includes(kw.toLowerCase()));
    const starHits = Object.entries(STAR_MARKERS)
      .filter(([, markers]) => markers.some((m) => lowerAns.includes(m)))
      .map(([part]) => part);

    const depthPts = wordCount >= 55 ? 4 : wordCount >= 30 ? 3 : wordCount >= 15 ? 2 : 1;
    const kwPts = Math.min(3, (matchedKw.length / Math.max(1, Math.min(4, entry.keywords.length))) * 3);
    const starPts = Math.min(3, (starHits.length / 4) * 3);
    const qScore = Math.max(1, Math.min(10, Math.round(depthPts + kwPts + starPts)));
    totalScore10 += qScore;

    const feedbackParts: string[] = [];
    if (wordCount < 25) {
      feedbackParts.push(`Answer was brief (${wordCount} words); add concrete detail and context.`);
    } else {
      feedbackParts.push(`Good elaboration (${wordCount} words).`);
    }
    if (matchedKw.length > 0) {
      feedbackParts.push(`Hit relevant concepts: ${matchedKw.slice(0, 4).join(", ")}.`);
    } else {
      feedbackParts.push(`Missing key signals like ${entry.keywords.slice(0, 3).join(", ")}.`);
    }
    const missingStar = Object.keys(STAR_MARKERS)
      .filter((k) => !starHits.includes(k))
      .map((k) => k.toUpperCase());
    if (missingStar.length > 0) {
      feedbackParts.push(`Strengthen STAR structure by adding: ${missingStar.slice(0, 2).join(", ")}.`);
    } else {
      feedbackParts.push("Strong STAR structure with clear outcome.");
    }

    return {
      question,
      user_answer: answer,
      score: qScore,
      feedback: feedbackParts.join(" "),
      ideal_answer: entry.ideal,
    };
  });

  const avgScore100 = Math.max(0, Math.min(100, Math.round((totalScore10 / pairs.length) * 10)));
  return {
    score: avgScore100,
    summary:
      `Structured rubric evaluation across ${pairs.length} answer(s) for ${jobRole} ` +
      `(${category}). Overall score: ${avgScore100}/100. ` +
      "Focus on hitting role-specific technical keywords, quantifying outcomes, and completing all STAR elements.",
    json_report: questionReports,
  };
}
