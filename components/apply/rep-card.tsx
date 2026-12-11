"use client"

import Image from "next/image"
import { MessageCircle, MessageSquareText, Phone, Users } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { useApplication } from "@/lib/application/context"
import { cn } from "@/lib/utils"

type Channel = "whatsapp" | "text"

function ContactCard({
  className,
  name,
  shortLabel,
  line,
  detail,
  avatar,
  smallAvatar,
  messageHref,
  phoneHref,
  channel,
}: {
  className?: string
  /** Who the buttons reach, as it reads after "Text" or "Call". */
  name: string
  /** Label on the floating shortcut shown once the card scrolls out of view. */
  shortLabel: string
  line: string
  detail: string
  avatar: ReactNode
  smallAvatar: ReactNode
  messageHref: string
  phoneHref: string
  channel: Channel
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [offscreen, setOffscreen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), { threshold: 0.1 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const viaText = channel === "text"
  const MessageIcon = viaText ? MessageSquareText : MessageCircle

  return (
    <>
      <div
        ref={ref}
        className={cn("flex items-center gap-3 rounded-2xl border border-border bg-brand-soft/50 p-3", className)}
      >
        {avatar}
        <div className="min-w-0 flex-1">
          <p className="text-pretty text-sm font-semibold leading-snug">{line}</p>
          <p className="truncate text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <a
            href={messageHref}
            aria-label={viaText ? `Text ${name}` : `WhatsApp ${name}`}
            className="flex size-10 items-center justify-center rounded-full bg-background text-brand shadow-sm hover:bg-brand hover:text-brand-foreground"
          >
            <MessageIcon className="size-5" aria-hidden />
          </a>
          <a
            href={phoneHref}
            aria-label={`Call ${name}`}
            className="flex size-10 items-center justify-center rounded-full bg-background text-brand shadow-sm hover:bg-brand hover:text-brand-foreground"
          >
            <Phone className="size-5" aria-hidden />
          </a>
        </div>
      </div>
      {offscreen && (
        <a
          href={messageHref}
          aria-label={viaText ? `Text ${name}` : `Message ${name} on WhatsApp`}
          className="fixed bottom-28 right-4 z-30 flex items-center gap-2 rounded-full bg-background p-1 pr-3 shadow-lg ring-1 ring-border sm:right-[calc(50%-240px+1rem)]"
        >
          {smallAvatar}
          <span className="text-sm font-medium">{shortLabel}</span>
          <MessageIcon className="size-4 text-brand" aria-hidden />
        </a>
      )}
    </>
  )
}

export function RepCard({
  className,
  intro,
  channel = "whatsapp",
}: {
  className?: string
  intro?: string
  channel?: Channel
}) {
  const { app, rep } = useApplication()
  if (!rep) return null

  const messageHref =
    channel === "text" ? (rep.phone.startsWith("tel:") ? `sms:${rep.phone.slice(4)}` : rep.phone) : rep.whatsapp
  const line =
    intro ??
    (app.repAssigned === "assigned"
      ? `${rep.name}, your ${rep.role.toLowerCase()} from your enquiry`
      : `You've already chatted with ${rep.name} — they've got your details`)

  return (
    <ContactCard
      className={className}
      name={rep.name}
      shortLabel={rep.name}
      line={line}
      detail={`${rep.role} · usually replies in minutes`}
      avatar={
        <Image
          src={rep.photo}
          alt={`${rep.name}, ${rep.role}`}
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
        />
      }
      smallAvatar={<Image src={rep.photo} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />}
      messageHref={messageHref}
      phoneHref={rep.phone}
      channel={channel}
    />
  )
}

/**
 * Contact card for the online flows: the applicant's own advisor when one is on record,
 * otherwise the course advisor team on the school's support number.
 */
export function AdvisorCard({ className, intro }: { className?: string; intro?: string }) {
  const { brand, rep } = useApplication()
  if (rep) return <RepCard className={className} intro={intro} channel="text" />

  const number = brand.supportPhone.replace(/\s/g, "")
  return (
    <ContactCard
      className={className}
      name="our course advisors"
      shortLabel="Course advisors"
      line={intro ?? "Our course advisors are here if you need them"}
      detail="Real people · usually reply in minutes"
      avatar={
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Users className="size-6" aria-hidden />
        </span>
      }
      smallAvatar={
        <span className="flex size-9 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Users className="size-4" aria-hidden />
        </span>
      }
      messageHref={`sms:${number}`}
      phoneHref={`tel:${number}`}
      channel="text"
    />
  )
}
