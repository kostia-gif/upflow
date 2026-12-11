"use client"

import { Check } from "lucide-react"
import { useState } from "react"
import { OptionCards, type OptionCard } from "@/components/apply/option-cards"
import { TextLink } from "@/components/apply/primitives"
import { TextField } from "@/components/apply/text-field"
import { useApplication } from "@/lib/application/context"
import {
  firstPaymentPeriod,
  formatMoney,
  PLAN_TITLES,
  quoteFor,
  remainingLine,
  type PaymentPlan,
} from "@/lib/enrol/pricing"
import type { PricingTier } from "@/lib/types"

/** The ways to pay for a course priced in tiers. */
export const TIER_PLANS: PaymentPlan[] = ["monthly", "fortnightly", "upfront", "contact"]

export function chosenTierPlan(plan: PaymentPlan | undefined) {
  return plan && TIER_PLANS.includes(plan) ? plan : undefined
}

export function PlanOptions({ tier, advisor }: { tier: PricingTier; advisor: string }) {
  const { app, dispatch } = useApplication()
  const [codeOpened, setCodeOpened] = useState(false)
  const codeOpen = codeOpened || !!app.offerCode

  const monthly = quoteFor(tier, "monthly")
  const fortnightly = quoteFor(tier, "fortnightly")
  const upfront = quoteFor(tier, "upfront")

  const options: OptionCard[] = [
    {
      id: "monthly",
      title: PLAN_TITLES.monthly,
      tag: "Most popular",
      description: `Your first payment of ${formatMoney(monthly.today)} ${firstPaymentPeriod(monthly)}.`,
      footnote: remainingLine(monthly),
    },
    {
      id: "fortnightly",
      title: PLAN_TITLES.fortnightly,
      description: `Your first payment of ${formatMoney(fortnightly.today)} ${firstPaymentPeriod(fortnightly)}.`,
      footnote: remainingLine(fortnightly),
    },
    {
      id: "upfront",
      title: PLAN_TITLES.upfront,
      description: `One payment of ${formatMoney(upfront.today)}.`,
      footnote: `Paid in full. You save ${formatMoney(upfront.saving)}.`,
    },
    {
      id: "contact",
      title: PLAN_TITLES.contact,
      description: `${advisor} will be in touch about other options, or to arrange an invoice if your employer is paying. Nothing to pay today, and you still finish your enrolment here.`,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <OptionCards
        label="Which plan suits you?"
        value={chosenTierPlan(app.paymentPlan)}
        onChange={(id) => dispatch({ type: "SET_FIELDS", fields: { paymentPlan: id as PaymentPlan } })}
        options={options}
      />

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
