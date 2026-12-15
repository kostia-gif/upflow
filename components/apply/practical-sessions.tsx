import { formatMoney } from "@/lib/enrol/pricing"
import type { CourseConfig } from "@/lib/types"

type Practical = NonNullable<CourseConfig["practical"]>

/**
 * A cost on top of the plan, so it is stated as plainly as the plan prices are.
 * `compact` is the one-row reminder for the payment summary.
 */
export function PracticalSessions({ practical, compact }: { practical: Practical; compact?: boolean }) {
  const { sessions, each } = practical
  const total = formatMoney(sessions * each)

  if (compact) {
    return (
      <div className="flex items-start justify-between gap-3 border-t border-border pt-3 text-sm">
        <span className="text-pretty text-foreground/80">
          Plus {sessions} practical sessions, paid separately as you take them ({total} in total)
        </span>
        <span className="shrink-0 font-medium">{formatMoney(each)} each</span>
      </div>
    )
  }

  return (
    <section aria-labelledby="practical-sessions" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Not included in your plan
          </p>
          <h2 id="practical-sessions" className="text-base font-semibold">
            {sessions} practical sessions
          </h2>
        </div>
        <div className="flex shrink-0 flex-col items-end text-right">
          <span className="font-heading text-2xl font-semibold leading-tight tracking-tight">{formatMoney(each)}</span>
          <span className="text-xs font-medium text-muted-foreground">each</span>
        </div>
      </div>
      <p className="text-pretty text-sm leading-relaxed text-foreground/80">
        You pay for each session when you take it, not today. That&apos;s {total} across the whole course. Take them
        on campus, by video call, or by sending a recording.
      </p>
    </section>
  )
}
