import type { EntryRule } from "@/lib/types"

export type ExperienceAnswers = { workHistory: string; ofAge: string }

export const emptyExperience: ExperienceAnswers = { workHistory: "", ofAge: "" }

/** "review" means a person looks at it. The form never turns anyone away. */
export type EntryOutcome = "met-school" | "met-experience" | "review"

export function needsExperienceCheck(rule: EntryRule, schoolLevel: string) {
  return !!schoolLevel && schoolLevel !== rule.schoolLevel
}

/** Undefined until there are enough answers to tell. */
export function entryOutcome(
  rule: EntryRule,
  schoolLevel: string,
  experience: ExperienceAnswers,
): EntryOutcome | undefined {
  if (!schoolLevel) return undefined
  if (schoolLevel === rule.schoolLevel) return "met-school"
  if (!experience.workHistory || !experience.ofAge) return undefined
  return experience.workHistory === "Yes" && experience.ofAge === "Yes" ? "met-experience" : "review"
}
