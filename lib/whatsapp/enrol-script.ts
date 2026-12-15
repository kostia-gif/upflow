import { firstPaymentPeriod, formatMoney, quoteFor, remainingLine } from "@/lib/enrol/pricing"
import { USI_FOLLOW_UP } from "@/lib/enrol/usi"
import type { ModuleId } from "@/lib/types"
import type { Message, Scene, ScriptCtx } from "@/lib/whatsapp/script"

/** Steps the thread can finish by text, in the order it asks them. The rest happen in the browser. */
export const enrolChatModules: ModuleId[] = ["education", "work-goals", "usi", "plan"]

const CONTINUE = "Actually, let's keep going"

/**
 * The enrol-and-pay thread. There is no named advisor: questions go to the course advisor team, who
 * reply in the thread while the student keeps going. The agreement and payment stay in the browser,
 * because the agreement has to be readable and card details are never taken by text.
 */
export function buildEnrolScript(ctx: ScriptCtx): Record<string, Scene> {
  const { firstName, brand, course, tier, webviewHref, doneHref } = ctx
  const entry = course.entry
  if (!tier || !entry) return {}

  const monthly = quoteFor(tier, "monthly")
  const fortnightly = quoteFor(tier, "fortnightly")
  const upfront = quoteFor(tier, "upfront")
  const practical = course.practical
  const practicalNote = practical
    ? `There are also ${practical.sessions} practical sessions at ${formatMoney(practical.each)} each, paid as you take them (${formatMoney(practical.sessions * practical.each)} in total).`
    : ""
  const guaranteeNote = course.guaranteeDays ? `Every plan has a ${course.guaranteeDays}-day money-back guarantee.` : ""
  const lowestQualification = entry.qualifications[entry.qualifications.length - 1]
  const qualificationChoices = (met: string, notMet: string) => [
    { label: `${lowestQualification} or higher`, next: met },
    { label: "A lower certificate", next: notMet },
    { label: "None yet", next: notMet },
  ]

  const webview: Message = {
    kind: "link",
    title: "Continue in your browser",
    body: "Same enrolment, already signed in, no code to type. This link only works from your number.",
    href: webviewHref,
    cta: "Open",
  }

  const planChosen = (id: "monthly" | "fortnightly" | "upfront", reply: string): Scene => ({
    id: `plan-${id}`,
    beat: 2,
    complete: { module: "plan", status: "done", data: { plan: id } },
    fields: { paymentPlan: id },
    messages: [{ kind: "text", from: "assistant", text: `${reply} You can change it before you pay.` }],
    auto: "resume",
  })

  const scenes: Scene[] = [
    {
      id: "intro",
      beat: 0,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Hi ${firstName}, thanks for starting your ${course.shortTitle} enrolment with ${brand.shortName}. Everything you've entered is saved.`,
        },
        { kind: "progress" },
        {
          kind: "text",
          from: "assistant",
          text: "You can answer the next few questions by text right here, or carry on in your browser any time. Your agreement and payment happen in the browser, because we never take card details by text.",
        },
        webview,
      ],
      choices: [
        { label: "Let's keep going", next: "resume" },
        { label: "I've got a question first", next: "ask" },
        { label: "Can I do this later?", next: "later" },
      ],
    },
    {
      id: "ask",
      beat: 1,
      messages: [{ kind: "text", from: "assistant", text: "Sure, what's on your mind? Text it, or pick one." }],
      choices: [
        { label: "What will it cost me?", next: "q-fees" },
        { label: "What if it isn't for me?", next: "q-guarantee" },
        { label: "Can I talk to someone?", next: "human" },
      ],
    },
    {
      id: "q-fees",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `On the monthly plan your first payment is ${formatMoney(monthly.today)}. ${remainingLine(monthly)} Or pay ${formatMoney(upfront.today)} upfront and save ${formatMoney(upfront.saving)}.`,
        },
        ...(practicalNote || guaranteeNote
          ? [{ kind: "text" as const, from: "assistant" as const, text: [practicalNote, guaranteeNote].filter(Boolean).join(" ") }]
          : []),
      ],
      choices: [
        { label: "Got it, let's continue", next: "resume" },
        { label: "How do the practical sessions work?", next: "q-practical" },
        { label: "Can I talk to someone?", next: "human" },
      ],
    },
    {
      id: "q-practical",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: practical
            ? `There are ${practical.sessions} practical sessions during the course. You can take each one on campus, by video call, or by sending a recording. They're ${formatMoney(practical.each)} each and you pay as you take them, so they aren't part of your plan.`
            : "This course has no separate practical sessions to pay for.",
        },
      ],
      choices: [
        { label: "Got it, let's continue", next: "resume" },
        { label: "Can I talk to someone?", next: "human" },
      ],
    },
    {
      id: "q-guarantee",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: course.guaranteeDays
            ? `You have ${course.guaranteeDays} days from enrolling. If it isn't right for you, tell us in that time and we refund everything you've paid.`
            : "A course advisor can talk you through your options if it isn't right for you.",
        },
      ],
      choices: [
        { label: "Good, let's continue", next: "resume" },
        { label: "Can I talk to someone?", next: "human" },
      ],
    },
    {
      id: "human",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "I've passed this to our course advisors. One of them will reply to you here by text. You don't need to wait for them: keep going now and they'll pick up wherever you are.",
        },
      ],
      choices: [
        { label: "Keep going", next: "resume" },
        { label: "I'll wait to hear back", next: "wait-advisor" },
      ],
    },
    {
      id: "wait-advisor",
      beat: 1,
      messages: [
        { kind: "text", from: "assistant", text: "No problem. Everything is saved, and this thread stays open." },
      ],
      choices: [{ label: CONTINUE, next: "resume" }],
    },
    {
      id: "later",
      beat: 1,
      messages: [
        { kind: "text", from: "assistant", text: "No problem, everything is saved. When should I check back in?" },
      ],
      choices: [
        { label: "Tonight", next: "later-tonight" },
        { label: "Tomorrow", next: "later-tomorrow" },
        { label: "Next week", next: "later-week" },
      ],
    },
    ...(["tonight", "tomorrow", "week"] as const).map<Scene>((when) => {
      const label = when === "week" ? "next week" : when
      return {
        id: `later-${when}`,
        beat: 1,
        remind: label,
        messages: [
          { kind: "remind", label: `Reminder set · ${label}` },
          {
            kind: "text",
            from: "assistant",
            text: `Done. I'll text you ${label}. Reply any time before then and we'll pick it straight up.`,
          },
        ],
        choices: [{ label: CONTINUE, next: "resume" }],
      }
    }),
    {
      id: "education",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "First, your education. What's the highest year of school you finished?",
        },
      ],
      choices: [
        { label: entry.schoolLevel, next: "education-quals-met" },
        { label: "Year 11", next: "education-quals" },
        { label: "Year 10 or below", next: "education-quals" },
      ],
    },
    {
      id: "education-quals-met",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "And have you finished any qualifications since school?" }],
      choices: qualificationChoices("education-done-school", "education-done-school"),
    },
    {
      id: "education-quals",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "And have you finished any qualifications since school?" }],
      choices: qualificationChoices("education-done-qualification", "education-experience"),
    },
    {
      id: "education-experience",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `That's fine, there's another way in. Do you have ${entry.minWorkYears} or more years of work history, and are you ${entry.minAge} or older?`,
        },
      ],
      choices: [
        { label: "Yes, both", next: "education-done-experience" },
        { label: "No", next: "education-review" },
      ],
    },
    {
      id: "education-done-school",
      beat: 2,
      complete: { module: "education", status: "done", data: { entry: "met-school", via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Thanks. ${entry.schoolLevel} meets the entry requirement for the ${course.shortTitle}.`,
        },
      ],
      auto: "resume",
    },
    {
      id: "education-done-qualification",
      beat: 2,
      complete: { module: "education", status: "done", data: { entry: "met-qualification", via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Thanks. The qualification you've finished meets the entry requirement for the ${course.shortTitle}.`,
        },
      ],
      auto: "resume",
    },
    {
      id: "education-done-experience",
      beat: 2,
      complete: { module: "education", status: "done", data: { entry: "met-experience", via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Thanks. Your work history meets the entry requirement for the ${course.shortTitle}.`,
        },
      ],
      auto: "resume",
    },
    {
      id: "education-review",
      beat: 2,
      complete: { module: "education", status: "checking", data: { entry: "review", via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Thanks. Our team will review this, and a course advisor will be in touch. You can keep going in the meantime.",
        },
      ],
      auto: "resume",
    },
    {
      id: "work-goals",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "Next, your work. Are you working at the moment?" }],
      choices: [
        { label: "Yes, full-time", next: "work-goals-why" },
        { label: "Yes, part-time", next: "work-goals-why" },
        { label: "Not right now", next: "work-goals-why" },
      ],
    },
    {
      id: "work-goals-why",
      beat: 2,
      capture: "work-goals-done",
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "And in your own words, what do you want to get out of this course? A sentence or two is plenty.",
        },
      ],
      choices: [
        { label: "\u201CI want to move into youth counselling within two years.\u201D", next: "work-goals-done" },
      ],
    },
    {
      id: "work-goals-done",
      beat: 2,
      complete: { module: "work-goals", status: "done", data: { via: "sms" } },
      messages: [{ kind: "text", from: "assistant", text: "Thanks, that's saved with your enrolment." }],
      auto: "resume",
    },
    {
      id: "usi",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Next, your USI. That's your Unique Student Identifier, which everyone studying in Australia needs. Do you have yours?",
        },
      ],
      choices: [
        { label: "Yes, I'll text it", next: "usi-have" },
        { label: "I don't have one", next: "usi-none" },
        { label: "Not sure what that is", next: "usi-what" },
      ],
    },
    {
      id: "usi-what",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "It's a free government number that keeps your training records together. If you've studied in Australia in the last few years, you probably have one.",
        },
      ],
      choices: [
        { label: "I have one, I'll text it", next: "usi-have" },
        { label: "I don't have one", next: "usi-none" },
      ],
    },
    {
      id: "usi-have",
      beat: 2,
      capture: "usi-done",
      messages: [{ kind: "text", from: "assistant", text: "Text it here. It's 10 letters and numbers." }],
      choices: [{ label: "K3PQ7R2M9W", next: "usi-done" }],
    },
    {
      id: "usi-done",
      beat: 2,
      complete: { module: "usi", status: "done", data: { method: "have", via: "sms" } },
      messages: [{ kind: "text", from: "assistant", text: "Got it, thanks." }],
      auto: "resume",
    },
    {
      id: "usi-none",
      beat: 2,
      complete: { module: "usi", status: "done", data: { method: USI_FOLLOW_UP, via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "No problem. Student services will contact you after you enrol to set one up.",
        },
      ],
      auto: "resume",
    },
    {
      id: "plan",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: ["Last one by text: your plan. Nothing is charged here.", guaranteeNote].filter(Boolean).join(" "),
        },
        {
          kind: "text",
          from: "assistant",
          text: [
            `Monthly: first payment ${formatMoney(monthly.today)} ${firstPaymentPeriod(monthly)}. ${remainingLine(monthly)}`,
            `Fortnightly: first payment ${formatMoney(fortnightly.today)} ${firstPaymentPeriod(fortnightly)}. ${remainingLine(fortnightly)}`,
            `Upfront: ${formatMoney(upfront.today)} once, saving ${formatMoney(upfront.saving)}.`,
            practicalNote,
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ],
      choices: [
        { label: "Monthly", next: "plan-monthly" },
        { label: "Fortnightly", next: "plan-fortnightly" },
        { label: "Upfront", next: "plan-upfront" },
        { label: "Talk to me first, or I need an invoice", next: "plan-contact" },
      ],
    },
    planChosen("monthly", "Monthly it is."),
    planChosen("fortnightly", "Fortnightly it is."),
    planChosen("upfront", "Upfront it is."),
    {
      id: "plan-contact",
      beat: 2,
      complete: { module: "plan", status: "done", data: { plan: "contact" } },
      fields: { paymentPlan: "contact" },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "No problem, nothing to pay today. A course advisor will be in touch about other options or an employer invoice. You still finish your enrolment in the browser.",
        },
      ],
      auto: "resume",
    },
    {
      id: "done",
      beat: 3,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `That's everything I can take by text, ${firstName}. What's left happens in your browser: a few questions about you and any support you'd like, your agreement, and locking it in.`,
        },
        {
          kind: "link",
          title: "Finish in your browser",
          body: "Already signed in, no code to type. This link only works from your number.",
          href: webviewHref,
          cta: "Open",
        },
      ],
      choices: [
        { label: "I've finished in the browser", next: "enrolled" },
        { label: "I'll do it later", next: "later" },
      ],
    },
    {
      id: "enrolled",
      beat: 4,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Welcome to ${brand.shortName}, ${firstName}. Check your email for your receipt and everything you need to get started.`,
        },
        {
          kind: "link",
          title: "Your enrolment",
          body: "Your receipt and what happens next.",
          href: doneHref,
          cta: "Open",
        },
        {
          kind: "text",
          from: "assistant",
          text: "Reply here any time and a course advisor will get back to you.",
        },
      ],
    },
    {
      id: "fallback",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "I'm not sure about that one and I'd rather not guess. Want me to pass it to a course advisor?",
        },
      ],
      choices: [
        { label: "Yes, pass it on", next: "human" },
        { label: "No, let's continue", next: "resume" },
      ],
    },
  ]

  return Object.fromEntries(scenes.map((s) => [s.id, s]))
}

/** Keyword routing for anything the student types instead of replying with a number. */
export function routeEnrolFreeText(text: string): string {
  const t = text.toLowerCase()
  if (/practical|session|recording|campus/.test(t)) return "q-practical"
  if (/guarantee|refund|money back|cancel|change my mind/.test(t)) return "q-guarantee"
  if (/fee|cost|price|pay|afford|monthly|fortnight|upfront|invoice|how much/.test(t)) return "q-fees"
  if (/\busi\b|student identifier/.test(t)) return "usi"
  if (/school|year 1[0-2]|education|qualification|certificate|diploma|degree/.test(t)) return "education"
  if (/later|tomorrow|tonight|busy|next week|not now|remind/.test(t)) return "later"
  if (/human|person|someone|advisor|adviser|call|talk|speak/.test(t)) return "human"
  if (/finish|continue|next|go|ok|yes|sure|ready|let's/.test(t)) return "resume"
  return "fallback"
}
