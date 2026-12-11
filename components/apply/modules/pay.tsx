"use client"

import Link from "next/link"
import { ChevronDown, Loader2, Lock } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { AgreementChecks, allAgreed, type Agreement } from "@/components/apply/agreement-checks"
import { MoneyBackGuarantee } from "@/components/apply/money-back-guarantee"
import {
  cardIsDeclined,
  DECLINED_CARD_ENDING,
  emptyPaymentMethod,
  isWallet,
  paymentAuthority,
  paymentMethodLabel,
  PaymentMethodPicker,
  paymentMethodReady,
} from "@/components/apply/payment-method"
import { chosenTierPlan } from "@/components/apply/plan-options"
import { PrimaryButton } from "@/components/apply/primitives"
import { advisorWording } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { moduleMeta } from "@/lib/config/modules"
import {
  firstPaymentPeriod,
  formatMoney,
  PLAN_TITLES,
  practicalLine,
  quoteFor,
  remainingLine,
  selectedMajors,
  tierFor,
} from "@/lib/enrol/pricing"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"
import { finalStepBlockers } from "@/lib/enrol/steps"
import type { ModuleProps } from "./types"

const PROCESSING_MS = 1500

/** Stored on this step when the card didn't go through; the finish screen picks up from there. */
export const PAYMENT_DECLINED = "declined"

const PLAN_STEP_PATH = `${ENROL_STEPS_PATH}/plan`

const linkClass = "font-medium text-brand underline-offset-4 hover:underline"

export function PayModule({ onComplete }: ModuleProps) {
  const { app, course, rep, modules, dispatch } = useApplication()
  const [payment, setPayment] = useState(emptyPaymentMethod)
  const [agreed, setAgreed] = useState<Record<string, boolean>>({})
  const [processing, setProcessing] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const blockers = finalStepBlockers(app, course, modules)
  const tier = tierFor(course, app)
  const plan = chosenTierPlan(app.paymentPlan)

  if (blockers.length > 0) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
        <p className="font-semibold">A couple of things first</p>
        <p>We need these before you can start:</p>
        <ul className="flex flex-col gap-1">
          {blockers.map((m) => (
            <li key={m}>
              <Link href={`${ENROL_STEPS_PATH}/${m}`} className={linkClass}>
                {moduleMeta[m].title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (!tier || !plan) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-sm leading-relaxed">
        <p className="font-semibold">Choose your plan first</p>
        <Link href={PLAN_STEP_PATH} className={`${linkClass} w-fit`}>
          See the plans
        </Link>
      </div>
    )
  }

  const quote = quoteFor(tier, plan)
  const majors = selectedMajors(course, app)
  const byInvoice = plan === "contact"
  const advisor = advisorWording(rep)
  const practical = practicalLine(course)
  const today = formatMoney(quote.today)
  const remaining = remainingLine(quote)
  const enrolmentLine = [
    PLAN_TITLES[plan],
    majors.length > 0 ? `${majors.length} major${majors.length === 1 ? "" : "s"}` : undefined,
    app.offerCode ? `code ${app.offerCode}` : undefined,
  ]
    .filter(Boolean)
    .join(" · ")

  const authority = byInvoice ? undefined : paymentAuthority(payment)
  const agreements: Agreement[] = authority ? [authority] : []
  const ready = allAgreed(agreements, agreed) && (byInvoice || paymentMethodReady(payment))

  function settle() {
    const attempt = {
      plan: plan as string,
      amount: String(quote.today),
      method: payment.method ?? "",
      methodLabel: paymentMethodLabel(payment),
    }
    if (cardIsDeclined(payment)) {
      onComplete("sent", { ...attempt, issue: PAYMENT_DECLINED })
      return
    }
    dispatch({ type: "SET_FIELDS", fields: { paidAt: new Date().toISOString() } })
    onComplete("done", { ...attempt, issue: "" })
  }

  function start() {
    setProcessing(true)
    timer.current = setTimeout(settle, PROCESSING_MS)
  }

  const startLabel = isWallet(payment.method)
    ? `Start my course with ${paymentMethodLabel(payment)}`
    : `Start my course · ${today}${quote.instalments ? " today" : ""}`

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="first-payment" className="overflow-hidden rounded-3xl border border-border">
        <div className="flex flex-col gap-1.5 bg-brand-soft p-5">
          <h2 id="first-payment" className="text-sm font-semibold text-brand">
            {byInvoice ? "Today" : quote.instalments ? "Your first payment" : "One payment and you're in"}
          </h2>
          {byInvoice ? (
            <>
              <p className="font-heading text-3xl font-semibold leading-tight">Nothing to pay today</p>
              <p className="text-pretty text-sm leading-relaxed text-foreground/80">
                {advisor.subject} will be in touch about payment, or to arrange an invoice if your employer is paying.
              </p>
            </>
          ) : (
            <>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-heading text-5xl font-semibold leading-none tracking-tight">{today}</span>
                <span className="text-base font-medium text-foreground/80">{firstPaymentPeriod(quote)}</span>
              </p>
              <p className="text-pretty text-sm leading-relaxed text-foreground/80">
                {remaining ?? `Paid in full. You save ${formatMoney(quote.saving)} by paying upfront.`}
              </p>
            </>
          )}
        </div>
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-semibold">{course.title}</span>
              <span className="text-pretty text-sm text-muted-foreground">{enrolmentLine}</span>
            </div>
            <Link href={PLAN_STEP_PATH} className={`shrink-0 text-sm ${linkClass}`}>
              Change plan
            </Link>
          </div>
          {majors.length > 0 && (
            <details className="group">
              <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-sm font-medium text-brand [&::-webkit-details-marker]:hidden">
                Your majors
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="flex flex-col gap-2 pt-3 text-sm">
                {majors.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-3">
                    <span className="text-pretty">{m.title}</span>
                    {m.free && (
                      <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                        Free
                      </span>
                    )}
                  </li>
                ))}
                <li>
                  <Link href="/enrol/build" className={linkClass}>
                    Change majors
                  </Link>
                </li>
              </ul>
            </details>
          )}
          {practical && <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{practical}</p>}
        </div>
      </section>

      {!byInvoice && (
        <section aria-labelledby="payment-method" className="flex flex-col gap-3">
          <h2 id="payment-method" className="text-base font-semibold">
            How would you like to pay?
          </h2>
          <PaymentMethodPicker value={payment} onChange={setPayment} />
        </section>
      )}

      {agreements.length > 0 && <AgreementChecks items={agreements} checked={agreed} onChange={setAgreed} />}

      <div className="flex flex-col gap-3">
        {course.guaranteeDays && <MoneyBackGuarantee days={course.guaranteeDays} />}
        {byInvoice ? (
          <PrimaryButton disabled={!ready} onClick={() => onComplete("sent", { plan, issue: "" })}>
            Finalise my enrolment
          </PrimaryButton>
        ) : (
          <PrimaryButton arrow={false} disabled={!ready || processing} onClick={start}>
            {processing ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden /> Getting you started
              </>
            ) : payment.method ? (
              startLabel
            ) : (
              "Choose how to pay"
            )}
          </PrimaryButton>
        )}
        {!byInvoice && (
          <p className="flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              Secure checkout. Test mode, no payment is taken.
              {payment.method === "card" && ` A card ending ${DECLINED_CARD_ENDING} is declined.`}
            </span>
          </p>
        )}
      </div>
      <p role="status" className="sr-only">
        {processing ? "Getting you started" : ""}
      </p>
    </div>
  )
}
