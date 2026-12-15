"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Building2,
  Copy,
  Compass,
  MessageCircleOff,
  MessagesSquare,
  ScanFace,
  ThermometerSnowflake,
  TrendingDown,
} from "lucide-react"
import type { ComponentType } from "react"
import { useApplication } from "@/lib/application/context"
import { brandOrder, brands, threadBrands } from "@/lib/config/brands"
import { newApplication } from "@/lib/application/reducer"
import { AIPC_DIPLOMA_ID, AIPC_MASTER_ID, defaultCourseFor, MONARCH_DIPLOMA_AI_ID } from "@/lib/config/courses"
import type { BrandId } from "@/lib/types"
import { cn } from "@/lib/utils"

const problems: { Icon: ComponentType<{ className?: string }>; title: string; body: string }[] = [
  {
    Icon: TrendingDown,
    title: "Most people who start never finish",
    body: "Long, unbroken forms with no sense of what's left. Momentum dies the moment the tab closes, and few come back to reopen it.",
  },
  {
    Icon: ThermometerSnowflake,
    title: "The first reply feels like a form letter",
    body: "\u201cThank you, we'll be in touch\u201d and a missed call from an unknown number, instead of a real person who already knows why you asked.",
  },
  {
    Icon: MessageCircleOff,
    title: "There's only one way back in",
    body: "Leave the form and the only way to finish is an email, a password reset and the start of the sidebar again — no WhatsApp, no text, no pick-up-where-you-left-off.",
  },
  {
    Icon: Copy,
    title: "Nothing told us before counts for anything",
    body: "A call with a course advisor, an enquiry, a prior year's application — all ignored. People re-type their own name, course and story from scratch.",
  },
  {
    Icon: Compass,
    title: "No idea how long this takes, or what's needed",
    body: "No time estimate, no checklist of ID, transcript or funding steps up front — so nobody can tell if this is five minutes or a wasted evening.",
  },
  {
    Icon: ScanFace,
    title: "Identity checks still run on paper",
    body: "Certified copies, a Justice of the Peace, a weekend errand — instead of a photo that's read and verified in seconds.",
  },
]

const comparison = [
  {
    label: "Time to an offer",
    before: "Three weeks, one laptop weekend, one JP",
    after: "As fast as the same session — many finish and get an offer instantly",
  },
  {
    label: "Finishing what you start",
    before: "Most people who start never finish; if they come back at all, it's cold",
    after: "Built to be completed in one sitting — most now go start to finish in a single go",
  },
  {
    label: "First contact",
    before: "An email reply, or a missed call from a number you don't know",
    after: "A real person, on WhatsApp, within the hour",
  },
  {
    label: "Starting the application",
    before: "A six-section login form — set a password, start from nothing",
    after: "One link that already knows your name, course and intake",
  },
  {
    label: "The course advisor and the application",
    before: "Two separate worlds — the advisor conversation ends, then the form starts cold",
    after: "One conversation throughout — enquiry, advisor chat and application stay in the same thread, back and forth, right through to enrolment",
  },
  {
    label: "What you've told us before",
    before: "Typed again, even the bits from the advisor call on Tuesday",
    after: "Everything you told us once stays told",
  },
  {
    label: "Getting ready to enrol",
    before: "Forty questions, no idea how much is left",
    after: "One honest time estimate up front, one thing at a time, always know what's next",
  },
  {
    label: "Proving who you are",
    before: "Certified copies, a JP, a Saturday spent at the post office",
    after: "A photo of your passport — read back and confirmed in seconds",
  },
]

const spine1Brands = brandOrder.filter((id) => defaultCourseFor(id).flow === "nz-baseline")

