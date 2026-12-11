import { ShieldCheck } from "lucide-react"

/** The guarantee, stated once, right where the payment is made. */
export function MoneyBackGuarantee({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success text-background">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      <p className="text-pretty text-sm leading-snug">
        <span className="font-semibold">{days}-day money-back guarantee.</span> Not for you? Tell us within {days}{" "}
        days for a full refund.
      </p>
    </div>
  )
}

/** A one-line mention for screens where the payment isn't being made yet. */
export function GuaranteeLine({ days }: { days: number }) {
  return (
    <p className="flex items-center gap-2 text-sm font-medium">
      <ShieldCheck className="size-5 shrink-0 text-success" aria-hidden />
      {days}-day money-back guarantee on every plan
    </p>
  )
}
