import Image from "next/image"
import { getFacultyLead } from "@/lib/config/faculty"
import type { BrandId } from "@/lib/types"

/** A few words from a named person at the school, with their photo or initial. */
export function WelcomeQuote({
  quote,
  name,
  detail,
  photo,
}: {
  quote: string
  name: string
  detail: string
  photo?: string
}) {
  return (
    <figure className="flex flex-col gap-3 rounded-3xl border border-border bg-muted/60 p-5">
      <blockquote className="text-pretty text-[15px] italic leading-relaxed text-foreground">
        &ldquo;{quote}&rdquo;
      </blockquote>
      <figcaption className="flex items-center gap-3">
        {photo ? (
          <Image src={photo} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand font-heading text-base font-semibold text-brand-foreground"
            aria-hidden
          >
            {name.charAt(0)}
          </span>
        )}
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">{name}</span>
          <span className="text-xs text-muted-foreground">{detail}</span>
        </div>
      </figcaption>
    </figure>
  )
}

/** A short, personal welcome from the person who runs the course — sets the tone before the form. */
export function FacultyWelcome({ brand, courseTitle }: { brand: BrandId; courseTitle: string }) {
  const lead = getFacultyLead(brand)
  return (
    <WelcomeQuote
      quote={lead.quote}
      name={lead.name}
      detail={`${lead.role} · ${courseTitle}`}
      photo={lead.photo || "/placeholder.svg"}
    />
  )
}
