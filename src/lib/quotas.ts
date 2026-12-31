export type PlanTier = "starter" | "pro";
export type InterviewMode = "ai_pro" | "ai_trial" | "deterministic_free";

export const FREE_AI_INTERVIEW_TRIAL_LIMIT = 1;

export type PlanLimits = {
  tier: PlanTier;
  label: string;
  aiMockInterviewsTotal: number | null; // null = unlimited
  deterministicInterviews: number | null; // null = unlimited
  tailorsPerMonth: number | null; // null = unlimited
  roastsPerMonth: number | null; // null = unlimited
};

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  starter: {
    tier: "starter",
    label: "STARTER",
    aiMockInterviewsTotal: FREE_AI_INTERVIEW_TRIAL_LIMIT,
    deterministicInterviews: null,
    tailorsPerMonth: null,
    roastsPerMonth: null,
  },
  pro: {
    tier: "pro",
    label: "PRO",
    aiMockInterviewsTotal: null,
    deterministicInterviews: null,
    tailorsPerMonth: null,
    roastsPerMonth: null,
  },
};

export function getPlanLimits(tier?: string | null): PlanLimits {
  if (tier?.toLowerCase() === "pro") {
    return PLAN_LIMITS.pro;
  }
  return PLAN_LIMITS.starter;
}

export function hasAiInterviewAccess(
  planTier: string | null | undefined,
  completedInterviews: number
): {
  allowed: boolean;
  mode: InterviewMode;
  trialRemaining: number;
} {
  if (planTier?.toLowerCase() === "pro") {
    return {
      allowed: true,
      mode: "ai_pro",
      trialRemaining: 0,
    };
  }

  const remaining = Math.max(0, FREE_AI_INTERVIEW_TRIAL_LIMIT - completedInterviews);
  if (remaining > 0) {
    return {
      allowed: true,
      mode: "ai_trial",
      trialRemaining: remaining,
    };
  }

  return {
    allowed: false,
    mode: "deterministic_free",
    trialRemaining: 0,
  };
}
