import { isComplete, moduleList } from "@/lib/application/reducer"
import { getBrand } from "@/lib/config/brands"
import { moduleMeta } from "@/lib/config/modules"
import { getRep } from "@/lib/config/reps"
import { formatDayMonth } from "@/lib/format"
import type { BrandId } from "@/lib/types"
import {
  buildThreadScript,
  journeyFor,
  threadCourse,
  threadFixture,
  threadLinks,
  type ReplyMode,
} from "@/lib/whatsapp/journey"
import { repliesFor, SHEET_PREFIX, type Channel, type Choice, type Message, type Scene, type Sender } from "@/lib/whatsapp/script"

type Ctx = ReturnType<typeof buildContext>

/** What differs between the two threads when they are written out. */
type Outline = {
  /** The tap-through the demo is built around; everything else is a branch off it. */
  happyPath: string[]
  summary: string
  rules: string
  beatNames: string[]
}

/** Scenes reached by sending something through a sheet, and the reply that opens that sheet. */
const VIA_SHEET: Record<string, string> = {
  "school-record-read": `${SHEET_PREFIX}transcript`,
  "credit-read": `${SHEET_PREFIX}upload`,
  signed: `${SHEET_PREFIX}sign`,
}

function buildContext(brandId: BrandId, channel: Channel, mode: ReplyMode) {
  const brand = getBrand(brandId)
  const course = threadCourse(brandId)
  const journey = journeyFor(course)
  // Mirror the /whatsapp page, so the dialogue matches what the preview plays.
  const app = threadFixture(brandId, channel)
  const rep = app.repAssigned === "spoken" ? getRep(app.rep) : undefined
  const campus = course.campuses.find((c) => c.id === app.campusId)?.name ?? course.campuses[0].name
  const firstName = app.firstName ?? "there"
  const fullName = [app.firstName, app.lastName].filter(Boolean).join(" ")
  const all = moduleList(app)
  const done = all.filter((m) => isComplete(app, m)).map((m) => moduleMeta[m].title)
  const todo = all.filter((m) => !isComplete(app, m)).map((m) => moduleMeta[m].title)
  const holdUntil = app.holdUntil ? formatDayMonth(app.holdUntil) : undefined
  const script = buildThreadScript({ app, brand, course, rep, modules: all, channel })
  const signHref = threadLinks(course, channel).sign
  const numbered = channel === "sms" && mode === "menu"
  return { brand, course, journey, rep, campus, firstName, fullName, holdUntil, done, todo, script, channel, mode, numbered, signHref }
}

function replyRule(ctx: Ctx) {
  if (ctx.mode === "ai") {
    return "**Replies:** the student answers in their own words. AI matches each reply to one of the options listed under the message, or to a topic in section 3. The AI never writes a message; every message below is fixed wording."
  }
  return ctx.channel === "sms"
    ? "**Replies:** each message is followed by a numbered menu and the student replies 1, 2 or 3. No AI is involved."
    : "**Replies:** the student taps a reply button. No AI is involved."
}

function channelRule(ctx: Ctx) {
  return ctx.channel === "sms"
    ? `**SMS:** one sender number, plain text, links as short URLs${ctx.journey.attachments ? ", photos by MMS" : ""}.`
    : "**WhatsApp:** tap-to-reply buttons, link and document cards, attachments and a signature pad in the chat."
}

function applicationOutline(ctx: Ctx): Outline {
  const { brand } = ctx
  return {
    happyPath: [
      "intro",
      "identity",
      "identity-confirmed",
      "money",
      "money-loan",
      "school-record",
      "school-record-read",
      "credit",
      "credit-read",
      "statement",
      "statement-q1",
      "statement-q2",
      "statement-q3",
      "statement-done",
      "sign",
      "signed",
    ],
    summary: `The student says yes, confirms their name and date of birth, picks ${brand.country === "AU" ? "FEE-HELP" : "a StudyLink loan"}, sends their transcript and CV, answers three short questions, and signs.`,
    rules:
      "**People:** every message comes from the assistant. An advisor is only brought in when the student chooses “Talk to an advisor”, and replies in the same thread.",
    beatNames: [
      "Beat 0 — One short hello",
      "Beat 1 — Questions, and an advisor only when asked",
      "Beat 2 — Details and documents in the chat",
      "Beat 3 — Sign",
      "Beat 4 — Enrolled",
    ],
  }
}

