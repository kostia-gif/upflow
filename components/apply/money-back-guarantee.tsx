import { Lock, ShieldCheck, Zap } from "lucide-react"

export function MoneyBackGuarantee({ days }: { days: number }) {
  return (
    <section
      aria-labelledby="guarantee"
      className="flex items-start gap-3 rounded-2xl border-2 border-success/30 bg-success-soft p-4"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success text-background">
        <ShieldCheck className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-0.5">
        <h2 id="guarantee" className="text-base font-semibold leading-snug">
          {days}-day money-back guarantee
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-foreground/80">
          Start today and see how it fits. If it isn&apos;t right for you, tell us within {days} days and we refund
          everything you&apos;ve paid.
        </p>
      </div>
    </section>
  )
}

/** The short reassurances that sit under the button that takes payment. */
export function CheckoutAssurances({ guaranteeDays }: { guaranteeDays?: number }) {
  const items = [
    { icon: Lock, text: "Secure checkout" },
    ...(guaranteeDays ? [{ icon: ShieldCheck, text: `${guaranteeDays}-day money-back guarantee` }] : []),
    { icon: Zap, text: "Start today" },
  ]
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-1">
          <Icon className="size-3.5 text-success" aria-hidden /> {text}
        </li>
      ))}
    </ul>
  )
}
