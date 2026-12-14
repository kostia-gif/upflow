"use client"

import Image from "next/image"
import { Play } from "lucide-react"
import { useState } from "react"
import type { SchoolHead } from "@/lib/config/faculty"

/** A short video message from the head of school. Playback is mocked in the prototype. */
export function WelcomeVideo({ head }: { head: SchoolHead }) {
  const [playing, setPlaying] = useState(false)

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group flex w-full items-center gap-4 rounded-3xl bg-brand p-3 pr-4 text-left text-brand-foreground transition-all hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
    >
      <Image
        src={head.photo}
        alt=""
        width={96}
        height={96}
        className="size-24 shrink-0 rounded-2xl object-cover"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-foreground/75">
          <span className="sr-only">Play the </span>Video message
        </span>
        <span className="text-pretty font-heading text-lg font-semibold leading-snug">
          A welcome from {head.name}
        </span>
        <span className="text-pretty text-sm leading-snug text-brand-foreground/85">
          {playing ? "Video playback is mocked in this prototype." : head.role}
        </span>
      </span>
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-background text-brand shadow-md transition-transform group-hover:scale-105"
        aria-hidden
      >
        <Play className="ml-0.5 size-5 fill-current" />
      </span>
    </button>
  )
}
