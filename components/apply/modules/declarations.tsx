"use client"

import { FileText } from "lucide-react"
import { useState } from "react"
import { DocumentSheet } from "@/components/apply/document-sheet"
import { OptionCards } from "@/components/apply/option-cards"
import { PrimaryButton } from "@/components/apply/primitives"
import { Checkbox } from "@/components/ui/checkbox"
import { advisorWording } from "@/lib/application/advisor"
import { useApplication } from "@/lib/application/context"
import { STUDENT_AGREEMENT, VET_PRIVACY_NOTICE, type LegalDocument } from "@/lib/enrol/documents"
import type { ModuleProps } from "./types"

type Declaration = { document: LegalDocument; label: string; summary: string; readLabel: string }

const DECLARATIONS: Declaration[] = [
  {
    document: STUDENT_AGREEMENT,
    label: "I have read and accept the Student Agreement.",
    summary: "It covers your fees, refunds and course information.",
    readLabel: "Read the Student Agreement",
  },
  {
    document: VET_PRIVACY_NOTICE,
    label: "I have read and accept the VET Data Privacy Notice.",
    summary: "How your information is collected, used and reported to government.",
    readLabel: "Read the Privacy Notice",
  },
]

const COMFORTABLE = "yes"

const DIGITAL_OPTIONS = [
  { id: COMFORTABLE, title: "Yes", description: "I can do all of that on my own." },
  { id: "with-assistance", title: "Yes, with assistance", description: "I can, with some help getting set up." },
  { id: "no", title: "No", description: "I'd need support to study online." },
]

export function DeclarationsModule({ onComplete }: ModuleProps) {
  const { rep } = useApplication()
  const [accepted, setAccepted] = useState<Record<string, boolean>>({})
  const [reading, setReading] = useState<string>()
  const [digital, setDigital] = useState<string>()

  const allAccepted = DECLARATIONS.every((d) => accepted[d.document.id])
  const needsSupport = !!digital && digital !== COMFORTABLE
  const setOne = (id: string, value: boolean) => setAccepted((current) => ({ ...current, [id]: value }))

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-3">
        {DECLARATIONS.map(({ document, label, summary, readLabel }) => (
          <li key={document.id} className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <Checkbox
                checked={!!accepted[document.id]}
                onCheckedChange={(v) => setOne(document.id, v === true)}
                className="mt-0.5"
              />
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">
                  {summary}
                  {document.effective ? ` ${document.effective}.` : ""}
                </span>
              </span>
            </label>
            <button
              type="button"
              onClick={() => setReading(document.id)}
              className="ml-7 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline"
            >
              <FileText className="size-4" aria-hidden /> {readLabel}
            </button>
            <DocumentSheet
              document={document}
              open={reading === document.id}
              onOpenChange={(open) => setReading(open ? document.id : undefined)}
              onAccept={() => {
                setOne(document.id, true)
                setReading(undefined)
              }}
            />
          </li>
        ))}
      </ul>

      <section aria-labelledby="digital-literacy" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="digital-literacy" className="text-base font-semibold">
            Are you comfortable studying online?
          </h2>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            Our online courses require you to log in, download, create, edit and save documents, and upload
            assessments.
          </p>
        </div>
        <OptionCards
          label="Are you comfortable studying online?"
          value={digital}
          onChange={setDigital}
          options={DIGITAL_OPTIONS}
        />
        {needsSupport && (
          <p role="status" className="rounded-2xl bg-brand-soft p-3 text-sm leading-relaxed">
            Thanks for telling us. {advisorWording(rep).subject} will follow up about getting you set up. You can
            keep going in the meantime.
          </p>
        )}
      </section>

      <PrimaryButton
        disabled={!allAccepted || !digital}
        onClick={() =>
          onComplete("done", {
            studentAgreement: "accepted",
            privacyNotice: "accepted",
            acceptedAt: new Date().toISOString(),
            digitalLiteracy: digital ?? "",
            digitalFollowUp: needsSupport ? "yes" : "",
          })
        }
      >
        Next
      </PrimaryButton>
    </div>
  )
}
