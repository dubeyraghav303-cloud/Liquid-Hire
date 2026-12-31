"""Structured 5-stage interview state machine, curated rubric bank, and deterministic grader."""

import re
from typing import Dict, List, Tuple

STAGES: List[Tuple[str, str, str]] = [
    ("intro", "INTRO & BACKGROUND", "Focus on a crisp 60s pitch, relevant experience, and motivation."),
    ("resume_drill", "RESUME DEEP-DIVE", "Quantify impact, explain your personal contribution, and note trade-offs."),
    ("technical", "TECHNICAL / PROBLEM SOLVING", "Think aloud, cover edge cases, complexity, and architecture trade-offs."),
    ("behavioral", "BEHAVIORAL (STAR)", "Structure with Situation, Task, Action, and measurable Result."),
    ("closing", "WRAP-UP & Q&A", "Summarize your fit and ask sharp, role-specific questions."),
]

QUESTION_BANK: Dict[str, Dict[str, List[Dict]]] = {
    "frontend": {
        "intro": [
            {
                "prompt": "Give a concise intro covering your frontend experience and the UI project you are most proud of.",
                "keywords": ["react", "typescript", "ui", "performance", "accessibility", "impact"],
                "ideal": "Highlight years/focus in frontend, one shipped product with measurable metrics, and why this role fits.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "Walk through the trickiest UI performance or accessibility issue from your resume and how you measured the fix.",
                "keywords": ["lcp", "cls", "inp", "wcag", "aria", "lighthouse", "profiler", "metrics"],
                "ideal": "Explain root cause, profiling tool used, concrete code fix, and quantified before/after result.",
            }
        ],
        "technical": [
            {
                "prompt": "How do you diagnose and eliminate unnecessary re-renders in a large React application?",
                "keywords": ["memo", "usememo", "usecallback", "profiler", "state", "context", "virtualization"],
                "ideal": "Discuss React DevTools Profiler, colocalizing state, context splitting, memoization trade-offs, and virtualization.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Tell me about a time you disagreed with a designer or backend engineer on a UI spec. How did you resolve it?",
                "keywords": ["situation", "task", "action", "result", "trade-off", "user", "prototype"],
                "ideal": "Use STAR to show empathy, user/data-backed compromise, and clean shipped outcome.",
            }
        ],
        "closing": [
            {
                "prompt": "We are wrapping up. What is one technical standard you always champion on a frontend team, and what questions do you have for us?",
                "keywords": ["testing", "accessibility", "performance", "design system", "quality"],
                "ideal": "State a clear engineering standard and ask thoughtful questions about product, architecture, or team cadence.",
            }
        ],
    },
    "backend": {
        "intro": [
            {
                "prompt": "Give a brief introduction highlighting the backend systems, scale, and APIs you have owned.",
                "keywords": ["api", "database", "latency", "scale", "distributed", "production"],
                "ideal": "State core stack, traffic/data scale handled, and one reliability or performance win.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "Describe a production outage or latency spike you debugged. How did you isolate the root cause and prevent it from recurring?",
                "keywords": ["metrics", "tracing", "logs", "query", "index", "timeout", "postmortem"],
                "ideal": "Walk through observability signals, root cause, mitigation, permanent fix, and alerting added.",
            }
        ],
        "technical": [
            {
                "prompt": "Design a rate limiter for a multi-instance API service. What trade-offs exist between fixed window, sliding window, and token bucket?",
                "keywords": ["redis", "token bucket", "sliding window", "atomic", "burst", "429", "distributed"],
                "ideal": "Compare algorithms, explain shared atomic state (Redis/Lua), burst handling, and Retry-After responses.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Tell me about a time you had to ship under a tight deadline while protecting reliability or security.",
                "keywords": ["situation", "task", "action", "result", "trade-off", "rollback", "monitoring"],
                "ideal": "Show clear scope prioritization using STAR, risk mitigations, and post-launch follow-up.",
            }
        ],
        "closing": [
            {
                "prompt": "Before we close, what makes a backend codebase maintainable after two years of growth, and what would you like to ask me?",
                "keywords": ["tests", "observability", "contracts", "migrations", "simplicity"],
                "ideal": "Highlight clarity, automated tests, schema discipline, and ask concrete questions about infra/on-call.",
            }
        ],
    },
    "fullstack": {
        "intro": [
            {
                "prompt": "Introduce yourself and highlight an end-to-end product feature you took from database schema to live UI.",
                "keywords": ["frontend", "backend", "database", "api", "users", "shipped"],
                "ideal": "Briefly cover stack breadth, ownership across layers, and measurable user outcome.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "Pick one project from your resume and explain the biggest architectural trade-off you made between speed of delivery and scalability.",
                "keywords": ["trade-off", "schema", "caching", "auth", "latency", "iteration"],
                "ideal": "Articulate both options clearly, why you chose one, and how you would evolve it at 10x scale.",
            }
        ],
        "technical": [
            {
                "prompt": "How do you keep client validation, API contracts, and database schemas in sync across a full-stack application?",
                "keywords": ["zod", "schema", "types", "openapi", "migration", "rls", "validation"],
                "ideal": "Cover single source of truth schemas, generated types, transactional migrations, and defense-in-depth auth.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Describe a time you picked up an unfamiliar part of the stack to unblock a release.",
                "keywords": ["situation", "task", "action", "result", "learned", "shipped"],
                "ideal": "Use STAR to show ownership, fast learning strategy, and successful team outcome.",
            }
        ],
        "closing": [
            {
                "prompt": "As we wrap up, what kind of full-stack engineering challenge excites you most right now, and what questions do you have?",
                "keywords": ["ownership", "product", "architecture", "users", "impact"],
                "ideal": "Connect strengths to team goals and ask sharp questions about roadmap and engineering culture.",
            }
        ],
    },
    "data": {
        "intro": [
            {
                "prompt": "Introduce yourself and share a data or ML project that produced a measurable business outcome.",
                "keywords": ["sql", "python", "model", "pipeline", "metric", "impact"],
                "ideal": "Summarize domain focus, tooling, validation rigor, and quantified lift or savings.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "How did you validate the analysis or model from your most recent project before stakeholders relied on it?",
                "keywords": ["baseline", "metric", "validation", "test", "bias", "confidence", "lift"],
                "ideal": "Cover baseline comparison, cross-validation/holdout/experimentation, and assumption checks.",
            }
        ],
        "technical": [
            {
                "prompt": "How would you detect and recover from silent data quality regressions or drift in a daily ETL pipeline?",
                "keywords": ["schema", "null", "distribution", "freshness", "alert", "idempotent", "backfill"],
                "ideal": "Detail schema contracts, freshness/null/drift checks, alerting, and idempotent backfill strategy.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Tell me about a time your data contradicted a stakeholder's intuition. How did you communicate it?",
                "keywords": ["situation", "task", "action", "result", "stakeholder", "visual", "decision"],
                "ideal": "Use STAR to show objectivity, clear storytelling, and how the team reached a better decision.",
            }
        ],
        "closing": [
            {
                "prompt": "We are wrapping up. What distinguishes great data teams from dashboard factories, and what questions do you have?",
                "keywords": ["decision", "reliability", "experimentation", "impact", "ownership"],
                "ideal": "Tie analytics directly to decisions and experimentation, and ask about data maturity and priorities.",
            }
        ],
    },
    "product": {
        "intro": [
            {
                "prompt": "Give a sharp 60-second intro focused on the products you have shipped and how you measure success.",
                "keywords": ["roadmap", "users", "metrics", "growth", "launch", "impact"],
                "ideal": "State product domain, ownership scope, and 1-2 KPI outcomes.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "Walk through a product bet you led that underperformed. What did you learn and change afterward?",
                "keywords": ["hypothesis", "metric", "feedback", "pivot", "learning", "iteration"],
                "ideal": "Show intellectual honesty, root-cause diagnosis, and concrete process improvement.",
            }
        ],
        "technical": [
            {
                "prompt": "A core activation metric dropped 15% week-over-week after a release. How do you investigate and prioritize next steps?",
                "keywords": ["funnel", "segment", "cohort", "rollback", "hypothesis", "experiment", "impact"],
                "ideal": "Start with telemetry sanity check, segment users, check release diff, talk to users, and prioritize fixes.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Tell me about a time you pushed back on a high-priority executive or customer request using evidence.",
                "keywords": ["situation", "task", "action", "result", "trade-off", "alignment", "data"],
                "ideal": "Frame with STAR, quantify opportunity cost, and show cross-functional alignment.",
            }
        ],
        "closing": [
            {
                "prompt": "To close out, what is your framework for deciding what NOT to build, and what questions do you have for us?",
                "keywords": ["prioritization", "impact", "cost", "strategy", "focus"],
                "ideal": "Offer a clear prioritization lens and ask about product strategy and success criteria.",
            }
        ],
    },
    "general": {
        "intro": [
            {
                "prompt": "Give a concise 60-second introduction highlighting your background, strongest projects, and why you are targeting this role.",
                "keywords": ["experience", "project", "impact", "role", "skills", "goal"],
                "ideal": "Present role/focus, 1-2 quantified achievements, and clear alignment with the target role.",
            }
        ],
        "resume_drill": [
            {
                "prompt": "Pick the highest-impact bullet on your resume and walk through what problem existed, what you personally did, and what changed.",
                "keywords": ["problem", "action", "metric", "result", "trade-off", "impact"],
                "ideal": "Separate individual contribution from team effort and quantify the outcome.",
            }
        ],
        "technical": [
            {
                "prompt": "Describe a complex problem you solved recently where there was no obvious right answer. How did you evaluate options?",
                "keywords": ["options", "trade-off", "constraints", "decision", "validation", "risk"],
                "ideal": "Compare alternatives against constraints, explain evaluation criteria, and note lessons learned.",
            }
        ],
        "behavioral": [
            {
                "prompt": "Tell me about a time you disagreed with a teammate on an important decision. How did you resolve it?",
                "keywords": ["situation", "task", "action", "result", "evidence", "compromise", "outcome"],
                "ideal": "Use STAR to show active listening, evidence-based resolution, and healthy collaboration.",
            }
        ],
        "closing": [
            {
                "prompt": "We are wrapping up. What is the single biggest value you will bring in your first 90 days, and what questions do you have for us?",
                "keywords": ["impact", "learning", "execution", "ownership", "team"],
                "ideal": "Give a grounded 90-day focus and ask thoughtful role-specific questions.",
            }
        ],
    },
}

