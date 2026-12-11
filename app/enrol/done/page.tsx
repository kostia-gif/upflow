"use client"

import { useRouter } from "next/navigation"
import { BookOpen, LogIn, PhoneCall, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { AdvisorCard } from "@/components/apply/advisor-card"
import { PAYMENT_DECLINED } from "@/components/apply/modules/pay"
import { Eyebrow, Lede, PrimaryButton, SecondaryButton, TextLink, Title } from "@/components/apply/primitives"
import { StatusTracker } from "@/components/apply/status-tracker"
import { StepFrame } from "@/components/apply/step-frame"
import { advisorWording, replyAnyTime } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { isComplete } from "@/lib/application/reducer"
import { formatMoney, nextPaymentDate, PLAN_TITLES, quoteFor, tierFor } from "@/lib/enrol/pricing"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"
import { addDays, formatDayMonth } from "@/lib/format"
import type { ModuleId } from "@/lib/types"
import { QuickEnrolDone } from "./quick-done"
import { followUps, StillWithUs } from "./still-with-us"

const FINISH_LATER_STEPS: ModuleId[] = ["education", "work-goals", "usi", "support-needs", "about-you", "declarations"]

function EnrolledDone() {
  const router = useRouter()
  const { app, brand, course, rep } = useApplication()
  const firstName = app.firstName?.trim()
  const name = firstName ? `, ${firstName}` : ""
  const email = app.email || "your email"
  const advisor = advisorWording(rep).subject
  const tier = tierFor(course, app)
  const plan = app.paymentPlan
  const quote = tier && plan ? quoteFor(tier, plan) : undefined
  const payment = app.moduleData.pay
  const declined = payment?.issue === PAYMENT_DECLINED
  const paid = !!app.paidAt && !!quote && plan !== "contact" && !declined
  const nextPayment = paid && plan && app.paidAt ? nextPaymentDate(plan, app.paidAt) : undefined
  const guaranteeUntil =
    paid && course.guaranteeDays && app.paidAt ? addDays(course.guaranteeDays, new Date(app.paidAt)) : undefined
  const pending = followUps(app, FINISH_LATER_STEPS, "still to do")

  const nextSteps: { icon: LucideIcon; title: string; detail: string; action?: boolean }[] = [
    {
      icon: LogIn,
      title: "Log in to your learning portal",
      detail: paid
        ? `Your login is on its way to ${email}.`
        : `Your login is sent to ${email} as soon as your first payment is in.`,
      action: paid,
    },
    {
      icon: BookOpen,
      title: "Your first unit: Counselling foundations",
      detail: paid ? "It's open in your portal now." : "It opens in your portal once your first payment is in.",
    },
    paid
      ? {
          icon: PhoneCall,
          title: `${advisor} will check in this week`,
          detail: "A quick call or text to see how you're settling in.",
        }
      : {
          icon: PhoneCall,
          title: `${advisor} will be in touch`,
          detail: declined ? "To get your payment sorted with you." : "About payment, or to arrange an invoice.",
        },
  ]

  return (
    <div className="flex flex-col gap-6 px-5 pb-10 pt-6">
      <div className="flex flex-col gap-3">
        <Eyebrow>{paid ? "You're enrolled" : declined ? "We'll be in touch" : "Enrolment received"}</Eyebrow>
        <Title>
          {paid
            ? `Welcome to ${brand.shortName}${name}. You can start today.`
            : declined
              ? `Thanks${name}. Your enrolment is saved.`
              : `Thanks${name}. Your place is saved.`}
        </Title>
      </div>

      <section aria-labelledby="receipt" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <h2 id="receipt" className="text-sm font-semibold">
          {paid ? "Receipt" : "Payment"}
        </h2>
        {paid && quote && plan ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Paid today</dt>
            <dd className="font-medium">{formatMoney(quote.today)}</dd>
            <dt className="text-muted-foreground">Paid with</dt>
            <dd className="font-medium">{payment?.methodLabel || "Card"}</dd>
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="font-medium">{PLAN_TITLES[plan]}</dd>
            <dt className="text-muted-foreground">Next payment</dt>
            <dd className="font-medium">
              {nextPayment && quote.instalments
                ? `${formatMoney(quote.instalments.each)} on ${formatDayMonth(nextPayment)}`
                : "None, you've paid in full"}
            </dd>
            {guaranteeUntil && (
              <>
                <dt className="text-muted-foreground">Guarantee</dt>
                <dd className="font-medium">Money back until {formatDayMonth(guaranteeUntil)}</dd>
              </>
            )}
          </dl>
        ) : declined ? (
          <>
            <p className="text-pretty text-sm leading-relaxed">
              Your card didn&apos;t go through, so nothing has been charged. It&apos;s often a daily limit or a
              mistyped number. {advisor} will be in touch to sort it out with you, and you don&apos;t need to start
              again.
            </p>
            <SecondaryButton onClick={() => router.push(`${ENROL_STEPS_PATH}/pay`)}>Try another card</SecondaryButton>
          </>
        ) : (
          <p className="text-pretty text-sm leading-relaxed">
            Nothing has been charged. {advisor} will be in touch about payment, or to arrange an invoice if your
            employer is paying.
          </p>
        )}
        {paid && <p className="text-xs text-muted-foreground">Test mode, no payment was taken. A copy goes to {email}.</p>}
      </section>

      <ul className="flex flex-col gap-3">
        {nextSteps.map(({ icon: Icon, title, detail, action }) => (
          <li key={title} className="flex flex-col gap-3 rounded-2xl border border-border p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{title}</span>
                <span className="text-sm leading-snug text-muted-foreground">{detail}</span>
              </span>
            </div>
            {action && (
              <PrimaryButton onClick={() => toast("The learning portal is mocked in this prototype.")}>
                Log in to the portal
              </PrimaryButton>
            )}
          </li>
        ))}
      </ul>

      <StillWithUs items={pending}>
        {pending.some((p) => p.canDoNow)
          ? "Finish these any time in your first two weeks."
          : "Nothing for you to do right now. We'll text you if we need anything."}
      </StillWithUs>

      <AdvisorCard title="Questions before you start?" detail={replyAnyTime(rep, "text")} />

      <div className="flex justify-center">
        <TextLink href="/">Back to {brand.shortName}</TextLink>
      </div>
    </div>
  )
}

