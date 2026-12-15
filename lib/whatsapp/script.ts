import { advisorWording } from "@/lib/application/advisor"
import type { Application, BrandConfig, CourseConfig, ModuleId, PricingTier, Rep } from "@/lib/types"

/** Every message is the school's assistant or the student. A person only steps in when the student asks. */
export type Sender = "assistant" | "me"

export type Channel = "whatsapp" | "sms"

export type Message =
  | { kind: "text"; from: Sender; text: string }
  | { kind: "attachment"; from: "me"; name: string; meta: string; image?: boolean; preview?: string }
  | { kind: "doc"; title: string; lines: string[] }
  | { kind: "signed"; from: "me"; name: string; image?: string }
  | { kind: "link"; title: string; body: string; href: string; cta: string }

export type Choice = {
  label: string
  next: string
  /** How a student might put this in their own words, shown as the example reply when AI reads replies. */
  say?: string
}

/** Beats 0 and 1 are the hello and questions; the enrolment's own steps start here. */
const FIRST_STEP_BEAT = 2

export const TALK_CHOICE: Choice = { label: "Talk to an advisor", say: "can I talk to a real person?", next: "human" }
export const CONTINUE_CHOICE: Choice = { label: "Let's keep going", say: "ok, let's keep going", next: "resume" }
const INTRO_CHOICES: Choice[] = [
  { label: "Yes, let's go", say: "yep, I've got a few minutes", next: "resume" },
  { label: "I have a question", say: "can I ask something first?", next: "ask" },
  { label: "Not now", say: "bit busy right now", next: "later" },
]

export function introChoices() {
  return INTRO_CHOICES
}

/** A choice whose `next` starts with this opens a sheet instead of playing a scene. */
export const SHEET_PREFIX = "sheet:"

export type Sheet = "upload" | "transcript" | "sign"

/**
 * What the student can reply once a scene has played. SMS cannot carry a signature pad,
 * so there the agreement is signed through a link and the student says when it's done.
 */
export function repliesFor(scene: Scene, channel: Channel): Choice[] {
  const own: Choice[] = !scene.sheet
    ? (scene.choices ?? [])
    : channel === "sms"
      ? [{ label: "I've signed it", say: "all signed", next: "signed" }]
      : [{ label: "Open the agreement", next: `${SHEET_PREFIX}${scene.sheet}` }]
  // Every step of the enrolment itself can be handed to a person; nobody joins unless the student asks.
  const isStep = scene.beat >= FIRST_STEP_BEAT && own.length > 0
  return isStep && !own.some((c) => c.next === TALK_CHOICE.next) ? [...own, TALK_CHOICE] : own
}

export type Scene = {
  id: string
  messages: Message[]
  choices?: Choice[]
  /** Continue straight into another scene once the messages have played. */
  auto?: string
  /** Treat anything the student types next as their answer and continue to this scene. */
  capture?: string
  /** The agreement is signed after these messages: on a pad in WhatsApp, through a link by SMS. */
  sheet?: "sign"
  /** Mark a module in the shared application state when this scene plays. */
  complete?: { module: ModuleId; status: "done" | "checking" | "sent"; data?: Record<string, string> }
  /** Set answers that live on the application itself, not on a step, when this scene plays. */
  fields?: Partial<Application>
  /** Skip this module for the rest of the thread — the student has chosen to do it later. */
  defer?: ModuleId
  remind?: string
  /** Storytelling beat this scene belongs to, for the explainer panel. */
  beat: number
}

/** Something a student may raise at any point, whatever they were last asked. */
export type Intent = {
  next: string
  /** Completes "the student …", for the model that reads free-text replies. */
  when: string
  /** How the thread describes what it understood, e.g. "a question about cost". */
  label: string
}

export type ScriptCtx = {
  firstName: string
  brand: BrandConfig
  course: CourseConfig
  /** The student's own advisor, when they have one. Otherwise requests go to the advisor team. */
  rep?: Rep
  /** What the student's course costs on each plan, for courses that are paid for at enrolment. */
  tier?: PricingTier
  campus: string
  holdUntil: string
  webviewHref: string
  doneHref: string
  /** Titles of steps the chat does not cover, still to do in the browser or later in the thread. */
  remaining: string[]
}

