"use client"

import Link from "next/link"
import { CreditCard, LogIn, PhoneCall, type LucideIcon } from "lucide-react"
import { Eyebrow, Lede, TextLink, Title } from "@/components/apply/primitives"
import { AdvisorCard } from "@/components/apply/advisor-card"
import { useApplication } from "@/lib/application/context"
import { advisorWording, replyAnyTime } from "@/lib/application/advisor"
import { PLAN_TITLES, planPriceLine } from "@/lib/enrol/pricing"
import { ENROL_STEPS_PATH } from "@/lib/enrol/routes"

/** The three-step flow ends with an application, not a charge: a person calls before any payment is taken. */
export function QuickEnrolDone() {
  const { app, brand, course, rep } = useApplication()
  const firstName = app.firstName?.trim()
  const advisor = advisorWording(rep).subject
  const plan = app.paymentPlan
  const price = plan ? planPriceLine(course, plan) : undefined
  const method = app.moduleData.pay?.methodLabel
  const idStillToSend = app.moduleData["further-info"]?.idPhoto === "later"
  const usiFollowUp = app.moduleData["further-info"]?.usiFollowUp === "yes"

  const nextSteps: { icon: LucideIcon; title: string; detail: string }[] = [
    {
      icon: PhoneCall,
      title: `${advisor} calls you`,
      detail: "To check the course is right for you and answer anything you want to ask.",
    },
    { icon: CreditCard, title: "Your payment is taken", detail: "Only after that call, and the way you chose." },
    {
      icon: LogIn,
      title: "Your login arrives",
      detail: `Sent to ${app.email || "your email"}, so you can start straight away.`,
    },
  ]

  return (
    <div className="flex flex-col gap-6 px-5 pb-10 pt-6">
      <div className="flex flex-col gap-3">
        <Eyebrow>Application in</Eyebrow>
        <Title>
          Thanks{firstName ? `, ${firstName}` : ""}. {advisor} will call you next.
        </Title>
        <Lede>Nothing is charged until you&apos;ve spoken and you&apos;re happy the course is right for you.</Lede>
      </div>

      <section aria-labelledby="quick-summary" className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <h2 id="quick-summary" className="text-sm font-semibold">
          What you chose
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Course</dt>
          <dd className="font-medium">{course.title}</dd>
          {plan && (
            <>
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="font-medium">
                {PLAN_TITLES[plan]}
                {price ? `, ${price}` : ""}
              </dd>
            </>
          )}
          {method && (
            <>
              <dt className="text-muted-foreground">Paying with</dt>
              <dd className="font-medium">{method}</dd>
            </>
          )}
        </dl>
      </section>

      <ol className="flex flex-col gap-3">
        {nextSteps.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex items-start gap-3 rounded-2xl border border-border p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{title}</span>
              <span className="text-sm leading-snug text-muted-foreground">{detail}</span>
            </span>
          </li>
        ))}
      </ol>

      {(idStillToSend || usiFollowUp) && (
        <div className="flex flex-col gap-1 rounded-2xl bg-warning-soft p-4 text-sm leading-relaxed">
          <p className="font-semibold text-warning">Still with us</p>
          <ul className="flex flex-col gap-1">
            {idStillToSend && (
              <li>
                <Link href={`${ENROL_STEPS_PATH}/further-info`} className="font-medium underline underline-offset-4">
                  Photo ID
                </Link>{" "}
                — still to send. We&apos;ll text you a reminder.
              </li>
            )}
            {usiFollowUp && (
              <li>
                <span className="font-medium">Your USI</span> — student services will contact you to set one up.
              </li>
            )}
          </ul>
        </div>
      )}

      <AdvisorCard title="Questions before your call?" detail={replyAnyTime(rep, "text")} />

      <div className="flex justify-center">
        <TextLink href="/">Back to {brand.shortName}</TextLink>
      </div>
    </div>
  )
}
