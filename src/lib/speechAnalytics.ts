export type SpeechMetrics = {
  totalWords: number;
  answerCount: number;
  avgWordsPerAnswer: number;
  wpm: number;
  fillerWordCount: number;
  fillerBreakdown: Record<string, number>;
  proctorFlags: number;
  tabSwitches: number;
  integrityScore: number;
  stageReached: string;
};

export const FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "um", regex: /\bum\b/gi },
  { label: "uh", regex: /\buh\b/gi },
  { label: "like", regex: /\blike\b/gi },
  { label: "you know", regex: /\byou know\b/gi },
  { label: "basically", regex: /\bbasically\b/gi },
  { label: "actually", regex: /\bactually\b/gi },
  { label: "literally", regex: /\bliterally\b/gi },
  { label: "sort of", regex: /\bsort of\b/gi },
  { label: "kind of", regex: /\bkind of\b/gi },
  { label: "i mean", regex: /\bi mean\b/gi },
];

export function computeSpeechMetrics(
  answers: Array<{ text: string; durationSec: number }>,
  proctorFlags: number,
  tabSwitches: number,
  stageReached: string
): SpeechMetrics {
  let totalWords = 0;
  let totalDurationSec = 0;
  let fillerWordCount = 0;
  const fillerBreakdown: Record<string, number> = {};

  for (const ans of answers) {
    const cleaned = (ans.text || "").trim();
    if (!cleaned) continue;
    const words = cleaned.split(/\s+/).filter(Boolean);
    totalWords += words.length;
    totalDurationSec += Math.max(1, ans.durationSec || 0);

    for (const filler of FILLER_PATTERNS) {
      const matches = cleaned.match(filler.regex);
      if (matches && matches.length > 0) {
        fillerWordCount += matches.length;
        fillerBreakdown[filler.label] = (fillerBreakdown[filler.label] ?? 0) + matches.length;
      }
    }
  }

  const answerCount = answers.filter((a) => a.text && a.text.trim().length > 0).length;
  const avgWordsPerAnswer = answerCount > 0 ? Math.round(totalWords / answerCount) : 0;
  const wpm = totalDurationSec > 0 ? Math.round((totalWords / totalDurationSec) * 60) : 0;
  const integrityScore = Math.max(0, 100 - proctorFlags * 10 - tabSwitches * 15);

  return {
    totalWords,
    answerCount,
    avgWordsPerAnswer,
    wpm,
    fillerWordCount,
    fillerBreakdown,
    proctorFlags,
    tabSwitches,
    integrityScore,
    stageReached,
  };
}