const ASSESSMENT_STEPS = ["Submitted", "Being assessed", "Offer", "You accept", "FEE-HELP form", "Enrolled"]

function ApplicationInDone() {
  const { app, brand, rep, modules } = useApplication()
  const firstName = app.firstName?.trim()
  const pending = followUps(app, modules, "still to send")

  return (
    <div className="flex flex-col gap-6 px-5 pb-10 pt-6">
      <div className="flex flex-col gap-3">
        <Eyebrow>Application in</Eyebrow>
        <Title>Thanks{firstName ? `, ${firstName}` : ""}. It&apos;s with admissions now.</Title>
        <Lede>You&apos;ll hear from {advisorWording(rep).object} within two working days.</Lede>
      </div>

      <StatusTracker current="Being assessed" steps={ASSESSMENT_STEPS} />

      <StillWithUs items={pending}>
        Admissions can start without these. We&apos;ll text you about anything still to send.
      </StillWithUs>

      <AdvisorCard title="Questions while you wait?" detail={replyAnyTime(rep, "text")} />

      <div className="flex justify-center">
        <TextLink href="/">Back to {brand.shortName}</TextLink>
      </div>
    </div>
  )
}

function NotFinishedYet({ lede }: { lede: string }) {
  return (
    <StepFrame
      back={false}
      showRep={false}
      showWhatsApp={false}
      eyebrow="Nearly there"
      title="A few steps to go."
      lede={lede}
      secondary={<TextLink href={ENROL_STEPS_PATH}>Back to my steps</TextLink>}
    />
  )
}

export default function EnrolDonePage() {
  const { app, course, modules, hydrated } = useApplication()
  if (!hydrated) return null
  if (course.flow === "online-enrol-pay") {
    if (!isComplete(app, "pay")) {
      return <NotFinishedYet lede="Finish your steps and secure your place, and you can start straight away." />
    }
    return <EnrolledDone />
  }
  if (!isComplete(app, modules[modules.length - 1])) {
    return <NotFinishedYet lede="Finish your steps and submit, and we'll take it from there." />
  }
  return course.flow === "online-three-step" ? <QuickEnrolDone /> : <ApplicationInDone />
}
