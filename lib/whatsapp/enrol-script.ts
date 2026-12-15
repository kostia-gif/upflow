import { formatMoney, quoteFor } from "@/lib/enrol/pricing"
import { USI_FOLLOW_UP } from "@/lib/enrol/usi"
import type { ModuleId } from "@/lib/types"
import { CONTINUE_CHOICE, introChoices, TALK_CHOICE, type Intent, type Scene, type ScriptCtx } from "@/lib/whatsapp/script"

/** Steps the thread can finish by text, in the order it asks them. The rest happen in the browser. */
export const enrolChatModules: ModuleId[] = ["education", "work-goals", "usi", "plan"]

/**
 * The enrol-and-pay thread: one short message per step. A person only steps in when the student
 * asks for one. The agreement and payment stay in the browser, because the agreement has to be
 * readable and card details are never taken by text.
 */
export function buildEnrolScript(ctx: ScriptCtx): Record<string, Scene> {
  const { firstName, brand, course, tier, webviewHref } = ctx
  const entry = course.entry
  if (!tier || !entry) return {}

  const monthly = quoteFor(tier, "monthly")
  const fortnightly = quoteFor(tier, "fortnightly")
  const upfront = quoteFor(tier, "upfront")
  const practical = course.practical
  const practicalNote = practical
    ? `Plus ${practical.sessions} practical sessions at ${formatMoney(practical.each)} each, paid as you take them.`
    : ""
  const guaranteeNote = course.guaranteeDays ? `${course.guaranteeDays}-day money-back guarantee.` : ""
  const lowestQualification = entry.qualifications[entry.qualifications.length - 1]
  const qualificationChoices = (met: string, notMet: string) => [
    { label: `${lowestQualification} or higher`, say: "I did a Cert IV in community services", next: met },
    { label: "A lower certificate", say: "just a Cert II", next: notMet },
    { label: "None yet", say: "nothing since school", next: notMet },
  ]
  const entryMet = (id: string, outcome: string): Scene => ({
    id,
    beat: 2,
    complete: { module: "education", status: "done", data: { entry: outcome, via: "sms" } },
    messages: [{ kind: "text", from: "assistant", text: "Great, that meets the entry requirement." }],
    auto: "resume",
  })
  const planChosen = (id: "monthly" | "fortnightly" | "upfront", reply: string): Scene => ({
    id: `plan-${id}`,
    beat: 2,
    complete: { module: "plan", status: "done", data: { plan: id } },
    fields: { paymentPlan: id },
    messages: [{ kind: "text", from: "assistant", text: reply }],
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
          text: `Hi ${firstName}, it's ${brand.shortName}. Your ${course.shortTitle} enrolment is saved, with a few quick questions left. Shall we do them here?`,
        },
        {
          kind: "link",
          title: "Or finish in your browser",
          body: "Already signed in. No code needed.",
          href: webviewHref,
          cta: "Open",
        },
      ],
      choices: introChoices(),
    },
    {
      id: "ask",
      beat: 1,
      messages: [{ kind: "text", from: "assistant", text: "Sure. What would you like to know?" }],
      choices: [
        { label: "What does it cost?", next: "q-fees" },
        { label: "What if it's not for me?", next: "q-guarantee" },
        TALK_CHOICE,
      ],
    },
    {
      id: "q-fees",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: [
            `Monthly: ${formatMoney(monthly.today)} first payment, ${formatMoney(monthly.total)} in total. Or ${formatMoney(upfront.today)} upfront.`,
            practicalNote,
          ]
            .filter(Boolean)
            .join(" "),
        },
      ],
      choices: [
        CONTINUE_CHOICE,
        TALK_CHOICE,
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
            ? `${practical.sessions} practical sessions: on campus, by video call or by recording. ${formatMoney(practical.each)} each, paid as you take them.`
            : "This course has no separate practical sessions to pay for.",
        },
      ],
      choices: [
        CONTINUE_CHOICE,
        TALK_CHOICE,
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
            ? `You have ${course.guaranteeDays} days. If it's not for you, tell us and we refund everything you've paid.`
            : "An advisor can talk you through your options.",
        },
      ],
      choices: [
        CONTINUE_CHOICE,
        TALK_CHOICE,
      ],
    },
    {
      id: "human",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Done. A course advisor will reply here. You can keep going while you wait.",
        },
      ],
      choices: [
        CONTINUE_CHOICE,
        { label: "I'll wait", next: "wait-advisor" },
      ],
    },
    {
      id: "wait-advisor",
      beat: 1,
      messages: [{ kind: "text", from: "assistant", text: "No problem. Everything is saved." }],
      choices: [CONTINUE_CHOICE],
    },
    {
      id: "later",
      beat: 1,
      messages: [{ kind: "text", from: "assistant", text: "No problem, it's all saved. When should I text you?" }],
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
        messages: [{ kind: "text", from: "assistant", text: `Done. I'll text you ${label}.` }],
        choices: [CONTINUE_CHOICE],
      }
    }),
    {
      id: "education",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "First, school. What's the highest year you finished?" }],
      choices: [
        { label: entry.schoolLevel, say: `finished ${entry.schoolLevel.toLowerCase()} back in 2009`, next: "education-quals-met" },
        { label: "Year 11", say: "left partway through year 11", next: "education-quals" },
        { label: "Year 10 or below", say: "left school after year 10", next: "education-quals" },
      ],
    },
    {
      id: "education-quals-met",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "Any qualifications since school?" }],
      choices: qualificationChoices("education-done-school", "education-done-school"),
    },
    {
      id: "education-quals",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "Any qualifications since school?" }],
      choices: qualificationChoices("education-done-qualification", "education-experience"),
    },
    {
      id: "education-experience",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `No problem. Do you have ${entry.minWorkYears}+ years of work history, and are you ${entry.minAge} or older?`,
        },
      ],
      choices: [
        { label: "Yes, both", say: "I'm 34 and I've worked for ten years", next: "education-done-experience" },
        { label: "No", say: "not really, no", next: "education-review" },
      ],
    },
    entryMet("education-done-school", "met-school"),
    entryMet("education-done-qualification", "met-qualification"),
    entryMet("education-done-experience", "met-experience"),
    {
      id: "education-review",
      beat: 2,
      complete: { module: "education", status: "checking", data: { entry: "review", via: "sms" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Thanks. Our team will review this and an advisor will be in touch. Let's keep going.",
        },
      ],
      auto: "resume",
    },
    {
      id: "work-goals",
      beat: 2,
      messages: [{ kind: "text", from: "assistant", text: "Are you working at the moment?" }],
      choices: [
        { label: "Yes, full-time", say: "yes, full time in aged care", next: "work-goals-why" },
        { label: "Yes, part-time", say: "three days a week at a cafe", next: "work-goals-why" },
        { label: "Not right now", say: "not at the moment", next: "work-goals-why" },
      ],
    },
    {
      id: "work-goals-why",
      beat: 2,
      capture: "work-goals-done",
      messages: [
        { kind: "text", from: "assistant", text: "In a sentence or two, what do you want from this course?" },
      ],
      choices: [
        { label: "\u201CI want to move into youth counselling within two years.\u201D", next: "work-goals-done" },
      ],
    },
    {
      id: "work-goals-done",
      beat: 2,
      complete: { module: "work-goals", status: "done", data: { via: "sms" } },
      messages: [],
      auto: "resume",
    },
    {
      id: "usi",
      beat: 2,
      messages: [
        { kind: "text", from: "assistant", text: "Do you have a USI (Unique Student Identifier)?" },
      ],
      choices: [
        { label: "Yes", say: "yes, got one from TAFE", next: "usi-have" },
        { label: "No", say: "don't think so", next: "usi-none" },
        { label: "What's that?", say: "no idea what that is", next: "usi-what" },
      ],
    },
    {
      id: "usi-what",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "A free government number that keeps your training records together. Do you have one?",
        },
      ],
      choices: [
        { label: "Yes", next: "usi-have" },
        { label: "No", next: "usi-none" },
      ],
    },
    {
      id: "usi-have",
      beat: 2,
      capture: "usi-done",
      messages: [{ kind: "text", from: "assistant", text: "Please send it. It's 10 letters and numbers." }],
      choices: [{ label: "K3PQ7R2M9W", next: "usi-done" }],
    },
    {
      id: "usi-done",
      beat: 2,
      complete: { module: "usi", status: "done", data: { method: "have", via: "sms" } },
      messages: [],
      auto: "resume",
    },
    {
      id: "usi-none",
      beat: 2,
      complete: { module: "usi", status: "done", data: { method: USI_FOLLOW_UP, via: "sms" } },
      messages: [
        { kind: "text", from: "assistant", text: "No problem. Student services will set one up after you enrol." },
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
          text: [
            "Last one: your plan. Nothing is charged by text.",
            `Monthly: ${formatMoney(monthly.today)} first payment, ${formatMoney(monthly.total)} in total`,
            `Fortnightly: ${formatMoney(fortnightly.today)} first payment, ${formatMoney(fortnightly.total)} in total`,
            `Upfront: ${formatMoney(upfront.today)}, saves ${formatMoney(upfront.saving)}`,
            [practicalNote, guaranteeNote].filter(Boolean).join(" "),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ],
      choices: [
        { label: "Monthly", say: "monthly suits me best", next: "plan-monthly" },
        { label: "Fortnightly", say: "I get paid fortnightly, so that", next: "plan-fortnightly" },
        { label: "Upfront", say: "I'd rather pay it all at once", next: "plan-upfront" },
        { label: "Invoice, or talk first", say: "my work is paying, they need an invoice", next: "plan-contact" },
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
          text: "No problem. Nothing to pay today. An advisor will be in touch about an invoice or other options.",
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
          text: `That's all by text, ${firstName}. Your agreement, a few last questions and payment are in your browser.`,
        },
        {
          kind: "link",
          title: "Finish in your browser",
          body: "Already signed in. No code needed.",
          href: webviewHref,
          cta: "Open",
        },
      ],
      choices: [
        { label: "I've finished", say: "all done and paid", next: "enrolled" },
        { label: "Later", say: "I'll do it tonight", next: "later" },
      ],
    },
    {
      id: "enrolled",
      beat: 4,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Welcome to ${brand.shortName}, ${firstName}. Check your email for your receipt and next steps. Reply here any time.`,
        },
      ],
    },
    {
      id: "fallback",
      beat: 1,
      messages: [
        { kind: "text", from: "assistant", text: "Sorry, I didn't catch that. Would you like to talk to an advisor?" },
      ],
      choices: [
        TALK_CHOICE,
        { label: "No, continue", next: "resume" },
      ],
    },
  ]

  return Object.fromEntries(scenes.map((s) => [s.id, s]))
}

export const enrolIntents: Intent[] = [
  { next: "q-fees", when: "asks about cost, price, fees or payment amounts", label: "a question about cost" },
  { next: "q-practical", when: "asks about the practical sessions", label: "a question about practical sessions" },
  { next: "q-guarantee", when: "asks about refunds, cancelling or the money-back guarantee", label: "a question about the guarantee" },
  { next: "human", when: "asks to talk to a person or an advisor", label: "asking for an advisor" },
  { next: "later", when: "wants to stop for now or be reminded later", label: "wanting to come back later" },
  { next: "resume", when: "wants to carry on with the next question", label: "wanting to carry on" },
]

/** Keyword routing for typed replies when the thread is not reading them with AI. */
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
