export type PlanTier = "starter" | "pro";

export type PlanLimits = {
  tier: PlanTier;
  label: string;
  interviewsPerWeek: number | null; // null = unlimited
  tailorsPerMonth: number | null;
  roastsPerMonth: number | null;
};

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  starter: {
    tier: "starter",
    label: "STARTER",
    interviewsPerWeek: 3,
    tailorsPerMonth: 5,
    roastsPerMonth: 10,
  },
  pro: {
    tier: "pro",
    label: "PRO",
    interviewsPerWeek: null,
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
