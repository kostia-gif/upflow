import type { Rep } from "@/lib/types"

/**
 * Who follows up with an applicant on the online flows. Only someone who spoke to an advisor before
 * applying has one on record, so everyone else hears from the course advisor team, not a named person.
 */
export function advisorWording(rep: Rep | undefined) {
  return rep
    ? { subject: rep.name, object: rep.name }
    : { subject: "A course advisor", object: "a course advisor" }
}
