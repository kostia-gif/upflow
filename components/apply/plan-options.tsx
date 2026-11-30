"use client"

import { Check } from "lucide-react"
import { useState } from "react"
import { OptionCards } from "@/components/apply/option-cards"
import { TextLink } from "@/components/apply/primitives"
import { TextField } from "@/components/apply/text-field"
import { useApplication } from "@/lib/application/context"
import { formatMoney, PLAN_TITLES, quoteFor, type PaymentPlan } from "@/lib/enrol/pricing"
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

  const options = [
    {
      id: "monthly",
      title: PLAN_TITLES.monthly,
      tag: "Most popular",
      description: `${formatMoney(tier.monthly)} a month for ${tier.months} months. ${formatMoney(quoteFor(tier, "monthly").total)} in total.`,
    },
    {
      id: "fortnightly",
      title: PLAN_TITLES.fortnightly,
      description: `${formatMoney(tier.fortnightly)} a fortnight for ${tier.fortnights} fortnights. ${formatMoney(quoteFor(tier, "fortnightly").total)} in total.`,
    },
    {
      id: "upfront",
      title: PLAN_TITLES.upfront,
      description: `${formatMoney(tier.upfront)} once. Saves ${formatMoney(quoteFor(tier, "upfront").saving)}.`,
    },
    {
      id: "contact",
      title: PLAN_TITLES.contact,
      description: `${advisor} will call you about other options. Nothing to pay today.`,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <OptionCards
        label="How would you like to pay?"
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
