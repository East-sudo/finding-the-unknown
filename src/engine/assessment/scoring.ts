export type MasteryState = 'not-yet-explored' | 'introduced' | 'developing' | 'demonstrated' | 'secure'

export interface ScoredItem {
  id: string
  correct: boolean
  firstCorrect: boolean
  hintsUsed: number
  marks: number
  concept: string
  competency: string
}

export interface ScoreBand {
  earned: number
  total: number
  percent: number
}

export interface ScoreSummary {
  earned: number
  total: number
  percent: number
  firstAttemptEarned: number
  firstAttemptPercent: number
  questionsUsingHints: number
  byCompetency: Record<string, ScoreBand>
  byConcept: Record<string, ScoreBand>
}

export interface MasteryEvidence {
  lessonVisits: number
  attempts: number
  /** Hint-light attempts in the recent window (at most one hint). */
  recentIndependent: number
  /** How many of those were correct on the first attempt. */
  recentIndependentFirstCorrect: number
}

/**
 * Mastery uses a recent window of hint-light work so that one incorrect answer
 * does not erase a pattern of understanding, and a single success is not treated as security.
 *
 * - not-yet-explored: the lesson has not been opened and no question has been attempted
 * - introduced: the lesson has been opened, with fewer than two attempts
 * - developing: attempts exist, but there are fewer than three hint-light attempts or
 *   first-attempt accuracy on those attempts is below 70%
 * - demonstrated: at least three hint-light attempts, with first-attempt accuracy at least 70%
 * - secure: at least five hint-light attempts, with first-attempt accuracy at least 85%
 */
export function masteryFromEvidence(evidence: MasteryEvidence): MasteryState {
  if (evidence.lessonVisits <= 0 && evidence.attempts <= 0) return 'not-yet-explored'
  if (evidence.attempts < 2) return 'introduced'
  const independent = evidence.recentIndependent
  const accuracy = independent === 0 ? 0 : evidence.recentIndependentFirstCorrect / independent
  if (independent >= 5 && accuracy >= 0.85) return 'secure'
  if (independent >= 3 && accuracy >= 0.7) return 'demonstrated'
  return 'developing'
}

export function summariseScore(items: readonly ScoredItem[]): ScoreSummary {
  const total = items.reduce((sum, item) => sum + item.marks, 0)
  const earned = items.reduce((sum, item) => sum + (item.correct ? item.marks : 0), 0)
  const firstAttemptEarned = items.reduce((sum, item) => sum + (item.firstCorrect ? item.marks : 0), 0)
  return {
    earned,
    total,
    percent: percentage(earned, total),
    firstAttemptEarned,
    firstAttemptPercent: percentage(firstAttemptEarned, total),
    questionsUsingHints: items.filter((item) => item.hintsUsed > 0).length,
    byCompetency: group(items, 'competency'),
    byConcept: group(items, 'concept'),
  }
}

export function percentage(earned: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((earned / total) * 1000) / 10
}

function group(items: readonly ScoredItem[], key: 'concept' | 'competency'): Record<string, ScoreBand> {
  const bands: Record<string, ScoreBand> = {}
  for (const item of items) {
    const name = item[key]
    const current = bands[name] ?? { earned: 0, total: 0, percent: 0 }
    current.total += item.marks
    if (item.correct) current.earned += item.marks
    current.percent = percentage(current.earned, current.total)
    bands[name] = current
  }
  return bands
}
