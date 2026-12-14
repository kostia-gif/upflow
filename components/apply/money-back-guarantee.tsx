import { ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * The money-back guarantee. "feature" is the headline version for screens that sell the decision;
 * "strip" is the compact reminder beside the button that takes payment.
 */
export function MoneyBackGuarantee({
  days,
  size = "strip",
  title,
  detail,
}: {
  days: number
  size?: "strip" | "feature"
  title?: string
  detail?: string
}) {
  const feature = size === "feature"
  const heading = title ?? `${days}-day money-back guarantee.`
  const body = detail ?? `Not for you? Tell us within ${days} days for a full refund.`

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-success-soft",
        feature ? "border-2 border-success/30 p-4" : "px-4 py-3",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-success text-background",
          feature ? "size-12" : "size-9",
        )}
      >
        <ShieldCheck className={feature ? "size-7" : "size-5"} aria-hidden />
      </span>
      {feature ? (
        <div className="flex flex-col gap-0.5">
          <p className="text-pretty font-heading text-lg font-semibold leading-snug">{heading}</p>
          <p className="text-pretty text-sm leading-relaxed text-foreground/80">{body}</p>
        </div>
      ) : (
        <p className="text-pretty text-sm leading-snug">
          <span className="font-semibold">{heading}</span> {body}
        </p>
      )}
    </div>
  )
}

/** A one-line reminder to sit beside a button. */
export function GuaranteeLine({ days }: { days: number }) {
  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-sm font-medium">
      <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
      No risk: {days}-day money-back guarantee
    </p>
  )
}
