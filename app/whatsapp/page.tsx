"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  CreditCard,
  Download,
  FileUp,
  Globe,
  GraduationCap,
  ListChecks,
  MessageSquareText,
  PenLine,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { Suspense, useEffect, useState } from "react"
import { WhatsAppChat } from "@/components/whatsapp/chat"
import { useApplication } from "@/lib/application/context"
import { brands, threadBrands } from "@/lib/config/brands"
import type { BrandId } from "@/lib/types"
import { journeyFor, threadCourse, threadFixture, type Journey, type ReplyMode } from "@/lib/whatsapp/journey"
import type { Channel } from "@/lib/whatsapp/script"
import { cn } from "@/lib/utils"

type Story = { intro: string; beats: { icon: LucideIcon; title: string; body: string }[] }

const ADVISOR_BEAT = {
  icon: UsersRound,
  title: "An advisor only when asked",
  body: "The assistant answers the quick things. “Talk to an advisor” is a reply at every step, and the advisor answers in the same thread.",
}

/** How each journey is explained beside the phone. Beat order matches the `beat` numbers in its script. */
function storyFor(kind: Journey["kind"], brandName: string): Story {
  if (kind === "enrolment") {
    return {
      intro:
        "The student started in the browser and stopped. The quick questions carry on by message, one short message at a time. The agreement and payment stay in the browser, one tap away.",
      beats: [
        { icon: MessageSquareText, title: "One short hello", body: `${brandName} says the enrolment is saved and asks one thing: shall we finish it here?` },
        ADVISOR_BEAT,
        { icon: ListChecks, title: "The quick questions", body: "School and the entry check, work and goals, USI and the plan. One message each." },
        { icon: CreditCard, title: "Agreement and payment in the browser", body: "A link signs the browser in with no code. Card details are never taken by text." },
        { icon: GraduationCap, title: "Enrolled", body: "One message confirms it and points to the email." },
      ],
    }
  }
  return {
    intro:
      "The student started in the browser and stopped. The rest happens in one thread, one short message at a time: details to confirm, documents, a short statement and the signature.",
    beats: [
      { icon: MessageSquareText, title: "One short hello", body: `${brandName} says the place is held and asks one thing: shall we finish it here?` },
      ADVISOR_BEAT,
      { icon: FileUp, title: "Details and documents in the chat", body: "Name and date of birth, fees, a photo of the transcript, a CV and three short questions. One message each." },
      { icon: PenLine, title: "Sign", body: "The agreement arrives in the thread. It is signed on a pad in WhatsApp, or through a link by SMS." },
      { icon: GraduationCap, title: "Enrolled", body: "One message confirms it and links to what happens next." },
    ],
  }
}

/** SMS comes first: it is the channel the journey opens on. */
const channels: { id: Channel; label: string; title: string }[] = [
  { id: "sms", label: "SMS", title: "Continue by SMS" },
  { id: "whatsapp", label: "WhatsApp", title: "Continue in WhatsApp" },
]

const modes: { id: ReplyMode; label: string; note: string }[] = [
  {
    id: "ai",
    label: "AI replies",
    note: "The student replies in their own words and AI works out what they meant. Tap the example replies to see it. The messages they receive are still the school's fixed wording.",
  },
  {
    id: "menu",
    label: "1, 2, 3 replies",
    note: "The student picks from a fixed set of replies: a number by SMS, a button in WhatsApp. No AI involved.",
  },
]

