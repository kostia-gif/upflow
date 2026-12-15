import { ShieldCheck } from "lucide-react"

/** The money-back guarantee as a compact strip, worded for the screen it sits on. */
export function MoneyBackGuarantee({ days, title, detail }: { days: number; title?: string; detail?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success text-background">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      <p className="text-pretty text-sm leading-snug">
        <span className="font-semibold">{title ?? `${days}-day money-back guarantee.`}</span>{" "}
        {detail ?? `Not for you? Tell us within ${days} days for a full refund.`}
      </p>
    </div>
  )
}
