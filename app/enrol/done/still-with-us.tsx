import Link from "next/link"
import type { ReactNode } from "react"
import { USI_FOLLOW_UP } from "@/components/apply/modules/au"
import { moduleMeta } from "@/lib/config/modules"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"
import type { Application, ModuleId } from "@/lib/types"

/** Steps where "checking" means a person follows up on an answer, not that a document is being checked. */
const TEAM_REVIEW: ModuleId[] = ["education", "about-you"]

/** `label` names the follow-up when it is about one answer, not the whole step. */
export type FollowUp = { id: ModuleId; note: string; canDoNow: boolean; label?: string }

/** What is still open after submitting. `laterNote` describes a step the applicant set aside. */
export function followUps(app: Application, steps: ModuleId[], laterNote: string): FollowUp[] {
  return steps.flatMap((id): FollowUp[] => {
    const status = app.modules[id]
    if (status === "later") return [{ id, note: laterNote, canDoNow: true }]
    if (status === "checking") {
      return [{ id, note: TEAM_REVIEW.includes(id) ? "the team will review this" : "being checked", canDoNow: false }]
    }
    if (id === "usi" && app.moduleData.usi?.method === USI_FOLLOW_UP) {
      return [{ id, note: "student services will contact you to set one up", canDoNow: false }]
    }
    if (id === "declarations" && app.moduleData.declarations?.digitalFollowUp === "yes") {
      return [{ id, label: "Studying online", note: "a course advisor will follow up to get you set up", canDoNow: false }]
    }
    return []
  })
}

export function StillWithUs({ items, children }: { items: FollowUp[]; children: ReactNode }) {
  if (items.length === 0) return null
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-warning-soft p-4 text-sm leading-relaxed">
      <p className="font-semibold text-warning">Still with us</p>
      <ul className="flex flex-col gap-1">
        {items.map(({ id, note, canDoNow, label }) => (
          <li key={id}>
            {canDoNow ? (
              <Link href={`${ENROL_STEPS_PATH}/${id}`} className="font-medium underline underline-offset-4">
                {label ?? moduleMeta[id].title}
              </Link>
            ) : (
              <span className="font-medium">{label ?? moduleMeta[id].title}</span>
            )}{" "}
            — {note}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">{children}</p>
    </div>
  )
}
