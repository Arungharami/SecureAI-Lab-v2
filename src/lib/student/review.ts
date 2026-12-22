/** Self-rated recall scheduling. Dates are UTC; this is not a graded assessment. */
export type Review = { streak: number; due: string };
const INTERVALS = [1, 3, 7, 14, 30];
export function nextReview(prior: Review | undefined, remembered: boolean, now: Date): Review {
  const streak = remembered ? Math.min((prior?.streak ?? 0) + 1, INTERVALS.length) : 0;
  const days = INTERVALS[Math.max(0, streak - 1)];
  return { streak, due: new Date(now.getTime() + days * 86400000).toISOString().slice(0, 10) };
}
