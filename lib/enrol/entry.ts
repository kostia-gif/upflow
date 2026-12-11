import type { EntryRule } from "@/lib/types"

export type ExperienceAnswers = { workHistory: string; ofAge: string }

export const emptyExperience: ExperienceAnswers = { workHistory: "", ofAge: "" }

/** "review" means a person looks at it. The form never turns anyone away. */
export type EntryOutcome = "met-school" | "met-qualification" | "met-experience" | "review"

function hasQualifyingQualification(rule: EntryRule, qualifications: string[]) {
  return rule.qualifications.some((q) => qualifications.includes(q))
}

/**
 * Work history is the last route in, so it is only asked once the school level and finished
 * qualifications are both known and neither meets entry.
 */
export function needsExperienceCheck(rule: EntryRule, schoolLevel: string, qualifications: string[]) {
  return (
    !!schoolLevel &&
    qualifications.length > 0 &&
    schoolLevel !== rule.schoolLevel &&
    !hasQualifyingQualification(rule, qualifications)
  )
}

/** Undefined until there are enough answers to tell. */
export function entryOutcome(
  rule: EntryRule,
  schoolLevel: string,
  qualifications: string[],
  experience: ExperienceAnswers,
): EntryOutcome | undefined {
  if (schoolLevel === rule.schoolLevel) return "met-school"
  if (hasQualifyingQualification(rule, qualifications)) return "met-qualification"
  if (!needsExperienceCheck(rule, schoolLevel, qualifications)) return undefined
  if (!experience.workHistory || !experience.ofAge) return undefined
  return experience.workHistory === "Yes" && experience.ofAge === "Yes" ? "met-experience" : "review"
}