const spine2Tracks: { brand: BrandId; courseId: string; eyebrow: string; title: string; blurb: string; cta: string }[] = [
  {
    brand: "aipc",
    courseId: AIPC_DIPLOMA_ID,
    eyebrow: "Track 2A · Australia",
    title: "Diploma of Counselling: enrol and pay",
    blurb:
      "Self-paced online diploma. A purchase, not an application: add majors, choose a payment plan, pay and start the same day.",
    cta: "Walk the Diploma flow",
  },
  {
    brand: "aipc",
    courseId: AIPC_MASTER_ID,
    eyebrow: "Track 2B · Australia",
    title: "Master of Counselling: apply and assess",
    blurb:
      "Postgraduate, assessed by admissions. Pick a way in, send a degree and work history, answer three short questions, and submit.",
    cta: "Walk the Master flow",
  },
  {
    brand: "monarch",
    courseId: MONARCH_DIPLOMA_AI_ID,
    eyebrow: "Track 2C · Australia",
    title: "Diploma of Artificial Intelligence: three steps",
    blurb:
      "The simplest online flow. Your details, a few more things, then how you'll pay. A consultant calls before anything is charged.",
    cta: "Walk the Monarch flow",
  },
]

function FlowCard({
  brand,
  eyebrow,
  title,
  blurb,
  cta,
  onStart,
  returningHref,
}: {
  brand: BrandId
  eyebrow: string
  title?: string
  blurb: string
  cta: string
  onStart: () => void
  returningHref: string
}) {
  const b = brands[brand]
  return (
    <div className="group flex flex-col gap-5 rounded-3xl border border-border p-6 text-left transition-colors hover:border-foreground/30">
      <div className="flex items-center justify-between gap-3">
        <Image src={b.logo} alt={b.name} width={120} height={36} className="h-7 w-auto" />
        <span className="size-3 shrink-0 rounded-full" style={{ background: b.primary }} aria-hidden />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{eyebrow}</span>
        {title && <h4 className="text-pretty text-base font-semibold leading-snug text-foreground">{title}</h4>}
        <p className="text-sm leading-relaxed text-muted-foreground">{blurb}</p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"
        >
          {cta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
        <Link
          href={returningHref}
          className="text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          Already applied?
        </Link>
      </div>
    </div>
  )
}

const schoolBlurbs: Partial<Record<BrandId, string>> = {
  nzma:
    "Vocational trades, New Zealand. Age and NCEA gating, a StudyLink funding walk-through, and a kit step so knives and whites are sized before day one.",
  elite:
    "Vocational trades, New Zealand. Same NZ spine as NZMA — age/NCEA gating, StudyLink, a kit step — configured for salon campuses across three cities.",
  yoobee:
    "Online creative certificate, New Zealand. Swaps the physical kit for a portfolio step, and leads with fees-free as the default funding path.",
}

export default function IntroPage() {
  const router = useRouter()
  const { dispatch } = useApplication()

  function openSchool(id: BrandId) {
    dispatch({ type: "SET_BRAND", brand: id })
    router.push("/course")
  }

  function openTrack(brand: BrandId, courseId: string) {
    dispatch({
      type: "SET_DEV",
      dev: { aipcLegacy: false, returning: false, returningVerified: false, entryPath: "B" },
    })
    dispatch({ type: "LOAD_APP", app: { ...newApplication(brand, courseId), entryPath: "B" } })
    router.push(`/apply?course=${courseId}`)
  }

  return (
    <div className="min-h-svh w-full bg-background">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-6 py-16 sm:px-10 sm:py-24">
      <header className="flex flex-col gap-6">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <Building2 className="size-3.5" aria-hidden />
          UP Education · Domestic application redesign
        </span>
        <h1 className="max-w-3xl text-balance font-sans text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
          One application, rebuilt as a conversation — for five very different schools.
        </h1>
        <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
          UP Apply is a working prototype of a three-minute application followed by a guided, one-thing-at-a-time
          get-ready flow. One spine runs NZMA, Elite and Yoobee, and a second runs the online courses at AIPC and Monarch — what
          changes underneath is configuration, not a rebuild.
        </p>
      </header>

      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-2xl font-semibold tracking-tight text-foreground">Five schools, two spines</h2>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
            Pick a flow to walk it exactly as a student would.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-base font-semibold text-foreground">
            Spine 1: NZ domestic schools, baseline application
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {spine1Brands.map((id) => {
              const b = brands[id]
              const course = defaultCourseFor(id)
              return (
                <FlowCard
                  key={id}
                  brand={id}
                  eyebrow={`${course.shortTitle} · New Zealand`}
                  blurb={schoolBlurbs[id] ?? ""}
                  cta={`Walk the ${b.shortName} flow`}
                  onStart={() => openSchool(id)}
                  returningHref={`/apply/welcome-back?brand=${id}`}
                />
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-base font-semibold text-foreground">Spine 2: Online providers</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {spine2Tracks.map((t) => (
              <FlowCard
                key={t.courseId}
                brand={t.brand}
                eyebrow={t.eyebrow}
                title={t.title}
                blurb={t.blurb}
                cta={t.cta}
                onStart={() => openTrack(t.brand, t.courseId)}
                returningHref={`/enrol/welcome-back?course=${t.courseId}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6 rounded-3xl bg-foreground p-8 text-background sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-background/60">New journey · proof of concept</span>
            <h2 className="font-sans text-2xl font-semibold tracking-tight">Continue by SMS</h2>
            <p className="text-pretty text-base leading-relaxed text-background/75">
              The student stops in the browser and the enrolment carries on in one text thread, one short message
              at a time. They reply in their own words and AI works out what they meant, or the thread can fall
              back to 1, 2, 3 menus. An advisor only comes in when the student asks for one. Opening the browser
              from the thread needs no code. The NZ schools can switch the same journey to WhatsApp. The AIPC
              thread is the Diploma, with the agreement and payment handed to the browser.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            {threadBrands.map((id) => (
              <Link
                key={id}
                href={`/whatsapp?brand=${id}`}
                className="inline-flex items-center justify-between gap-3 rounded-xl border border-background/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-background hover:text-foreground"
              >
                {brands[id].shortName} thread
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6 rounded-3xl border border-border bg-muted/40 p-8 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessagesSquare className="size-6" aria-hidden />
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
              The course advisor isn&apos;t handed off — they&apos;re carried through
            </h2>
            <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
              Today, a conversation with a course advisor ends and the application starts cold, as if it never
              happened. In this
              model the two are one continuous thread: the same conversation that opens with an enquiry can carry
              straight through advice, back-and-forth questions, the application itself and everything after —
              nothing gets re-explained, and nobody has to start again.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-2xl font-semibold tracking-tight text-foreground">
            The problems this is solving for
          </h2>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
            Six things wrong with the application experience today, in students&apos; own words.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl bg-border sm:grid-cols-2">
          {problems.map(({ Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-3 bg-background p-6">
              <Icon className="size-5 text-foreground" aria-hidden />
              <h3 className="text-base font-semibold leading-snug text-foreground">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-2xl font-semibold tracking-tight text-foreground">Today, versus the new way</h2>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
            Drawn from side-by-side student journeys for AIPC and NZMA — same person, same course, two very different
            weeks.
          </p>
        </div>
        <div className="overflow-hidden rounded-3xl border border-border">
          <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[1fr_1.4fr_1.4fr]">
            <div className="hidden bg-muted px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:block" />
            <div className="hidden bg-muted px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:block">
              Today
            </div>
            <div className="hidden bg-muted px-6 py-3 text-xs font-semibold uppercase tracking-wider text-brand sm:block">
              The new way
            </div>
            {comparison.map((row, i) => (
              <div key={row.label} className="contents">
                <div
                  className={cn(
                    "flex items-center px-6 py-4 text-sm font-semibold text-foreground sm:py-5",
                    i > 0 && "border-t border-border sm:border-t",
                  )}
                >
                  {row.label}
                </div>
                <div
                  className={cn(
                    "border-t border-border px-6 py-4 text-sm leading-relaxed text-muted-foreground sm:border-t sm:py-5",
                  )}
                >
                  {row.before}
                </div>
                <div className="border-t border-border bg-brand-soft/40 px-6 py-4 text-sm leading-relaxed text-foreground sm:border-t sm:py-5">
                  {row.after}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-1 border-t border-border pt-8 text-xs text-muted-foreground">
        <p>UP Education · Project Daft Punk · Working draft, prototype for internal review.</p>
        <p>Use the Prototype button in the corner to jump between screens, brands and entry states.</p>
      </footer>
      </main>
    </div>
  )
}