STAR_MARKERS = {
    "situation": ["when i", "at my", "during", "last year", "on a project", "we faced", "situation", "context"],
    "task": ["goal", "task", "needed to", "responsible", "objective", "challenge", "problem was"],
    "action": ["i built", "i led", "i designed", "i implemented", "i worked", "i created", "i refactored", "action", "decided to", "proposed"],
    "result": ["result", "reduced", "increased", "improved", "saved", "launched", "shipped", "%", "percent", "outcome", "users"],
}


def classify_role(job_role: str) -> str:
    lower = (job_role or "").lower()
    if any(k in lower for k in ["frontend", "front-end", "react", "ui engineer", "web developer"]):
        return "frontend"
    if any(k in lower for k in ["backend", "back-end", "api", "systems", "platform", "infrastructure", "devops"]):
        return "backend"
    if any(k in lower for k in ["full stack", "fullstack", "full-stack", "software engineer"]):
        return "fullstack"
    if any(k in lower for k in ["data", "ml", "machine learning", "ai engineer", "analytics"]):
        return "data"
    if any(k in lower for k in ["product", "pm ", "program manager"]):
        return "product"
    return "general"


def get_stage_info(user_turn_count: int) -> dict:
    idx = max(0, min(len(STAGES) - 1, user_turn_count))
    stage_key, stage_label, rubric_hint = STAGES[idx]
    return {
        "stage": stage_key,
        "stage_label": stage_label,
        "stage_index": idx,
        "total_stages": len(STAGES),
        "rubric_hint": rubric_hint,
    }