function isBrandId(v: string | null): v is BrandId {
  return !!v && (threadBrands as string[]).includes(v)
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-background p-1 shadow-sm">
      {options.map((o) => {
        const active = o.id === value
        return (
          <button
            key={o.id}
            role="radio"
            type="button"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={cn(
              "flex-1 rounded-full py-2 text-sm font-semibold transition-colors",
              active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function Journey() {
  const params = useSearchParams()
  const { state, dispatch } = useApplication()
  const [beat, setBeat] = useState(0)
  const [picked, setPicked] = useState<Channel>(params.get("channel") === "whatsapp" ? "whatsapp" : "sms")
  const [mode, setMode] = useState<ReplyMode>(params.get("mode") === "menu" ? "menu" : "ai")
  const [seeded, setSeeded] = useState(false)
  const requested = params.get("brand")
  const brand = isBrandId(requested) ? requested : isBrandId(state.dev.brand) ? state.dev.brand : threadBrands[0]
  const journey = journeyFor(threadCourse(brand))
  const available = channels.filter((c) => journey.channels.includes(c.id))
  const channel: Channel = journey.channels.includes(picked) ? picked : "sms"

  useEffect(() => {
    dispatch({ type: "SET_DEV", dev: { brand, returning: true, returningVerified: true, aipcLegacy: false } })
    dispatch({ type: "LOAD_APP", app: threadFixture(brand, channel) })
    setBeat(0)
    setSeeded(true)
    // Re-seed whenever the channel or reply mode flips so every thread starts from the same point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, mode])

  const current = channels.find((c) => c.id === channel) ?? channels[0]
  const currentMode = modes.find((m) => m.id === mode) ?? modes[0]

  if (!seeded) return null

  const story = storyFor(journey.kind, brands[brand].shortName)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-8 lg:flex-row lg:items-start lg:gap-14 lg:py-12">
      <aside className="flex flex-col gap-8 lg:sticky lg:top-10 lg:w-[380px] lg:shrink-0">
        <Link href="/" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          All journeys
        </Link>
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Proof of concept</span>
          <h1 className="text-balance font-sans text-3xl font-semibold leading-[1.1] tracking-tight">{current.title}</h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground">{story.intro}</p>
        </div>
        <ol className="hidden flex-col gap-1 lg:flex">
          {story.beats.map(({ icon: Icon, title, body }, i) => {
            const active = i === beat
            const past = i < beat
            return (
              <li
                key={title}
                className={cn(
                  "flex items-start gap-3 rounded-2xl p-3 transition-colors",
                  active && "bg-background shadow-sm",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                    active ? "bg-brand text-brand-foreground" : past ? "bg-success-soft text-success" : "bg-background text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className={cn("text-sm font-semibold leading-snug", !active && !past && "text-muted-foreground")}>{title}</p>
                  {active && <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>}
                </div>
              </li>
            )
          })}
        </ol>
        <div className="hidden items-start gap-3 rounded-2xl border border-border p-4 lg:flex">
          <Globe className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Opening the browser from here needs no code.</span> The
            link is minted for this {channel === "sms" ? "mobile" : "WhatsApp"} number, so the phone that taps it is the phone we already verified.
          </p>
        </div>
      </aside>

      <div className="flex w-full flex-col items-center gap-4 lg:flex-1">
        <div className="flex w-full max-w-[400px] flex-col gap-2">
          {available.length > 1 && (
            <Segmented label="Channel" options={available} value={channel} onChange={setPicked} />
          )}
          <Segmented label="How replies are read" options={modes} value={mode} onChange={setMode} />
          <p className="text-pretty px-2 text-center text-xs leading-relaxed text-muted-foreground">{currentMode.note}</p>
          <a
            href={`/whatsapp/transcript?brand=${brand}&channel=${channel}&mode=${mode}`}
            download
            className="inline-flex items-center justify-center gap-1.5 self-center text-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download the full {current.label} dialogue (Markdown)
          </a>
        </div>
        <div className="h-[calc(100svh-3rem)] w-full max-w-[400px] overflow-hidden rounded-[2rem] border-[6px] border-foreground bg-foreground shadow-2xl sm:h-[800px]">
          <div className="h-full overflow-hidden rounded-[1.6rem]">
            <WhatsAppChat key={`${channel}-${mode}`} channel={channel} mode={mode} onBeat={setBeat} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function WhatsAppJourneyPage() {
  return (
    <main className="min-h-svh bg-muted">
      <Suspense>
        <Journey />
      </Suspense>
    </main>
  )
}
