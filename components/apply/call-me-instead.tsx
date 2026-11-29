"use client"

import { PhoneCall } from "lucide-react"
import { useState } from "react"
import { TextLink } from "@/components/apply/primitives"
import { useApplication } from "@/lib/application/context"
import { getRep } from "@/lib/config/reps"

/** A way out of the form on every step: ask for a call and finish it with a person instead. */
export function CallMeInstead() {
  const { app, brand, rep } = useApplication()
  const [requested, setRequested] = useState(false)
  const advisor = (rep ?? getRep(brand.defaultAdvisor))?.name ?? "A course consultant"

  return (
    <div className="flex flex-col items-center gap-1 border-t border-border pt-5 text-center">
      {requested ? (
        <p role="status" className="text-pretty text-sm leading-relaxed">
          No problem. {advisor} will call you{app.mobile ? ` on ${app.mobile}` : ""}. You can carry on here or leave
          the rest with us.
        </p>
      ) : (
        <TextLink className="gap-1.5" onClick={() => setRequested(true)}>
          <PhoneCall className="size-4" aria-hidden /> I&apos;d prefer a call
        </TextLink>
      )}
    </div>
  )
}
