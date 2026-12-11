"use client"

import Link from "next/link"
import { Loader2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { AgreementChecks, allAgreed, type Agreement } from "@/components/apply/agreement-checks"
import {
  emptyPaymentMethod,
  isBankTransfer,
  isDirectDebit,
  isWallet,
  paymentAuthority,
  paymentMethodLabel,
  PaymentMethodPicker,
  paymentMethodReady,
  type PaymentKind,
} from "@/components/apply/payment-method"
import { chosenTierPlan } from "@/components/apply/plan-options"
import { PrimaryButton } from "@/components/apply/primitives"
import { useApplication } from "@/lib/application/context"
import { advisorWording } from "@/lib/application/advisor"
import { moduleMeta } from "@/lib/config/modules"
import {
  formatMoney,
  PLAN_TITLES,
  practicalLine,
  quoteFor,
  selectedMajors,
  tierFor,
  transferDetailsFor,
} from "@/lib/enrol/pricing"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"
import { finalStepBlockers } from "@/lib/enrol/steps"
import type { ModuleProps } from "./types"

const PROCESSING_MS = 1500

/** Stored on the pay step when the applicant will send a bank transfer after enrolling. */
export const BANK_TRANSFER_METHOD = "bank-transfer"

const PLAN_STEP_PATH = `${ENROL_STEPS_PATH}/plan`

const linkClass = "font-medium text-brand underline-offset-4 hover:underline"

export function PayModule({ onComplete }: ModuleProps) {
  const { app, brand, course, rep, modules, dispatch } = useApplication()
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
        <p>We need these before you can pay:</p>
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
        <p className="font-semibold">Choose how to pay first</p>
        <Link href={PLAN_STEP_PATH} className={`${linkClass} w-fit`}>
          See the payment options
        </Link>
      </div>
    )
  }

  const quote = quoteFor(tier, plan)
  const majors = selectedMajors(course, app)
  const byCall = plan === "contact"
  const advisor = advisorWording(rep)
  const practical = practicalLine(course)
  const kind: PaymentKind = plan === "upfront" ? "one-off" : "instalments"
  const byTransfer = !byCall && isBankTransfer(payment, kind)
  const today = formatMoney(quote.today)

  const authority = byCall ? undefined : paymentAuthority(payment, kind, brand.shortName)
  const agreements: Agreement[] = [
    { id: "truth", label: "What I've told you is true, and I've read the Student Agreement and Privacy Notice." },
    { id: "device", label: "I have a device and internet connection I can study on." },
    ...(authority ? [authority] : []),
  ]
  const ready = allAgreed(agreements, agreed) && (byCall || paymentMethodReady(payment, kind))

  function finishPaid() {
    dispatch({ type: "SET_FIELDS", fields: { paidAt: new Date().toISOString() } })
    onComplete("done", {
      plan: plan as string,
      amount: String(quote.today),
      method: payment.method ?? "",
      methodLabel: paymentMethodLabel(payment, kind),
    })
  }

  function pay() {
    setProcessing(true)
    timer.current = setTimeout(finishPaid, PROCESSING_MS)
  }

  const payLabel = isWallet(payment.method)
    ? `Enrol and pay ${today} with ${paymentMethodLabel(payment, kind)}`
    : isDirectDebit(payment, kind)
      ? `Enrol and pay ${today} by direct debit`
      : `Enrol and pay ${today} today`

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="order-summary" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="order-summary" className="text-sm font-semibold">
            Your order
          </h2>
          {(course.majors?.length ?? 0) > 0 && (
            <Link href="/enrol/build" className={`text-sm ${linkClass}`} aria-label="Change your order">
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
        {practical && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {practical} On campus, by video call, or by sending a recording.
          </p>
        )}
      </section>

      <section aria-labelledby="payment-plan" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="payment-plan" className="text-sm font-semibold">
            How you&apos;re paying
          </h2>
          <Link href={PLAN_STEP_PATH} className={`text-sm ${linkClass}`} aria-label="Change how you're paying">
            Change
          </Link>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Plan</dt>
          <dd className="font-medium">{PLAN_TITLES[plan]}</dd>
          <dt className="text-muted-foreground">Today</dt>
          <dd className="font-medium">{byCall ? "Nothing to pay" : today}</dd>
          {quote.instalments && (
            <>
              <dt className="text-muted-foreground">Then</dt>
              <dd className="font-medium">
                {quote.instalments.count - 1} {quote.instalments.adjective} payments of{" "}
                {formatMoney(quote.instalments.each)}
              </dd>
            </>
          )}
          {!byCall && (
            <>
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-medium">
                {formatMoney(quote.total)}
                {plan === "upfront" && ` (saves ${formatMoney(quote.saving)})`}
              </dd>
            </>
          )}
          {app.offerCode && (
            <>
              <dt className="text-muted-foreground">Offer code</dt>
              <dd className="font-medium">{app.offerCode}, applied at checkout</dd>
            </>
          )}
        </dl>
        {byCall && (
          <p className="text-sm leading-relaxed">
            {advisor.subject} will call you about payment. Nothing is charged until you agree a plan.
          </p>
        )}
      </section>

      {!byCall && (
        <section aria-labelledby="payment-method" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="payment-method" className="text-sm font-semibold">
              Pay with
            </h2>
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
              Test mode, no payment is taken
            </span>
          </div>
          <PaymentMethodPicker
            kind={kind}
            value={payment}
            onChange={setPayment}
            transfer={transferDetailsFor(brand, app)}
          />
        </section>
      )}

      <AgreementChecks items={agreements} checked={agreed} onChange={setAgreed} />

      {byCall ? (
        <PrimaryButton disabled={!ready} onClick={() => onComplete("sent", { plan })}>
          Enrol, {advisor.object} will call me about payment
        </PrimaryButton>
      ) : byTransfer ? (
        <PrimaryButton
          disabled={!ready}
          onClick={() =>
            onComplete("sent", {
              plan,
              amount: String(quote.today),
              method: BANK_TRANSFER_METHOD,
              methodLabel: paymentMethodLabel(payment, kind),
            })
          }
        >
          Enrol, I&apos;ll transfer {today}
        </PrimaryButton>
      ) : (
        <PrimaryButton arrow={false} disabled={!ready || processing} onClick={pay}>
          {processing ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden /> Processing
            </>
          ) : payment.method ? (
            payLabel
          ) : (
            "Choose what to pay with"
          )}
        </PrimaryButton>
      )}
      <p role="status" className="sr-only">
        {processing ? "Processing your payment" : ""}
      </p>
    </div>
  )
}