def _get_question_entry(job_role: str, user_turn_count: int) -> dict:
    category = classify_role(job_role)
    stage_info = get_stage_info(user_turn_count)
    stage_key = stage_info["stage"]
    bank = QUESTION_BANK.get(category, QUESTION_BANK["general"])
    entries = bank.get(stage_key, QUESTION_BANK["general"][stage_key])
    return entries[0]


def get_fallback_question(job_role: str, user_turn_count: int) -> str:
    return _get_question_entry(job_role, user_turn_count)["prompt"]


def build_stage_instruction(job_role: str, user_turn_count: int) -> str:
    info = get_stage_info(user_turn_count)
    entry = _get_question_entry(job_role, user_turn_count)
    kw_list = ", ".join(entry["keywords"])
    return (
        f"\n\nCurrent Interview Stage ({info['stage_index'] + 1}/{info['total_stages']}): "
        f"{info['stage_label']}.\n"
        f"Stage Rubric Focus: {info['rubric_hint']}\n"
        f"Suggested Rubric Keywords to Probe: {kw_list}.\n"
        f"Guide the candidate through this stage naturally in under 3 sentences."
    )


def _pair_qa(history: List[dict]) -> List[Tuple[str, str]]:
    pairs: List[Tuple[str, str]] = []
    last_question = ""
    for item in history:
        role = item.get("role", "user")
        content = str(item.get("content", "")).strip()
        if not content:
            continue
        if role in ("model", "assistant"):
            last_question = content
        else:
            if last_question:
                pairs.append((last_question, content))
                last_question = ""
            else:
                pairs.append(("Introduce yourself and your background.", content))
    return pairs