function enrolmentOutline(): Outline {
  return {
    happyPath: [
      "intro",
      "education",
      "education-quals-met",
      "education-done-school",
      "work-goals",
      "work-goals-why",
      "work-goals-done",
      "usi",
      "usi-have",
      "usi-done",
      "plan",
      "plan-monthly",
      "done",
      "enrolled",
    ],
    summary:
      "The student says yes, answers the education, work and USI questions, picks the monthly plan, then opens the link to finish in the browser: a few questions about them, the agreement, and payment.",
    rules:
      "**People:** every message comes from the assistant. A course advisor is only brought in when the student chooses “Talk to an advisor”, and replies in the same thread. The agreement and payment hand off to a browser link, because card details are never taken by text.",
    beatNames: [
      "Beat 0 — One short hello",
      "Beat 1 — Questions, and an advisor only when asked",
      "Beat 2 — The quick questions",
      "Beat 3 — Agreement and payment in the browser",
      "Beat 4 — Enrolled",
    ],
  }
}

function speaker(ctx: Ctx, from: Sender) {
  if (from === "me") return `**${ctx.firstName}:**`
  return ctx.channel === "sms" ? `**${ctx.brand.shortName}:**` : `**${ctx.brand.shortName} Assistant:**`
}

function renderMessage(ctx: Ctx, m: Message): string {
  const sms = ctx.channel === "sms"
  switch (m.kind) {
    case "text":
      return `${speaker(ctx, m.from)} ${m.text.replace(/\n/g, "  \n")}`
    case "attachment":
      return `${speaker(ctx, "me")} _[sends ${m.image ? "photo" : "file"}: ${m.name} · ${m.meta}]_`
    case "doc":
      return sms
        ? `${speaker(ctx, "assistant")} ${m.title} (PDF link)`
        : `_[Document card] ${m.title} — ${m.lines.join(" · ")}_`
    case "signed":
      return `${speaker(ctx, "me")} _[signs the agreement as ${m.name}]_`
    case "link":
      return sms
        ? `${speaker(ctx, "assistant")} ${m.title}: ${m.href}`
        : `_[Link card] **${m.title}** — ${m.body} → ${m.cta} (${m.href})_`
  }
}

function target(next: string) {
  if (!next.startsWith(SHEET_PREFIX)) return `\`${next}\``
  const sheet = next.slice(SHEET_PREFIX.length)
  return sheet === "sign" ? "opens the signature pad" : "opens the attach sheet"
}

function renderChoices(ctx: Ctx, choices: Choice[]): string[] {
  if (ctx.numbered) {
    return [`${speaker(ctx, "assistant")}  `, ...choices.map((c, i) => `${i + 1} — ${c.label} → ${target(c.next)}  `)]
  }
  if (ctx.mode === "ai") {
    return [
      "_What the student might say, and what it is read as:_",
      ...choices.map((c) => `- ${c.say ? `“${c.say}” = ${c.label}` : c.label} → ${target(c.next)}`),
    ]
  }
  return ["_Reply buttons:_", ...choices.map((c) => `- ${c.label} → ${target(c.next)}`)]
}

function signLink(ctx: Ctx): Message {
  return { kind: "link", title: "Sign in your browser", body: "Already signed in. No code needed.", href: ctx.signHref, cta: "Open" }
}

function renderScene(ctx: Ctx, scene: Scene, heading: string): string[] {
  const lines: string[] = [`### ${heading}`, ""]
  for (const m of scene.messages) lines.push(renderMessage(ctx, m), "")
  if (scene.sheet && ctx.channel === "sms") lines.push(renderMessage(ctx, signLink(ctx)), "")
  const replies = repliesFor(scene, ctx.channel)
  if (scene.auto) lines.push(`_Continues straight to \`${scene.auto}\`, with no reply needed._`, "")
  else if (replies.length) lines.push(...renderChoices(ctx, replies), "")
  else lines.push("_End of thread._", "")
  if (scene.capture) lines.push(`_Whatever the student writes is taken as their answer → \`${scene.capture}\`._`, "")
  if (scene.complete) {
    lines.push(`_Application updated: ${moduleMeta[scene.complete.module].title} → ${scene.complete.status}._`, "")
  }
  if (scene.defer) lines.push(`_Deferred: ${moduleMeta[scene.defer].title} is skipped for the rest of this thread._`, "")
  if (scene.remind) lines.push(`_Reminder set: ${scene.remind}._`, "")
  return lines
}