export function joinList(items: string[]) {
  if (items.length <= 1) return items.join("")
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

/** Modules the chat can finish, in the order the assistant offers them. */
export const chatModules: ModuleId[] = ["identity", "money", "school-record", "credit", "statement", "sign"]

/** The application thread: details, documents and the signature all happen in the chat. */
export function buildScript(ctx: ScriptCtx): Record<string, Scene> {
  const { firstName, brand, course, rep, campus, holdUntil, webviewHref, doneHref, remaining } = ctx
  const au = brand.country === "AU"
  const advisor = advisorWording(rep).subject
  const leftover = remaining.length
    ? ` ${remaining.length} short ${remaining.length === 1 ? "step is" : "steps are"} left in your browser: ${joinList(remaining.map((r) => r.toLowerCase()))}.`
    : ""
  const yourEnrolment: Message = {
    kind: "link",
    title: "Your enrolment",
    body: "Orientation, what to bring and your agreement.",
    href: doneHref,
    cta: "Open",
  }

  const scenes: Scene[] = [
    {
      id: "intro",
      beat: 0,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Hi ${firstName}, it's ${brand.shortName}. Your ${course.shortTitle} application is saved and your place is held until ${holdUntil}. Shall we finish it here?`,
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
        { label: "How do placements work?", next: "q-placement" },
        { label: "What will it cost?", next: "q-fees" },
        TALK_CHOICE,
      ],
    },
    {
      id: "q-placement",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Work placement is arranged with you in the second half of the course, with partner employers near ${campus}.`,
        },
      ],
      choices: [
        CONTINUE_CHOICE,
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
          text: `${course.fee}. ${au ? "Most students use FEE-HELP" : "Most students use a StudyLink loan"}, so there's nothing to pay up front.`,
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
          text: `Done. ${advisor} will reply here. You can keep going while you wait.`,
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
      messages: [
        { kind: "text", from: "assistant", text: `No problem. Your place is held until ${holdUntil}.` },
      ],
      choices: [CONTINUE_CHOICE],
    },
    {
      id: "later",
      beat: 1,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `No problem. Your place is held until ${holdUntil}. When should I message you?`,
        },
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
        messages: [{ kind: "text", from: "assistant", text: `Done. I'll message you ${label}.` }],
        choices: [CONTINUE_CHOICE],
      }
    }),
    {
      id: "identity",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `First, is this you? Sarah Jane Bilkey, born ${au ? "14 May 1991" : "14 May 2008"}.`,
        },
      ],
      choices: [
        { label: "Yes, that's me", say: "yep that's me", next: "identity-confirmed" },
        { label: "Something's wrong", say: "my birthday is wrong", next: "identity-fix" },
      ],
    },
    {
      id: "identity-confirmed",
      beat: 2,
      complete: {
        module: "identity",
        status: "done",
        data: { method: "confirmed", name: "Sarah Jane Bilkey", dob: au ? "14 May 1991" : "14 May 2008" },
      },
      messages: [],
      auto: "resume",
    },
    {
      id: "identity-fix",
      beat: 2,
      capture: "identity-confirmed",
      messages: [
        { kind: "text", from: "assistant", text: "No problem. Send me the correct name or date of birth." },
      ],
      choices: [{ label: "Actually, it's correct", next: "identity-confirmed" }],
    },
    {
      id: "money",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: `Next, fees (${course.fee}). Nothing to pay today. How do you plan to cover them?`,
        },
      ],
      choices: [
        { label: au ? "FEE-HELP" : "StudyLink loan", say: "probably a student loan", next: "money-loan" },
        { label: "Paying myself", say: "I'll pay it myself", next: "money-self" },
        { label: "Not sure yet", say: "haven't worked that out yet", next: "money-unsure" },
      ],
    },
    {
      id: "money-loan",
      beat: 2,
      complete: { module: "money", status: "done", data: { funding: "loan" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: au ? "Good. We'll send your FEE-HELP form after enrolment." : "Good. We'll send your StudyLink link after enrolment.",
        },
      ],
      auto: "resume",
    },
    {
      id: "money-self",
      beat: 2,
      complete: { module: "money", status: "done", data: { funding: "self" } },
      messages: [{ kind: "text", from: "assistant", text: "No problem. We'll send a payment plan after enrolment." }],
      auto: "resume",
    },
    {
      id: "money-unsure",
      beat: 2,
      complete: { module: "money", status: "checking", data: { funding: "other" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "That's fine. An advisor will send you the options. Nothing to decide today.",
        },
      ],
      auto: "resume",
    },
    {
      id: "school-record",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Next, your academic transcript. Send a photo and I'll read it for you.",
        },
      ],
      choices: [
        { label: "Send it now", say: "sending a photo now", next: `${SHEET_PREFIX}transcript` },
        { label: "Later", say: "I don't have it on me", next: "school-record-later" },
      ],
    },
    {
      id: "school-record-read",
      beat: 2,
      complete: { module: "school-record", status: "checking", data: { transcript: "uploaded" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: au
            ? "Got it: Bachelor of Psychology, University of Queensland, 2014. A course specialist will confirm."
            : "Got it: NCEA Level 3 with Merit, 2023. A course specialist will confirm.",
        },
      ],
      auto: "resume",
    },
    {
      id: "school-record-later",
      beat: 2,
      defer: "school-record",
      messages: [{ kind: "text", from: "assistant", text: "No problem. Send it any time." }],
      auto: "resume",
    },
    {
      id: "credit",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Next, credit for past work or study. A CV could shorten your course. Got one handy?",
        },
      ],
      choices: [
        { label: "Send it now", say: "yes, I'll send my CV", next: `${SHEET_PREFIX}upload` },
        { label: "Later", say: "not on this phone, later", next: "credit-later" },
      ],
    },
    {
      id: "credit-read",
      beat: 2,
      complete: { module: "credit", status: "checking", data: { cv: "uploaded" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Got it. I can see three years as a youth support worker. A course specialist will confirm what counts.",
        },
      ],
      auto: "resume",
    },
    {
      id: "credit-later",
      beat: 2,
      defer: "credit",
      messages: [{ kind: "text", from: "assistant", text: "No worries. Send it whenever." }],
      auto: "resume",
    },
    {
      id: "statement",
      beat: 2,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Nearly there: three quick questions about why counselling. A sentence each.",
        },
      ],
      choices: [
        { label: "OK", say: "sure, go ahead", next: "statement-q1" },
        { label: "Later", say: "can we do that another time?", next: "statement-later" },
      ],
    },
    {
      id: "statement-q1",
      beat: 2,
      capture: "statement-q2",
      messages: [{ kind: "text", from: "assistant", text: "1 of 3. What draws you to counselling?" }],
      choices: [{ label: "\u201CSupporting people through hard times is what I keep coming back to.\u201D", next: "statement-q2" }],
    },
    {
      id: "statement-q2",
      beat: 2,
      capture: "statement-q3",
      messages: [{ kind: "text", from: "assistant", text: "2 of 3. Tell me about a time you supported someone." }],
      choices: [{ label: "\u201CI helped a colleague through burnout, and it changed how I listen.\u201D", next: "statement-q3" }],
    },
    {
      id: "statement-q3",
      beat: 2,
      capture: "statement-done",
      messages: [{ kind: "text", from: "assistant", text: "3 of 3. Where do you want to be in five years?" }],
      choices: [{ label: "\u201CWorking as a registered counsellor in community health.\u201D", next: "statement-done" }],
    },
    {
      id: "statement-done",
      beat: 2,
      complete: { module: "statement", status: "done", data: { method: "three-questions" } },
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: "Thanks. That's your personal statement. You can edit it before it's submitted.",
        },
      ],
      auto: "resume",
    },
    {
      id: "statement-later",
      beat: 2,
      defer: "statement",
      messages: [{ kind: "text", from: "assistant", text: "All good. It's only three short questions when you're ready." }],
      auto: "resume",
    },
    {
      id: "sign",
      beat: 3,
      messages: [
        { kind: "text", from: "assistant", text: `Last step, ${firstName}: your enrolment agreement.` },
        {
          kind: "doc",
          title: `Enrolment agreement · ${course.shortTitle}`,
          lines: [`${campus} campus`, course.fee, `Place held until ${holdUntil}`],
        },
      ],
      sheet: "sign",
    },
    {
      id: "signed",
      beat: 4,
      complete: { module: "sign", status: "done" },
      messages: [
        { kind: "text", from: "assistant", text: `Signed.${leftover || ` You're enrolled, ${firstName}.`}` },
        yourEnrolment,
      ],
    },
    {
      id: "done",
      beat: 4,
      messages: [
        {
          kind: "text",
          from: "assistant",
          text: remaining.length ? `That's all we can do here.${leftover}` : "You've done everything on your list.",
        },
        yourEnrolment,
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

export const applicationIntents: Intent[] = [
  { next: "q-placement", when: "asks about work placement or practical hours", label: "a question about placements" },
  { next: "q-fees", when: "asks about cost, fees, loans or how to pay", label: "a question about cost" },
  { next: "human", when: "asks to talk to a person or an advisor", label: "asking for an advisor" },
  { next: "later", when: "wants to stop for now or be reminded later", label: "wanting to come back later" },
  { next: "resume", when: "wants to carry on with the next step", label: "wanting to carry on" },
]

/** Keyword routing for typed replies when the thread is not reading them with AI. */
export function routeFreeText(text: string): string {
  const t = text.toLowerCase()
  if (/placement|practicum|hours|agency|agencies/.test(t)) return "q-placement"
  if (/transcript|results|grades|ncea|academic record|school record/.test(t)) return "school-record"
  if (/essay|statement|personal statement|why counselling/.test(t)) return "statement"
  if (/name|date of birth|dob|identity|photo id|\bid\b/.test(t)) return "identity"
  if (/fee|cost|price|pay|loan|money|afford|studylink|help/.test(t)) return "q-fees"
  if (/later|tomorrow|tonight|busy|next week|not now|remind/.test(t)) return "later"
  if (/human|person|someone|advisor|adviser|call|talk|speak/.test(t)) return "human"
  if (/sign|finish|continue|next|go|ok|yes|sure|ready|let's/.test(t)) return "resume"
  return "fallback"
}
