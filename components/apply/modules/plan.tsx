"use client"

import Link from "next/link"
import { MoneyBackGuarantee } from "@/components/apply/money-back-guarantee"
import { chosenTierPlan, PlanOptions } from "@/components/apply/plan-options"
import { PrimaryButton } from "@/components/apply/primitives"
import { advisorWording } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { majorsLabel, tierFor } from "@/lib/enrol/pricing"
import type { ModuleProps } from "./types"

export function PlanModule({ onComplete }: ModuleProps) {
  const { app, course, rep } = useApplication()
  const tier = tierFor(course, app)
  const plan = chosenTierPlan(app.paymentPlan)
  const hasMajors = (course.majors?.length ?? 0) > 0

  if (!tier) {
    return <p className="rounded-2xl bg-muted p-4 text-sm">This course doesn&apos;t have payment options set up.</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-soft px-4 py-3">
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold">{course.title}</span>
          {hasMajors && (
            <span className="text-sm text-foreground/70">{majorsLabel((app.majors ?? []).length)}</span>
          )}
        </div>
        {hasMajors && (
          <Link
            href="/enrol/build"
            className="shrink-0 text-sm font-medium text-brand underline-offset-4 hover:underline"
            aria-label="Change your majors"
          >
            Change
          </Link>
        )}
      </div>
      {course.guaranteeDays && (
        <MoneyBackGuarantee
          days={course.guaranteeDays}
          size="feature"
          title={`${course.guaranteeDays}-day money-back guarantee on every plan`}
          detail={`Whichever you pick, you can change your mind. Tell us within ${course.guaranteeDays} days for a full refund.`}
        />
      )}
      <PlanOptions tier={tier} advisor={advisorWording(rep).subject} />
      <PrimaryButton disabled={!plan} onClick={() => onComplete("done", { plan: plan ?? "" })}>
        Next
      </PrimaryButton>
    </div>
  )
}
