"use client"

import Link from "next/link"
import { Loader2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { AgreementChecks, allAgreed, type Agreement } from "@/components/apply/agreement-checks"
import { CheckoutAssurances, MoneyBackGuarantee } from "@/components/apply/money-back-guarantee"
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
        <p>We need these before you can secure your place:</p>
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

  function secure() {
    setProcessing(true)
    timer.current = setTimeout(settle, PROCESSING_MS)
  }

  const secureLabel = isWallet(payment.method)
    ? `Secure my place with ${paymentMethodLabel(payment)}`
    : `Secure my place · ${today}${quote.instalments ? " today" : ""}`

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="first-payment" className="flex flex-col gap-2 rounded-3xl bg-brand-soft p-5">
        <h2 id="first-payment" className="text-sm font-semibold text-brand">
          {byInvoice ? "Today" : quote.instalments ? "Your first payment" : "One payment and you're in"}
        </h2>
        {byInvoice ? (
          <>
            <p className="font-heading text-3xl font-semibold leading-tight">Nothing to pay today</p>
            <p className="text-pretty text-sm leading-relaxed text-foreground/80">
              {advisor.subject} will be in touch about payment, or to arrange an invoice if your employer is paying.
              Nothing is charged until that&apos;s agreed.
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
        <p className="text-sm text-foreground/80">
          {PLAN_TITLES[plan]}.{" "}
          <Link href={PLAN_STEP_PATH} className={linkClass}>
            Change plan
          </Link>
        </p>
      </section>

      <section aria-labelledby="order-summary" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="order-summary" className="text-sm font-semibold">
            Your enrolment
          </h2>
          {(course.majors?.length ?? 0) > 0 && (
            <Link href="/enrol/build" className={`text-sm ${linkClass}`} aria-label="Change your enrolment">
              Change
            </Link>
          )}
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          <li className="font-semibold">{course.title}</li>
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
        </ul>
        {app.offerCode && <p className="text-sm">Offer code {app.offerCode}, applied at checkout.</p>}
        {practical && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {practical} On campus, by video call, or by sending a recording.
          </p>
        )}
      </section>

      {course.guaranteeDays && <MoneyBackGuarantee days={course.guaranteeDays} />}

      {!byInvoice && (
        <section aria-labelledby="payment-method" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="payment-method" className="text-sm font-semibold">
              Card or wallet
            </h2>
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
              Test mode, no payment is taken
            </span>
          </div>
          <PaymentMethodPicker value={payment} onChange={setPayment} />
          {payment.method === "card" && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Prototype: a card number ending {DECLINED_CARD_ENDING} is declined, to show what happens next.
            </p>
          )}
        </section>
      )}

      {agreements.length > 0 && <AgreementChecks items={agreements} checked={agreed} onChange={setAgreed} />}

      <div className="flex flex-col gap-3">
        {byInvoice ? (
          <PrimaryButton disabled={!ready} onClick={() => onComplete("sent", { plan, issue: "" })}>
            Finalise my enrolment
          </PrimaryButton>
        ) : (
          <PrimaryButton arrow={false} disabled={!ready || processing} onClick={secure}>
            {processing ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden /> Securing your place
              </>
            ) : payment.method ? (
              secureLabel
            ) : (
              "Choose a card or wallet"
            )}
          </PrimaryButton>
        )}
        {!byInvoice && <CheckoutAssurances guaranteeDays={course.guaranteeDays} />}
      </div>
      <p role="status" className="sr-only">
        {processing ? "Securing your place" : ""}
      </p>
    </div>
  )
}
