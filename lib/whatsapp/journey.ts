import { isComplete, newApplication, returningFixture } from "@/lib/application/reducer"
import { AIPC_DIPLOMA_ID, defaultCourseFor, getCourse } from "@/lib/config/courses"
import { moduleMeta } from "@/lib/config/modules"
import { tierFor } from "@/lib/enrol/pricing"
import { addDays, formatDayMonth } from "@/lib/format"
import type { Application, BrandConfig, BrandId, CourseConfig, ModuleId, Rep } from "@/lib/types"
import { buildEnrolScript, enrolChatModules, enrolIntents, routeEnrolFreeText } from "@/lib/whatsapp/enrol-script"
import {
  applicationIntents,
  buildScript,
  chatModules,
  routeFreeText,
  type Channel,
  type Intent,
  type Scene,
  type ScriptCtx,
} from "@/lib/whatsapp/script"

/** How typed replies are understood: read by AI, or matched to a fixed menu of options. */
export type ReplyMode = "ai" | "menu"

/** One scripted thread: which steps it can finish, on which channels, and how it reads typed replies. */
export type Journey = {
  kind: "application" | "enrolment"
  channels: Channel[]
  chatModules: ModuleId[]
  /** Whether documents are sent in the thread. */
  attachments: boolean
  build: (ctx: ScriptCtx) => Record<string, Scene>
  /** Things a student may raise at any point; the AI reading their replies can route to these. */
  intents: Intent[]
  /** Keyword routing for typed replies when AI is off or unavailable. */
  route: (text: string) => string
}

const applicationJourney: Journey = {
  kind: "application",
  channels: ["sms", "whatsapp"],
  chatModules,
  attachments: true,
  build: buildScript,
  intents: applicationIntents,
  route: routeFreeText,
}

const enrolmentJourney: Journey = {
  kind: "enrolment",
  channels: ["sms"],
  chatModules: enrolChatModules,
  attachments: false,
  build: buildEnrolScript,
  intents: enrolIntents,
  route: routeEnrolFreeText,
}

export function journeyFor(course: CourseConfig): Journey {
  return course.flow === "online-enrol-pay" ? enrolmentJourney : applicationJourney
}

/** The course a brand's thread is about. */
export function threadCourse(brand: BrandId): CourseConfig {
  return (brand === "aipc" ? getCourse(AIPC_DIPLOMA_ID) : undefined) ?? defaultCourseFor(brand)
}

/** Where the student is when the thread opens: started in the browser, with the thread's own steps still to do. */
export function threadFixture(brand: BrandId, channel: Channel): Application {
  const course = threadCourse(brand)
  if (journeyFor(course).kind === "enrolment") {
    return {
      ...newApplication(brand, course.id),
      id: "APP-1042",
      entryPath: "B",
      firstName: "Sarah",
      lastName: "Bilkey",
      mobile: "0412 345 678",
      email: "sarah.bilkey@gmail.com",
      mobileVerified: true,
      submittedAt: addDays(-1),
      majors: (course.majors ?? []).slice(0, 1).map((m) => m.id),
      modules: { address: "done" },
      moduleData: { address: { line1: "12 Boundary Street", suburb: "West End QLD 4101" } },
      channel: "app",
    }
  }
  // The returning fixture has these done; here they're still outstanding so the thread can cover them.
  const fixture = returningFixture(brand)
  const { identity: _identity, "school-record": _record, ...modules } = fixture.modules
  const { identity: _identityData, "school-record": _recordData, ...moduleData } = fixture.moduleData
  return { ...fixture, modules, moduleData, channel: channel === "sms" ? "app" : "whatsapp" }
}

/** Links a message carries back into the browser, signed in from the student's own number. */
export function threadLinks(course: CourseConfig, channel: Channel) {
  const base =
    journeyFor(course).kind === "enrolment"
      ? `/enrol/welcome-back?course=${course.id}&via=${channel}`
      : `/apply/welcome-back?brand=${course.brand}&via=${channel}`
  return { webview: base, done: `${base}&to=done`, sign: `${base}&to=sign` }
}

export function buildThreadScript({
  app,
  brand,
  course,
  rep,
  modules,
  channel,
}: {
  app: Application
  brand: BrandConfig
  course: CourseConfig
  rep: Rep | undefined
  modules: ModuleId[]
  channel: Channel
}): Record<string, Scene> {
  const journey = journeyFor(course)
  const links = threadLinks(course, channel)
  return journey.build({
    firstName: app.firstName?.trim() || "there",
    brand,
    course,
    rep,
    tier: tierFor(course, app),
    campus: course.campuses.find((c) => c.id === app.campusId)?.name ?? course.campuses[0].name,
    holdUntil: app.holdUntil ? formatDayMonth(app.holdUntil) : `${course.holdDays} days from now`,
    webviewHref: links.webview,
    doneHref: links.done,
    remaining: modules
      .filter((m) => !journey.chatModules.includes(m) && !isComplete(app, m))
      .map((m) => moduleMeta[m].title),
  })
}