export function buildTranscript(brandId: BrandId, channel: Channel, mode: ReplyMode = "ai"): string {
  const ctx = buildContext(brandId, channel, mode)
  const sms = channel === "sms"
  const { brand, course, journey, rep, campus, script } = ctx
  const outline = journey.kind === "enrolment" ? enrolmentOutline() : applicationOutline(ctx)

  const out: string[] = [
    `# ${brand.name} — ${sms ? "SMS" : "WhatsApp"} enrolment thread (${mode === "ai" ? "AI replies" : "menu replies"})`,
    "",
    `Prototype dialogue for a student who started in the browser and stopped. Generated from the live script, so it matches what the preview plays.`,
    "",
    `- Student: ${ctx.fullName}`,
    `- Course: ${course.title} (${campus})`,
    rep ? `- Advisor, if the student asks for one: ${rep.name}, ${rep.role}` : "- Advisor, if the student asks for one: the course advisor team",
    ...(ctx.holdUntil ? [`- Place held until: ${ctx.holdUntil}`] : []),
    `- Already done before this thread: ${ctx.done.join(", ") || "nothing yet"}`,
    `- Outstanding when the thread opens: ${ctx.todo.join(", ")}`,
    "",
    channelRule(ctx),
    "",
    replyRule(ctx),
    "",
    outline.rules,
    "",
    `\`resume\` is not a scene — it jumps to the next outstanding step in order (${journey.chatModules.map((m) => moduleMeta[m].title).join(" → ")}) or to \`done\` when nothing is left.`,
    "",
    "---",
    "",
    "## 1. Happy path (read top to bottom)",
    "",
    outline.summary,
    "",
  ]

  let step = 1
  let previous: Scene | undefined
  for (const id of outline.happyPath) {
    const scene = script[id]
    if (!scene) continue
    // In the happy path every `resume` lands on the very next scene, so a resume reply counts as choosing it.
    const options = previous && !previous.auto ? repliesFor(previous, channel) : []
    const chosen =
      options.find((c) => c.next === id) ??
      options.find((c) => c.next === VIA_SHEET[id]) ??
      options.find((c) => c.next === "resume")
    if (chosen && mode === "ai" && chosen.say) {
      out.push(`${speaker(ctx, "me")} ${chosen.say}  \n_Read as “${chosen.label}”._`, "")
    } else if (chosen && !chosen.next.startsWith(SHEET_PREFIX)) {
      out.push(`${speaker(ctx, "me")} ${ctx.numbered ? String(options.indexOf(chosen) + 1) : chosen.label}`, "")
    }
    previous = scene
    if (id === "school-record-read") out.push(renderMessage(ctx, { kind: "attachment", from: "me", name: "IMG_2044.jpg", meta: "Photo · 2.4 MB", image: true }), "")
    if (id === "credit-read") out.push(renderMessage(ctx, { kind: "attachment", from: "me", name: "Sarah_Bilkey_CV.pdf", meta: "PDF · 184 KB" }), "")
    if (id === "signed" && !sms) out.push(renderMessage(ctx, { kind: "signed", from: "me", name: ctx.fullName }), "")
    out.push(...renderScene(ctx, scene, `${step++}. \`${id}\``))
  }

  out.push("---", "", "## 2. Every scene and branch", "", "Scenes are grouped by the story beat they belong to. Arrows show which scene each reply leads to.", "")

  const scenes = Object.values(script)
  for (let b = 0; b < outline.beatNames.length; b++) {
    const group = scenes.filter((s) => s.beat === b)
    if (!group.length) continue
    out.push(`## ${outline.beatNames[b]}`, "")
    for (const scene of group) out.push(...renderScene(ctx, scene, `\`${scene.id}\``))
  }

  out.push(
    "---",
    "",
    "## 3. Things a student can raise at any point",
    "",
    mode === "ai"
      ? "When a reply doesn't answer the question that was asked, the AI checks it against these topics:"
      : "Anything typed instead of a menu reply is matched by keyword to these topics:",
    "",
    ...journey.intents.map((intent) => `- The student ${intent.when} → \`${intent.next}\``),
    "- Anything else → `fallback` (the assistant says it didn't catch that and offers an advisor)",
    "",
  )

  return out.join("\n")
}
