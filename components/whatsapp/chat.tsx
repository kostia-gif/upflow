"use client"

import Image from "next/image"
import { ArrowLeft, ArrowUp, Camera, ChevronLeft, Mic, Paperclip, Phone, SendHorizontal, Video } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { Bubble, type Rendered } from "@/components/whatsapp/bubbles"
import { SignSheet, UploadSheet, type Attachment } from "@/components/whatsapp/sheets"
import { SmsBubble } from "@/components/whatsapp/sms-bubble"
import { useApplication } from "@/lib/application/context"
import { isComplete } from "@/lib/application/reducer"
import type { ModuleId } from "@/lib/types"
import { buildThreadScript, journeyFor, threadLinks, type ReplyMode } from "@/lib/whatsapp/journey"
import { repliesFor, SHEET_PREFIX, type Channel, type Choice, type Message, type Sheet } from "@/lib/whatsapp/script"
import { cn } from "@/lib/utils"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function readTime(text: string) {
  return Math.min(1400, 450 + text.length * 8)
}

function numberedReplies(choices: Choice[]) {
  return choices.map((c, i) => `${i + 1} — ${c.label}`).join("\n")
}

type Interpretation = { next: string; label?: string }

async function interpretReply(body: { brand: string; channel: Channel; sceneId: string; text: string }) {
  const response = await fetch("/api/thread/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`Reply could not be read (${response.status})`)
  return (await response.json()) as Interpretation
}

export function WhatsAppChat({
  channel = "sms",
  mode = "ai",
  onBeat,
}: {
  channel?: Channel
  /** "ai" reads replies in the student's own words; "menu" asks for 1, 2 or 3. */
  mode?: ReplyMode
  onBeat?: (beat: number) => void
}) {
  const { app, brand, course, rep, modules, dispatch } = useApplication()
  const journey = journeyFor(course)
  const sms = channel === "sms" || !journey.channels.includes("whatsapp")
  const live: Channel = sms ? "sms" : "whatsapp"
  const ai = mode === "ai"
  const [log, setLog] = useState<Rendered[]>([])
  const [typing, setTyping] = useState(false)
  const [reading, setReading] = useState(false)
  const [choices, setChoices] = useState<Choice[]>()
  const [sheet, setSheet] = useState<Sheet>()
  const [draft, setDraft] = useState("")
  const runId = useRef(0)
  const nextId = useRef(1)
  const sceneRef = useRef("intro")
  const captureNext = useRef<string | undefined>(undefined)
  const deferred = useRef(new Set<ModuleId>())
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  const firstName = app.firstName?.trim() || "there"
  const fullName = [app.firstName, app.lastName].filter(Boolean).join(" ") || firstName
  const signHref = threadLinks(course, live).sign

  const script = useMemo(
    () => buildThreadScript({ app, brand, course, rep, modules, channel: live }),
    // Built once per brand: the chat only ever completes its own modules, so the leftovers never change mid-thread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [firstName, brand, course, rep, app.campusId, app.holdUntil, live],
  )
  const ready = Object.keys(script).length > 0

  const chatModuleList = useMemo(
    () => journey.chatModules.filter((m) => modules.includes(m)),
    [journey, modules],
  )

  const push = useCallback((message: Message) => {
    const id = nextId.current++
    const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date())
    setLog((prev) => {
      const last = prev[prev.length - 1]?.message
      const sameSender = !!last && "from" in last && "from" in message && last.from === message.from
      return [...prev, { id, time, message, showSender: !sameSender }]
    })
    return id
  }, [])

  const appRef = useRef(app)
  appRef.current = app

  const resolve = useCallback(
    (next: string) => {
      if (next !== "resume") return next
      const pending = chatModuleList.find((m) => !isComplete(appRef.current, m) && !deferred.current.has(m))
      return pending ?? "done"
    },
    [chatModuleList],
  )

  const offer = useCallback(
    (list: Choice[]) => {
      if (sms && !ai && list.length) push({ kind: "text", from: "assistant", text: numberedReplies(list) })
      setChoices(list.length ? list : undefined)
    },
    [sms, ai, push],
  )

  const play = useCallback(
    async (startId: string) => {
      const id = ++runId.current
      const alive = () => runId.current === id
      setChoices(undefined)
      setSheet(undefined)
      captureNext.current = undefined

      let sceneId = resolve(startId)
      for (;;) {
        const scene = script[sceneId]
        if (!scene) return
        sceneRef.current = scene.id
        onBeat?.(scene.beat)

        if (scene.complete) {
          dispatch({ type: "SET_MODULE_STATUS", module: scene.complete.module, status: scene.complete.status })
          if (scene.complete.data) dispatch({ type: "SET_MODULE_DATA", module: scene.complete.module, data: scene.complete.data })
          if (scene.complete.data?.funding) {
            dispatch({ type: "SET_FIELDS", fields: { funding: scene.complete.data.funding as "loan" | "self" | "other" } })
          }
        }
        if (scene.fields) dispatch({ type: "SET_FIELDS", fields: scene.fields })
        if (scene.defer) deferred.current.add(scene.defer)
        if (scene.remind) dispatch({ type: "SET_FIELDS", fields: { remindLabel: scene.remind, remindChannel: live } })

        for (const m of scene.messages) {
          if (m.kind === "text") {
            if (!sms) setTyping(true)
            await sleep(readTime(m.text))
            setTyping(false)
          } else {
            await sleep(450)
          }
          if (!alive()) return
          push(m)
        }

        if (scene.sheet && sms) {
          await sleep(450)
          if (!alive()) return
          push({ kind: "link", title: "Sign in your browser", body: "Already signed in. No code needed.", href: signHref, cta: "Open" })
        }

        if (!scene.auto) {
          captureNext.current = scene.capture
          offer(repliesFor(scene, live))
          return
        }
        // The pause also lets the step just completed land in state before `resume` looks for the next one.
        await sleep(350)
        if (!alive()) return
        sceneId = resolve(scene.auto)
      }
    },
    [script, resolve, dispatch, push, onBeat, sms, live, signHref, offer],
  )

  useEffect(() => {
    if (started.current || !ready) return
    started.current = true
    void play("intro")
  }, [play, ready])

  useEffect(() => {
    const scroller = scrollerRef.current
    const content = contentRef.current
    if (!scroller || !content) return
    const toBottom = () => scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" })
    const ro = new ResizeObserver(toBottom)
    ro.observe(content)
    return () => ro.disconnect()
  }, [])

  function go(next: string) {
    if (next.startsWith(SHEET_PREFIX)) {
      setChoices(undefined)
      setSheet(next.slice(SHEET_PREFIX.length) as Sheet)
      return
    }
    void play(next)
  }

  function annotate(messageId: number, note: string) {
    setLog((prev) => prev.map((item) => (item.id === messageId ? { ...item, note } : item)))
  }

  function pick(c: Choice, index: number) {
    if (ai && c.say) {
      // An example reply in the student's own words, with what it was read as shown beside it.
      annotate(push({ kind: "text", from: "me", text: c.say }), `\u201C${c.label}\u201D`)
    } else if (!c.next.startsWith(SHEET_PREFIX)) {
      push({ kind: "text", from: "me", text: sms && !ai ? String(index + 1) : c.label })
    }
    go(c.next)
  }

  function keywordRoute(text: string) {
    // Mid-question scenes take whatever the student writes as their answer.
    return captureNext.current ?? journey.route(text)
  }

  async function send() {
    const text = draft.trim()
    if (!text || reading) return
    setDraft("")
    const index = !ai && choices && /^\d$/.test(text) ? Number(text) - 1 : -1
    if (choices?.[index]) {
      pick(choices[index], index)
      return
    }
    const messageId = push({ kind: "text", from: "me", text })
    if (!ai) {
      go(keywordRoute(text))
      return
    }

    const run = ++runId.current
    setChoices(undefined)
    setReading(true)
    if (!sms) setTyping(true)
    let next: string
    try {
      const read = await interpretReply({ brand: brand.id, channel: live, sceneId: sceneRef.current, text })
      if (runId.current !== run) return
      if (read.label) annotate(messageId, read.label)
      next = read.next
    } catch {
      if (runId.current !== run) return
      toast.error("AI couldn't read that reply", { description: "Matched by keyword instead." })
      next = keywordRoute(text)
    } finally {
      setReading(false)
      setTyping(false)
    }
    go(next)
  }

  function dismissSheet() {
    setSheet(undefined)
    const scene = script[sceneRef.current]
    if (scene) offer(repliesFor(scene, live))
  }

  function onUpload(a: Attachment) {
    const kind = sheet
    setSheet(undefined)
    push({ kind: "attachment", from: "me", ...a })
    void play(kind === "transcript" ? "school-record-read" : "credit-read")
  }

  function onSigned(image?: string) {
    setSheet(undefined)
    push({ kind: "signed", from: "me", name: fullName, image })
    void play("signed")
  }

  if (!ready) return null

  const shortcode = brand.country === "AU" ? "0480 012 345" : "4040"
  const numbered = sms && !ai

  return (
    <div className={cn("relative flex h-full flex-col overflow-hidden", sms ? "bg-sms-bg" : "bg-wa-bg")}>
      {sms ? (
        <header className="flex items-center gap-1 border-b border-border/60 bg-sms-header px-2 pb-2 pt-3">
          <ChevronLeft className="size-6 text-wa-link" aria-hidden />
          <div className="flex flex-1 flex-col items-center gap-1">
            <div className="relative size-11 overflow-hidden rounded-full bg-background shadow-sm">
              <Image src={brand.logo} alt="" fill sizes="44px" className="object-contain p-2" />
            </div>
            <span className="text-xs font-medium leading-none">{brand.shortName}</span>
            <span className="text-[10px] leading-none text-foreground/50">{shortcode}</span>
          </div>
          <span className="w-6" aria-hidden />
        </header>
      ) : (
        <header className="flex items-center gap-2 bg-wa-header px-2 py-2 text-wa-header-foreground">
          <ArrowLeft className="size-5" aria-hidden />
          <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-background">
            <Image src={brand.logo} alt="" fill sizes="36px" className="object-contain p-1.5" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-[15px] font-semibold">{brand.shortName}</span>
            <span className="truncate text-xs opacity-80">Enrolment assistant</span>
          </div>
          <Video className="size-5 opacity-90" aria-hidden />
          <Phone className="ml-2 size-5 opacity-90" aria-hidden />
        </header>
      )}

      <div ref={scrollerRef} className={cn("flex-1 overflow-y-auto px-3 py-3", !sms && "wa-wallpaper")} aria-live="polite">
        <div ref={contentRef} className="flex flex-col gap-1.5">
          {sms ? (
            <span className="mb-2 self-center text-[11px] font-medium text-foreground/50">Text Message · Today</span>
          ) : (
            <span className="mb-2 self-center rounded-lg bg-wa-in/80 px-3 py-1 text-xs text-foreground/60 shadow-sm">Today</span>
          )}
          {log.map((item) => (
            <div key={item.id} className="flex flex-col gap-0.5">
              {sms ? <SmsBubble item={item} brand={brand} /> : <Bubble item={item} brand={brand} />}
              {item.note && (
                <span className="self-end pr-1 text-[11px] leading-tight text-foreground/50">AI read this as {item.note}</span>
              )}
            </div>
          ))}
          {typing && (
            <span className="flex items-center gap-1 self-start rounded-lg rounded-tl-none bg-wa-in px-3 py-2.5 shadow-sm">
              <span className="sr-only">The assistant is typing</span>
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </span>
          )}
          {choices &&
            (numbered ? (
              <div className="mt-1 flex justify-end gap-2 animate-fade-up" aria-label="Quick replies">
                {choices.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => pick(c, i)}
                    aria-label={`Reply ${i + 1}: ${c.label}`}
                    className="flex size-11 items-center justify-center rounded-full border border-sms-out text-lg font-semibold text-sms-out hover:bg-sms-out hover:text-sms-out-foreground"
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            ) : ai ? (
              <div className="mt-2 flex flex-col items-end gap-1.5 animate-fade-up">
                <span className="pr-1 text-[11px] text-foreground/50">Example replies. Tap one, or type your own.</span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {choices.map((c, i) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => pick(c, i)}
                      className={cn(
                        "max-w-full rounded-2xl border border-dashed px-3 py-1.5 text-left text-sm font-medium",
                        sms
                          ? "border-sms-out text-sms-out hover:bg-sms-out hover:text-sms-out-foreground"
                          : "border-wa-link bg-wa-in text-wa-link hover:bg-background",
                      )}
                    >
                      {c.say ?? c.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-1 flex flex-col gap-1.5 self-stretch animate-fade-up">
                {choices.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => pick(c, i)}
                    className="rounded-lg bg-wa-in px-3 py-2.5 text-center text-[15px] font-medium text-wa-link shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] hover:bg-background"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            ))}
        </div>
      </div>

      <form
        className={cn("flex items-center gap-2 px-2 py-2", sms ? "bg-sms-bar" : "bg-wa-bar")}
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        {sms && journey.attachments && (
          <button type="button" aria-label="Camera" onClick={() => setSheet(sheet ?? "transcript")} className="px-1 text-foreground/50">
            <Camera className="size-6" aria-hidden />
          </button>
        )}
        <div className={cn("flex flex-1 items-center gap-2 rounded-full px-3 py-2", sms ? "border border-border bg-background py-1.5" : "bg-wa-in")}>
          {!sms && (
            <button type="button" aria-label="Attach" onClick={() => setSheet("upload")} className="text-foreground/50">
              <Paperclip className="size-5" aria-hidden />
            </button>
          )}
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                void send()
              }
            }}
            placeholder={ai ? "Reply in your own words" : sms ? "Text Message · SMS" : "Message"}
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-foreground/40"
          />
          {sms && (
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim() || reading}
              className={cn("flex size-7 items-center justify-center rounded-full text-sms-out-foreground", draft.trim() ? "bg-sms-out" : "bg-foreground/20")}
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
          )}
        </div>
        {!sms && (
          <button
            type="submit"
            aria-label={draft.trim() ? "Send" : "Record voice message"}
            disabled={reading}
            className="flex size-11 items-center justify-center rounded-full bg-wa-accent text-wa-header-foreground"
          >
            {draft.trim() ? <SendHorizontal className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
          </button>
        )}
      </form>
      <p role="status" className="sr-only">
        {reading ? "Reading your reply" : ""}
      </p>

      {sheet === "upload" && <UploadSheet purpose="cv" onPick={onUpload} onClose={dismissSheet} />}
      {sheet === "transcript" && <UploadSheet purpose="transcript" onPick={onUpload} onClose={dismissSheet} />}
      {sheet === "sign" && <SignSheet name={fullName} onSigned={onSigned} onClose={dismissSheet} />}
    </div>
  )
}
