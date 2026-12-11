"use client"

import { chosenTierPlan, PlanOptions } from "@/components/apply/plan-options"
import { PrimaryButton } from "@/components/apply/primitives"
import { useApplication } from "@/lib/application/context"
import { advisorWording } from "@/lib/application/advisor"
import { orderLabel, tierFor } from "@/lib/enrol/pricing"
import type { ModuleProps } from "./types"

export function PlanModule({ onComplete }: ModuleProps) {
  const { app, course, rep } = useApplication()
  const tier = tierFor(course, app)
  const plan = chosenTierPlan(app.paymentPlan)

  if (!tier) {
    return <p className="rounded-2xl bg-muted p-4 text-sm">This course doesn&apos;t have payment options set up.</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm font-semibold">{orderLabel((app.majors ?? []).length)}</p>
      <PlanOptions tier={tier} advisor={advisorWording(rep).subject} />
      <PrimaryButton disabled={!plan} onClick={() => onComplete("done", { plan: plan ?? "" })}>
        Next
      </PrimaryButton>
    </div>
  )
}
