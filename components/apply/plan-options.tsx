"use client"

import { Check } from "lucide-react"
import { useState } from "react"
import { GuaranteeLine } from "@/components/apply/money-back-guarantee"
import { TextLink } from "@/components/apply/primitives"
import { TextField } from "@/components/apply/text-field"
import { useApplication } from "@/lib/application/context"
import {
  firstPaymentPeriod,
  formatMoney,
  PLAN_TITLES,
  practicalLine,
  quoteFor,
  remainingLine,
  type PaymentPlan,
  type PlanQuote,
} from "@/lib/enrol/pricing"
import type { PricingTier } from "@/lib/types"
import { cn } from "@/lib/utils"

/** The ways to pay for a course priced in tiers. */
export const TIER_PLANS: PaymentPlan[] = ["monthly", "fortnightly", "upfront", "contact"]

export function chosenTierPlan(plan: PaymentPlan | undefined) {
  return plan && TIER_PLANS.includes(plan) ? plan : undefined
}

type PricedPlan = {
  id: PaymentPlan
  quote: PlanQuote
  detail: string
  badge?: { label: string; tone: "brand" | "success" }
}

function RadioDot({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2",
        active ? "border-brand bg-brand text-brand-foreground" : "border-border",
      )}
      aria-hidden
    >
      {active && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  )
}

const cardClass = (active: boolean) =>
  cn(
    "relative flex w-full gap-3 rounded-2xl border-2 bg-card p-4 text-left transition-all active:scale-[0.99]",
    active ? "border-brand bg-brand-soft/40" : "border-border hover:border-foreground/30",
  )

export function PlanOptions({ tier, advisor }: { tier: PricingTier; advisor: string }) {
  const { app, course, dispatch } = useApplication()
  const [codeOpened, setCodeOpened] = useState(false)
  const codeOpen = codeOpened || !!app.offerCode
  const chosen = chosenTierPlan(app.paymentPlan)
  const choose = (id: PaymentPlan) => dispatch({ type: "SET_FIELDS", fields: { paymentPlan: id } })

  const monthly = quoteFor(tier, "monthly")
  const fortnightly = quoteFor(tier, "fortnightly")
  const upfront = quoteFor(tier, "upfront")
  const practical = practicalLine(course)

  const plans: PricedPlan[] = [
    {
      id: "monthly",
      quote: monthly,
      detail: remainingLine(monthly) ?? "",
      badge: { label: "Most popular", tone: "brand" },
    },
    { id: "fortnightly", quote: fortnightly, detail: remainingLine(fortnightly) ?? "" },
    {
      id: "upfront",
      quote: upfront,
      detail: "Paid in full, nothing more to pay.",
      badge: { label: `Save ${formatMoney(upfront.saving)}`, tone: "success" },
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div role="radiogroup" aria-label="Which plan suits you?" className="flex flex-col gap-4">
        {plans.map(({ id, quote, detail, badge }) => {
          const active = chosen === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => choose(id)}
              className={cn(cardClass(active), "items-center")}
            >
              {badge && (
                <span
                  className={cn(
                    "absolute -top-2.5 left-4 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    badge.tone === "brand" ? "bg-brand text-brand-foreground" : "bg-success text-background",
                  )}
                >
                  {badge.label}
                </span>
              )}
              <RadioDot active={active} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-base font-semibold">{PLAN_TITLES[id]}</span>
                <span className="text-pretty text-sm leading-snug text-muted-foreground">{detail}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end text-right">
                <span className="text-xs font-medium text-muted-foreground">
                  {quote.instalments ? "First payment" : "One payment"}
                </span>
                <span className="font-heading text-2xl font-semibold leading-tight tracking-tight">
                  {formatMoney(quote.today)}
                </span>
                <span className="text-xs font-medium text-muted-foreground">{firstPaymentPeriod(quote)}</span>
              </span>
            </button>
          )
        })}

        <div role="presentation" className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          role="radio"
          aria-checked={chosen === "contact"}
          onClick={() => choose("contact")}
          className={cn(cardClass(chosen === "contact"), "items-start")}
        >
          <RadioDot active={chosen === "contact"} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-semibold">{PLAN_TITLES.contact}</span>
            <span className="text-pretty text-sm leading-snug text-muted-foreground">
              Nothing to pay today. {advisor} will be in touch about other options or an employer invoice, and you
              still finish your enrolment here.
            </span>
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {course.guaranteeDays && <GuaranteeLine days={course.guaranteeDays} />}
        {practical && (
          <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
            {practical} On campus, by video call, or by sending a recording.
          </p>
        )}
      </div>

      {codeOpen ? (
        <div className="flex flex-col gap-2">
          <TextField
            label="Offer code"
            value={app.offerCode ?? ""}
            onChange={(v) => {
              setCodeOpened(true)
              dispatch({ type: "SET_FIELDS", fields: { offerCode: v.trim() || undefined } })
            }}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          {app.offerCode && (
            <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-success">
              <Check className="size-4" strokeWidth={3} aria-hidden /> Code applied at checkout
            </p>
          )}
        </div>
      ) : (
        <TextLink onClick={() => setCodeOpened(true)} className="w-fit justify-start">
          I have an offer code
        </TextLink>
      )}
    </div>
  )
}
