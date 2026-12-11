import type { Rep } from "@/lib/types"

/**
 * Who follows up with an applicant. Only someone who spoke to an advisor before applying has one on
 * record, so everyone else hears from the course advisor team, not a named person.
 */
export function advisorWording(rep: Rep | undefined) {
  return rep
    ? { subject: rep.name, object: rep.name }
    : { subject: "A course advisor", object: "a course advisor" }
}

/** Questions go in a reply to a message we already sent, answered when an advisor is free. */
export function replyAnyTime(rep: Rep | undefined, sent: "text" | "message") {
  return `Reply to our ${sent} any time and ${advisorWording(rep).object} will get back to you.`
}
