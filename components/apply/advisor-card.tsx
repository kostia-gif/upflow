"use client"

import Image from "next/image"
import { Users } from "lucide-react"
import { advisorWording } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { cn } from "@/lib/utils"

/**
 * Reassurance, not a contact point: applicants finish what they can and advice follows, so there are
 * no call or message buttons to stop for. Shows the applicant's own advisor when one is on record,
 * otherwise the course advisor team.
 */
export function AdvisorCard({ className, title, detail }: { className?: string; title?: string; detail?: string }) {
  const { rep } = useApplication()
  const advisor = advisorWording(rep)

  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border border-border bg-brand-soft/50 p-3", className)}>
      {rep ? (
        <Image
          src={rep.photo}
          alt={`${rep.name}, ${rep.role}`}
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
          <Users className="size-6" aria-hidden />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-pretty text-sm font-semibold leading-snug">
          {title ?? (rep ? `${rep.name} has your details from your chat` : "Do as much as you can today")}
        </p>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {detail ?? `${advisor.subject} will follow up with advice, and you can come back to finish any time.`}
        </p>
      </div>
    </div>
  )
}