def deterministic_grade_interview(history: List[dict], job_role: str) -> dict:
    pairs = _pair_qa(history)
    if not pairs:
        return {
            "score": 0,
            "summary": "Interview ended before any candidate answers were recorded. Complete at least 3–5 questions to receive a detailed evaluation.",
            "json_report": [],
        }

    category = classify_role(job_role)
    bank = QUESTION_BANK.get(category, QUESTION_BANK["general"])
    question_reports = []
    total_score_10 = 0.0

    for idx, (question, answer) in enumerate(pairs):
        lower_ans = answer.lower()
        words = re.findall(r"\b\w+\b", answer)
        word_count = len(words)

        stage_key = STAGES[min(idx, len(STAGES) - 1)][0]
        entry = bank.get(stage_key, QUESTION_BANK["general"][stage_key])[0]
        keywords = entry["keywords"]

        matched_kw = [kw for kw in keywords if kw.lower() in lower_ans]
        star_hits = [
            part for part, markers in STAR_MARKERS.items()
            if any(m in lower_ans for m in markers)
        ]

        # Score breakdown out of 10
        depth_pts = 4.0 if word_count >= 55 else 3.0 if word_count >= 30 else 2.0 if word_count >= 15 else 1.0
        kw_pts = min(3.0, (len(matched_kw) / max(1, min(4, len(keywords)))) * 3.0)
        star_pts = min(3.0, (len(star_hits) / 4.0) * 3.0)
        q_score = max(1, min(10, round(depth_pts + kw_pts + star_pts)))
        total_score_10 += q_score

        feedback_parts = []
        if word_count < 25:
            feedback_parts.append(f"Answer was brief ({word_count} words); add concrete detail and context.")
        else:
            feedback_parts.append(f"Good elaboration ({word_count} words).")

        if matched_kw:
            feedback_parts.append(f"Hit relevant concepts: {', '.join(matched_kw[:4])}.")
        else:
            feedback_parts.append(f"Missing key signals like {', '.join(keywords[:3])}.")

        missing_star = [k.upper() for k in STAR_MARKERS if k not in star_hits]
        if missing_star:
            feedback_parts.append(f"Strengthen STAR structure by adding: {', '.join(missing_star[:2])}.")
        else:
            feedback_parts.append("Strong STAR structure with clear outcome.")

        question_reports.append({
            "question": question,
            "user_answer": answer,
            "score": q_score,
            "feedback": " ".join(feedback_parts),
            "ideal_answer": entry["ideal"],
        })

    avg_score_100 = round((total_score_10 / len(pairs)) * 10)
    summary = (
        f"Deterministic rubric evaluation across {len(pairs)} answer(s) for {job_role} "
        f"(category: {category}). Overall score: {avg_score_100}/100. "
        "Focus on hitting role-specific technical keywords, quantifying outcomes, and completing all STAR elements."
    )

    return {
        "score": avg_score_100,
        "summary": summary,
        "json_report": question_reports,
    }
